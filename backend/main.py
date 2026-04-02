from __future__ import annotations

from datetime import datetime, timezone
import json
import os
from typing import Any, Dict, Optional
from urllib.error import URLError
from urllib.request import Request, urlopen

import yfinance as yf
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 1. Initialize the app FIRST 🚀
app = FastAPI()

# 2. Add the middleware SECOND 🛡️
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Your routes go THIRD 🛣️
@app.get("/")
def read_root():
    return {"status": "System Online"}
try:
    from nsepython import nse_fiidii, nse_optionchain_scrapper, pcr
except Exception:  # pragma: no cover
    nse_fiidii = None
    nse_optionchain_scrapper = None
    pcr = None


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _to_float(value: Any) -> Optional[float]:
    if value is None:
        return None
    try:
        return float(value)
    except Exception:
        return None


def _get_yf_price_snapshot(ticker: str) -> Dict[str, Any]:
    t = yf.Ticker(ticker)

    live_price: Optional[float] = None
    prev_close: Optional[float] = None

    try:
        intraday = t.history(period="1d", interval="1m")
        if intraday is not None and not intraday.empty:
            live_price = _to_float(intraday["Close"].dropna().iloc[-1])
    except Exception:
        live_price = None

    try:
        daily = t.history(period="5d", interval="1d")
        if daily is not None and not daily.empty:
            prev_close = _to_float(daily["Close"].dropna().iloc[-1])
    except Exception:
        prev_close = None

    price = live_price if live_price is not None else prev_close

    change: Optional[float] = None
    change_percent: Optional[float] = None

    if price is not None and prev_close not in (None, 0):
        change = price - prev_close
        change_percent = (change / prev_close) * 100

    return {
        "ticker": ticker,
        "price": price,
        "isLive": live_price is not None,
        "previousClose": prev_close,
        "change": change,
        "changePercent": change_percent,
    }


def _get_fiidii_snapshot() -> Optional[Dict[str, Any]]:
    if nse_fiidii is None:
        return None

    try:
        raw = nse_fiidii("list")
        if not isinstance(raw, list):
            return None

        parsed: Dict[str, Any] = {
            "date": None,
            "fii": None,
            "dii": None,
            "raw": raw,
        }

        for row in raw:
            category = str(row.get("category", "")).upper()
            parsed["date"] = parsed["date"] or row.get("date")

            record = {
                "buyValueCr": _to_float(row.get("buyValue")),
                "sellValueCr": _to_float(row.get("sellValue")),
                "netValueCr": _to_float(row.get("netValue")),
            }

            if "FII" in category:
                parsed["fii"] = record
            elif "DII" in category:
                parsed["dii"] = record

        return parsed
    except Exception:
        return None


def _get_nifty_pcr() -> Optional[float]:
    if nse_optionchain_scrapper is None or pcr is None:
        return None

    try:
        payload = nse_optionchain_scrapper("NIFTY")
        return _to_float(pcr(payload, 0))
    except Exception:
        return None


def _post_json(url: str, payload: Dict[str, Any], headers: Optional[Dict[str, str]] = None, timeout: int = 20) -> Optional[Dict[str, Any]]:
    body = json.dumps(payload).encode("utf-8")
    req_headers = {"Content-Type": "application/json"}
    if headers:
        req_headers.update(headers)
    req = Request(url, data=body, headers=req_headers, method="POST")
    try:
        with urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else None
    except (URLError, TimeoutError, ValueError):
        return None


def _generate_summary_with_ollama(prompt: str) -> Optional[str]:
    base_url = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")
    model = os.environ.get("OLLAMA_MODEL", "llama3")

    data = _post_json(
        f"{base_url.rstrip('/')}/api/generate",
        {"model": model, "prompt": prompt, "stream": False},
        timeout=25,
    )
    if not data:
        return None
    text = data.get("response")
    if not isinstance(text, str):
        return None
    return text.strip() or None


