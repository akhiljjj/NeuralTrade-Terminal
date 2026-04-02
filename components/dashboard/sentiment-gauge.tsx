"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Activity, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

 const API_BASE_URL = "https://neuraltrade-terminal-production.up.railway.app"

interface SentimentGaugeProps {
  className?: string
}

export function SentimentGauge({ className }: SentimentGaugeProps) {
  const [sentiment, setSentiment] = useState<number | null>(null)
  const [fiiNetCr, setFiiNetCr] = useState<number | null>(null)
  const [diiNetCr, setDiiNetCr] = useState<number | null>(null)
  const [pcrValue, setPcrValue] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false

    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

    const fetchAndUpdate = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/market-data`, { cache: "no-store" })
        if (!res.ok) return
        const data = await res.json()
        if (cancelled) return

        const nifty = data?.prices?.["NIFTY50"]
        const niftyChangePct = Number(nifty?.changePercent ?? 0)

        const fii = Number(data?.fiidii?.fii?.netValueCr ?? NaN)
        const dii = Number(data?.fiidii?.dii?.netValueCr ?? NaN)
        const pcr = Number(data?.niftyPcr ?? NaN)

        setFiiNetCr(Number.isFinite(fii) ? fii : null)
        setDiiNetCr(Number.isFinite(dii) ? dii : null)
        setPcrValue(Number.isFinite(pcr) ? pcr : null)

        const fiiScore = Number.isFinite(fii) ? clamp((fii / 1000) * 5, -20, 20) : 0
        const diiScore = Number.isFinite(dii) ? clamp((dii / 1000) * 2, -15, 15) : 0
        const pcrScore = Number.isFinite(pcr) ? clamp((1 - pcr) * 20, -20, 20) : 0
        const niftyScore = clamp(niftyChangePct * 10, -25, 25)

        const score = clamp(50 + niftyScore + fiiScore + diiScore + pcrScore, 0, 100)
        setSentiment(score)
      } catch {
        return
      }
    }

    fetchAndUpdate()
    const interval = setInterval(fetchAndUpdate, 30_000)

    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [])

  const getSentimentLabel = () => {
    const value = sentiment ?? 50
    if (value >= 70) return { label: "Bullish", color: "text-buy", bgColor: "bg-buy/20", icon: TrendingUp }
    if (value >= 50) return { label: "Neutral", color: "text-neutral", bgColor: "bg-neutral/20", icon: Minus }
    if (value >= 30) return { label: "Cautious", color: "text-neutral", bgColor: "bg-neutral/20", icon: Activity }
    return { label: "Bearish", color: "text-sell", bgColor: "bg-sell/20", icon: TrendingDown }
  }

  const { label, color, bgColor, icon: Icon } = getSentimentLabel()
  const displayValue = sentiment ?? 50

  return (
    <div className={cn("rounded-xl border border-border bg-card p-4", className)}>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-card-foreground">Market Sentiment</h3>
          <p className="text-xs text-muted-foreground">NSE Overall Index</p>
        </div>
        <div className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1", bgColor)}>
          <Icon className={cn("h-3.5 w-3.5", color)} />
          <span className={cn("text-xs font-semibold", color)}>{label}</span>
        </div>
      </div>

      {/* Large Sentiment Score */}
      <div className="flex flex-col items-center justify-center py-6">
        <div className="flex items-baseline gap-1">
          <span className={cn("font-mono text-5xl font-bold transition-colors", color)}>
            {displayValue.toFixed(0)}
          </span>
          <span className="text-lg text-muted-foreground">/ 100</span>
        </div>
        
        {/* Progress bar */}
        <div className="mt-4 h-2 w-full max-w-[200px] overflow-hidden rounded-full bg-secondary">
          <div 
            className={cn("h-full rounded-full transition-all duration-500", 
              displayValue >= 50 ? "bg-buy" : "bg-sell"
            )}
            style={{ width: `${displayValue}%` }}
          />
        </div>
        
        {/* Scale labels */}
        <div className="mt-2 flex w-full max-w-[200px] justify-between text-[10px] font-medium">
          <span className="text-sell">SELL</span>
          <span className="text-muted-foreground">NEUTRAL</span>
          <span className="text-buy">BUY</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 border-t border-border pt-4">
        <div className="text-center">
          <p className="text-xs text-muted-foreground">FII Flow</p>
          <p className={cn(
            "font-mono text-sm font-semibold",
            (fiiNetCr ?? 0) >= 0 ? "text-buy" : "text-sell"
          )}>
            {fiiNetCr === null ? "—" : `${fiiNetCr >= 0 ? "+" : ""}${fiiNetCr.toFixed(0)}Cr`}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">DII Flow</p>
          <p className={cn(
            "font-mono text-sm font-semibold",
            (diiNetCr ?? 0) >= 0 ? "text-buy" : "text-sell"
          )}>
            {diiNetCr === null ? "—" : `${diiNetCr >= 0 ? "+" : ""}${diiNetCr.toFixed(0)}Cr`}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Put/Call</p>
          <p className="font-mono text-sm font-semibold text-neutral">
            {pcrValue === null ? "—" : pcrValue.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  )
}
