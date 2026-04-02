"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Minus, Zap, Brain, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"

 const API_BASE_URL = "https://neuraltrade-terminal-production.up.railway.app"

type SignalType = "BUY" | "SELL" | "NEUTRAL"

interface Signal {
  id: string
  symbol: string
  name: string
  signal: SignalType
  confidence: number
  price: number
  change: number
  changePercent: number
  timestamp: Date
}

const mockSignals: Signal[] = [
  { id: "1", symbol: "RELIANCE", name: "Reliance Industries", signal: "BUY", confidence: 87, price: 2456.75, change: 34.50, changePercent: 1.42, timestamp: new Date() },
  { id: "2", symbol: "TCS", name: "Tata Consultancy", signal: "SELL", confidence: 72, price: 3876.20, change: -45.30, changePercent: -1.16, timestamp: new Date() },
  { id: "3", symbol: "HDFCBANK", name: "HDFC Bank", signal: "BUY", confidence: 91, price: 1678.45, change: 28.75, changePercent: 1.74, timestamp: new Date() },
  { id: "4", symbol: "INFY", name: "Infosys", signal: "NEUTRAL", confidence: 54, price: 1456.90, change: -2.15, changePercent: -0.15, timestamp: new Date() },
  { id: "5", symbol: "ICICIBANK", name: "ICICI Bank", signal: "BUY", confidence: 83, price: 1089.30, change: 15.60, changePercent: 1.45, timestamp: new Date() },
  { id: "6", symbol: "BHARTIARTL", name: "Bharti Airtel", signal: "SELL", confidence: 68, price: 1234.55, change: -18.90, changePercent: -1.51, timestamp: new Date() },
  { id: "7", symbol: "SBIN", name: "State Bank of India", signal: "BUY", confidence: 79, price: 654.85, change: 8.45, changePercent: 1.31, timestamp: new Date() },
  { id: "8", symbol: "WIPRO", name: "Wipro", signal: "NEUTRAL", confidence: 51, price: 412.30, change: 1.20, changePercent: 0.29, timestamp: new Date() },
  { id: "9", symbol: "TATASTEEL", name: "Tata Steel", signal: "SELL", confidence: 76, price: 145.60, change: -3.25, changePercent: -2.18, timestamp: new Date() },
  { id: "10", symbol: "MARUTI", name: "Maruti Suzuki", signal: "BUY", confidence: 85, price: 12456.80, change: 187.35, changePercent: 1.53, timestamp: new Date() },
]

const getSignalColor = (signal: SignalType) => {
  switch (signal) {
    case "BUY":
      return "bg-buy/20 text-buy border-buy/30"
    case "SELL":
      return "bg-sell/20 text-sell border-sell/30"
    case "NEUTRAL":
      return "bg-neutral/20 text-neutral border-neutral/30"
  }
}

const getSignalIcon = (signal: SignalType) => {
  switch (signal) {
    case "BUY":
      return <TrendingUp className="h-3 w-3" />
    case "SELL":
      return <TrendingDown className="h-3 w-3" />
    case "NEUTRAL":
      return <Minus className="h-3 w-3" />
  }
}

export function LiveSignalsSidebar({ onSelectStock }: { onSelectStock: (symbol: string) => void }) {
  const [signals, setSignals] = useState(mockSignals)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    let cancelled = false

    const fetchAndUpdate = async () => {
      setIsUpdating(true)

      try {
        const res = await fetch(`${API_BASE_URL}/api/market-data`, { cache: "no-store" })
        if (!res.ok) return
        const data = await res.json()

        const reliance = data?.prices?.["RELIANCE.NS"]
        const tcs = data?.prices?.["TCS.NS"]

        if (cancelled) return

        setSignals((prev) =>
          prev.map((signal) => {
            if (signal.symbol === "RELIANCE" && reliance?.price != null) {
              return {
                ...signal,
                price: Number(reliance.price),
                change: Number(reliance.change ?? 0),
                changePercent: Number(reliance.changePercent ?? 0),
                timestamp: new Date(),
              }
            }

            if (signal.symbol === "TCS" && tcs?.price != null) {
              return {
                ...signal,
                price: Number(tcs.price),
                change: Number(tcs.change ?? 0),
                changePercent: Number(tcs.changePercent ?? 0),
                timestamp: new Date(),
              }
            }

            return signal
          })
        )
      } finally {
        if (!cancelled) setIsUpdating(false)
      }
    }

    fetchAndUpdate()
    const interval = setInterval(fetchAndUpdate, 30_000)

    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [])

  return (
    <div className="flex h-full flex-col bg-sidebar border-r border-sidebar-border">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20">
            <Brain className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-sidebar-foreground">AI Signals</h2>
            <p className="text-xs text-muted-foreground">Live Analysis</p>
          </div>
        </div>
        <RefreshCw className={cn("h-4 w-4 text-muted-foreground", isUpdating && "animate-spin text-primary")} />
      </div>

      {/* Status */}
      <div className="flex items-center gap-2 border-b border-sidebar-border px-4 py-2">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary"></span>
          </span>
          <span className="text-xs text-muted-foreground">NSE Live</span>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <Zap className="h-3 w-3 text-primary" />
          <span className="text-xs font-medium text-primary">{signals.filter(s => s.signal === "BUY").length} Buys</span>
        </div>
      </div>

      {/* Signals List */}
      <ScrollArea className="flex-1">
        <div className="space-y-1 p-2">
          {signals.map((signal) => (
            <button
              key={signal.id}
              onClick={() => onSelectStock(signal.symbol)}
              className="group w-full rounded-lg border border-transparent bg-secondary/50 p-3 text-left transition-all hover:border-primary/30 hover:bg-secondary"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-sidebar-foreground">
                      {signal.symbol}
                    </span>
                    <Badge 
                      variant="outline" 
                      className={cn("h-5 gap-1 border px-1.5 text-[10px] font-semibold", getSignalColor(signal.signal))}
                    >
                      {getSignalIcon(signal.signal)}
                      {signal.signal}
                    </Badge>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {signal.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-medium text-sidebar-foreground">
                    ₹{signal.price.toFixed(2)}
                  </p>
                  <p className={cn(
                    "font-mono text-xs",
                    signal.change >= 0 ? "text-buy" : "text-sell"
                  )}>
                    {signal.change >= 0 ? "+" : ""}{signal.changePercent.toFixed(2)}%
                  </p>
                </div>
              </div>
              
              {/* Confidence Bar */}
              <div className="mt-2">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-muted-foreground">AI Confidence</span>
                  <span className="font-mono font-medium text-primary">{signal.confidence.toFixed(0)}%</span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-secondary">
                  <div 
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${signal.confidence}%` }}
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-3">
        <p className="text-center text-[10px] text-muted-foreground">
          Powered by NeuralTrade AI Engine v2.4
        </p>
      </div>
    </div>
  )
}
