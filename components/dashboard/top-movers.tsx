"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Flame, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Mover {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  volume: string
  marketCap: string
}

const gainers: Mover[] = [
  { symbol: "ADANIENT", name: "Adani Enterprises", price: 2876.45, change: 187.30, changePercent: 6.97, volume: "12.4M", marketCap: "3.2T" },
  { symbol: "TATAMOTORS", name: "Tata Motors", price: 945.60, change: 52.85, changePercent: 5.92, volume: "28.7M", marketCap: "3.1T" },
  { symbol: "BAJFINANCE", name: "Bajaj Finance", price: 6789.25, change: 342.15, changePercent: 5.31, volume: "4.2M", marketCap: "4.1T" },
  { symbol: "HINDALCO", name: "Hindalco Industries", price: 567.80, change: 24.65, changePercent: 4.54, volume: "15.8M", marketCap: "1.3T" },
  { symbol: "ONGC", name: "Oil & Natural Gas", price: 276.35, change: 11.20, changePercent: 4.22, volume: "18.3M", marketCap: "3.5T" },
]

const losers: Mover[] = [
  { symbol: "TECHM", name: "Tech Mahindra", price: 1234.50, change: -89.75, changePercent: -6.78, volume: "8.9M", marketCap: "1.2T" },
  { symbol: "HCLTECH", name: "HCL Technologies", price: 1456.20, change: -78.45, changePercent: -5.11, volume: "6.2M", marketCap: "3.9T" },
  { symbol: "COALINDIA", name: "Coal India", price: 389.65, change: -18.30, changePercent: -4.49, volume: "14.5M", marketCap: "2.4T" },
  { symbol: "BPCL", name: "Bharat Petroleum", price: 567.80, change: -24.15, changePercent: -4.08, volume: "11.2M", marketCap: "1.2T" },
  { symbol: "POWERGRID", name: "Power Grid Corp", price: 287.45, change: -10.85, changePercent: -3.64, volume: "16.7M", marketCap: "2.0T" },
]

export function TopMovers({ className }: { className?: string }) {
  const [activeGainers, setActiveGainers] = useState(gainers)
  const [activeLosers, setActiveLosers] = useState(losers)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveGainers(prev => prev.map(m => ({
        ...m,
        price: m.price + (Math.random() - 0.3) * 5,
        change: m.change + (Math.random() - 0.3) * 2,
        changePercent: m.changePercent + (Math.random() - 0.3) * 0.2,
      })))
      setActiveLosers(prev => prev.map(m => ({
        ...m,
        price: m.price + (Math.random() - 0.7) * 5,
        change: m.change + (Math.random() - 0.7) * 2,
        changePercent: m.changePercent + (Math.random() - 0.7) * 0.2,
      })))
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const MoverRow = ({ mover, isGainer }: { mover: Mover; isGainer: boolean }) => (
    <div className="group relative overflow-hidden rounded-lg border border-glass-border bg-glass p-3 backdrop-blur-xl transition-all hover:border-primary/30 hover:bg-secondary/50">
      {/* Glassmorphism shine effect */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
      
      <div className="relative flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold text-card-foreground">
              {mover.symbol}
            </span>
            {isGainer ? (
              <Flame className="h-3.5 w-3.5 text-buy" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5 text-sell" />
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {mover.name}
          </p>
        </div>
        
        <div className="text-right">
          <p className="font-mono text-sm font-medium text-card-foreground">
            ₹{mover.price.toFixed(2)}
          </p>
          <div className={cn(
            "flex items-center justify-end gap-0.5 font-mono text-xs font-semibold",
            isGainer ? "text-buy" : "text-sell"
          )}>
            {isGainer ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {isGainer ? "+" : ""}{mover.changePercent.toFixed(2)}%
          </div>
        </div>
      </div>
      
      <div className="mt-2 flex items-center justify-between border-t border-glass-border pt-2 text-[10px] text-muted-foreground">
        <span>Vol: {mover.volume}</span>
        <span>MCap: ₹{mover.marketCap}</span>
      </div>
    </div>
  )

  return (
    <div className={cn("rounded-xl border border-border bg-card", className)}>
      <Tabs defaultValue="gainers" className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-card-foreground">Top Movers</h3>
          </div>
          <TabsList className="h-8 bg-secondary/50">
            <TabsTrigger value="gainers" className="h-6 gap-1 px-2 text-xs data-[state=active]:bg-buy/20 data-[state=active]:text-buy">
              <TrendingUp className="h-3 w-3" />
              Gainers
            </TabsTrigger>
            <TabsTrigger value="losers" className="h-6 gap-1 px-2 text-xs data-[state=active]:bg-sell/20 data-[state=active]:text-sell">
              <TrendingDown className="h-3 w-3" />
              Losers
            </TabsTrigger>
          </TabsList>
        </div>
        
        <div className="flex-1 overflow-auto p-3">
          <TabsContent value="gainers" className="m-0 space-y-2">
            {activeGainers.map((mover) => (
              <MoverRow key={mover.symbol} mover={mover} isGainer={true} />
            ))}
          </TabsContent>
          
          <TabsContent value="losers" className="m-0 space-y-2">
            {activeLosers.map((mover) => (
              <MoverRow key={mover.symbol} mover={mover} isGainer={false} />
            ))}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
