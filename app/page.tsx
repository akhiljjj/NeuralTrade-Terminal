"use client"

import { useState } from "react"
import { Header } from "@/components/dashboard/header"
import { LiveSignalsSidebar } from "@/components/dashboard/live-signals-sidebar"
import { TradingChart } from "@/components/dashboard/trading-chart"
import { SentimentGauge } from "@/components/dashboard/sentiment-gauge"
import { AIAnalystCard } from "@/components/dashboard/ai-analyst-card"
import { TopMovers } from "@/components/dashboard/top-movers"

export default function Dashboard() {
  const [selectedStock, setSelectedStock] = useState("RELIANCE")

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Live Signals */}
        <aside className="hidden w-80 flex-shrink-0 overflow-hidden lg:block">
          <LiveSignalsSidebar onSelectStock={setSelectedStock} />
        </aside>

        {/* Main Area */}
        <main className="flex flex-1 flex-col overflow-hidden">
          <div className="flex flex-1 flex-col gap-4 overflow-auto p-4 xl:flex-row">
            {/* Chart - Takes most space */}
            <div className="flex-1 min-h-[400px] xl:min-h-0">
              <TradingChart symbol={selectedStock} />
            </div>

            {/* Right Panel - Sentiment & Movers */}
            <div className="flex w-full flex-col gap-4 xl:w-80">
              <SentimentGauge />
              <AIAnalystCard />
              <TopMovers className="flex-1 min-h-[300px]" />
            </div>
          </div>

          {/* Mobile Signals - Only visible on smaller screens */}
          <div className="border-t border-border lg:hidden">
            <div className="p-4">
              <h3 className="mb-3 text-sm font-semibold text-foreground">Quick Signals</h3>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {["RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK"].map((symbol) => (
                  <button
                    key={symbol}
                    onClick={() => setSelectedStock(symbol)}
                    className={`flex-shrink-0 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      selectedStock === symbol
                        ? "border-primary bg-primary/20 text-primary"
                        : "border-border bg-secondary/50 text-muted-foreground hover:border-primary/50"
                    }`}
                  >
                    {symbol}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 px-4 py-3">
        <div className="flex flex-col gap-2">
          {/* Disclaimer */}
          <div className="rounded-md bg-secondary/30 px-3 py-2">
            <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground/80">AI Research Prototype:</span>{" "}
              This tool provides technical pattern signals for educational purposes only. In compliance with SEBI 2026 Algo Trading guidelines, this is not an automated execution platform.
            </p>
          </div>
          
          {/* Status Bar */}
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <div className="flex items-center gap-4">
              <span>NSE Data delayed by 15 min</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline">NeuralTrade AI v2.4</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary"></span>
              </span>
              <span>System Online</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