def _generate_summary_with_gemini(prompt: str) -> Optional[str]:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None

    model = os.environ.get("GEMINI_MODEL", "gemini-1.5-flash")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"

    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": prompt}],
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 80,
        },
    }

    data = _post_json(url, payload, timeout=25)
    if not data:
        return None

    try:
        return (
            data["candidates"][0]["content"]["parts"][0]["text"].strip()
        )
    except Exception:
        return None


def _heuristic_market_summary(fii_sell: Optional[float], fii_net: Optional[float], dii_net: Optional[float]) -> str:
    if fii_sell is not None and fii_sell > 8000:
        return "Heavy Institutional Pressure detected; watch for volatility at the open."

    flow_bits = []
    if fii_net is not None:
        flow_bits.append(f"FII net {'inflow' if fii_net >= 0 else 'outflow'} {abs(fii_net):.0f}Cr")
    if dii_net is not None:
        flow_bits.append(f"DII net {'inflow' if dii_net >= 0 else 'outflow'} {abs(dii_net):.0f}Cr")

    if fii_net is not None and fii_net < 0 and (dii_net is None or dii_net <= 0):
        tone = "Risk-off tone"
    elif fii_net is not None and fii_net > 0 and (dii_net is None or dii_net >= 0):
        tone = "Bid supported"
    else:
        tone = "Mixed positioning"

    flows = ", ".join(flow_bits) if flow_bits else "flows unavailable"
    return f"{tone}: {flows}; stay selective." 


def _build_llm_prompt(fii_sell: Optional[float], fii_net: Optional[float], dii_net: Optional[float]) -> str:
    return (
        "Write exactly one sentence summarizing Indian market conditions based only on these institutional flow numbers. "
        "Be concrete and trading-relevant. Avoid disclaimers.\n"
        f"FII sell (Cr): {fii_sell if fii_sell is not None else 'unknown'}\n"
        f"FII net (Cr): {fii_net if fii_net is not None else 'unknown'}\n"
        f"DII net (Cr): {dii_net if dii_net is not None else 'unknown'}\n"
    )


@app.get("/api/market-data")
def market_data() -> Dict[str, Any]:
    prices = {
        "NIFTY50": _get_yf_price_snapshot("^NSEI"),
        "RELIANCE.NS": _get_yf_price_snapshot("RELIANCE.NS"),
        "TCS.NS": _get_yf_price_snapshot("TCS.NS"),
    }

    return {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "prices": prices,
        "fiidii": _get_fiidii_snapshot(),
        "niftyPcr": _get_nifty_pcr(),
    }


@app.get("/api/ai-summary")
def ai_summary() -> Dict[str, Any]:
    fiidii = _get_fiidii_snapshot() or {}
    fii = fiidii.get("fii") or {}
    dii = fiidii.get("dii") or {}

    fii_sell = _to_float(fii.get("sellValueCr"))
    fii_net = _to_float(fii.get("netValueCr"))
    dii_net = _to_float(dii.get("netValueCr"))

    hard_rule_sentence = "Heavy Institutional Pressure detected; watch for volatility at the open."
    if fii_sell is not None and fii_sell > 8000:
        return {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "summary": hard_rule_sentence,
            "source": "rule",
            "inputs": {"fiiSellCr": fii_sell, "fiiNetCr": fii_net, "diiNetCr": dii_net},
        }

    prompt = _build_llm_prompt(fii_sell, fii_net, dii_net)

    text = _generate_summary_with_ollama(prompt)
    if text:
        return {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "summary": text,
            "source": "ollama",
            "inputs": {"fiiSellCr": fii_sell, "fiiNetCr": fii_net, "diiNetCr": dii_net},
        }

    text = _generate_summary_with_gemini(prompt)
    if text:
        return {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "summary": text,
            "source": "gemini",
            "inputs": {"fiiSellCr": fii_sell, "fiiNetCr": fii_net, "diiNetCr": dii_net},
        }

    return {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "summary": _heuristic_market_summary(fii_sell, fii_net, dii_net),
        "source": "heuristic",
        "inputs": {"fiiSellCr": fii_sell, "fiiNetCr": fii_net, "diiNetCr": dii_net},
    }
