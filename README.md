# 🚀 NeuralTrade AI: The Frontier NSE Terminal

**NeuralTrade AI** is a high-performance market intelligence dashboard designed to bridge the gap between raw NSE institutional data and actionable sentiment analysis. Built for the "Frontier" of 2026, it leverages a multi-service architecture to process real-time FII/DII flows and derivative markers.

![System Online](https://img.shields.io/badge/System-Online-emerald) ![Tech](https://img.shields.io/badge/Stack-Next.js%2015%20%7C%20FastAPI%20%7C%20Node%2024-blue)

---

## 🧠 The Problem & Solution
> **The Problem:** Retail traders often face a "latency gap" in understanding institutional sentiment, leading to poor decision-making during high-volatility sessions.
>
> **The Solution:** An agentic terminal that ingests live FII/DII data and Put/Call Ratios (PCR) via a Python microservice, mapping them to a high-fidelity React frontend with AI-generated insights.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), Tailwind CSS, Framer Motion |
| **Backend** | Python 3.12+, FastAPI, Uvicorn |
| **Data Engine** | `nsepython` (Official NSE Bridge), `yfinance` |
| **Environment** | Node.js v24.14.1 LTS (Frontier optimized) |
| **IDE / Agents** | Windsurf (Cascade), v0, Cursor |

---

## ✨ Key Features
* **Neural Sentiment Index:** A real-time progress-based gauge (0-100) that weighs FII selling against DII buying to determine market resilience.
* **Institutional "Tug-of-War" Tracker:** Visualizes the net value of FII vs. DII flows in Crores directly from the NSE source.
* **AI Analyst Card:** A dedicated component that interprets raw data into natural language insights (e.g., *"DIIs are aggressively absorbing FII sell-off"*).
* **Hybrid Microservice Bridge:** Uses a Python FastAPI backend to bypass standard API limitations and deliver raw NSE markers to a modern JS UI.

---

## 🏗️ System Architecture
NeuralTrade is built as a **dual-engine system** to ensure data integrity and UI performance.

1.  **Frontend (Next.js):** Handles the "Institutional Terminal" UI and polls the backend every 30 seconds.
2.  **Backend (FastAPI):** Acts as the data orchestrator, fetching from `nsepython` and `yfinance` with robust error-handling for after-hours data.

---

## 🚀 Quick Start

### 1. Backend (Python)
```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate  
pip install -r requirements.txt
uvicorn main:app --reload --port 8000


### 2. Frontend (Next.js)
```PowerShell
npm install
npm run dev
Open http://localhost:3000 to view the terminal.

👤 Author
Akhil Juvvanapudi