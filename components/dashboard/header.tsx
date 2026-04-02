"use client"

import { useState, useEffect } from "react"
import { Search, Bell, Settings, Zap, TrendingUp, TrendingDown, Activity } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface IndexData {
  name: string
  value: number
  change: number
  changePercent: number
}

const initialIndices: IndexData[] = [
  { name: "NIFTY 50", value: 22456.80, change: 145.30, changePercent: 0.65 },
  { name: "SENSEX", value: 73892.45, change: 487.65, changePercent: 0.66 },
  { name: "BANKNIFTY", value: 48234.15, change: -187.40, changePercent: -0.39 },
]

export function Header() {
  const [indices, setIndices] = useState(initialIndices)
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    // Set initial time on client to avoid hydration mismatch
    setCurrentTime(new Date())
    
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    const dataInterval = setInterval(() => {
      setIndices(prev => prev.map(index => ({
        ...index,
        value: index.value + (Math.random() - 0.5) * 20,
        change: index.change + (Math.random() - 0.5) * 5,
        changePercent: index.changePercent + (Math.random() - 0.5) * 0.1,
      })))
    }, 3000)

    return () => {
      clearInterval(timeInterval)
      clearInterval(dataInterval)
    }
  }, [])

  const marketStatus = currentTime && currentTime.getHours() >= 9 && currentTime.getHours() < 16 
    ? { label: "Market Open", color: "bg-buy" }
    : { label: "Market Closed", color: "bg-sell" }

  return (
    <header className="border-b border-border bg-card/80 backdrop-blur-xl">
      <div className="flex h-14 items-center justify-between px-4">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Zap className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-foreground">
              NeuralTrade
            </h1>
            <p className="text-[10px] font-medium uppercase tracking-wider text-primary">
              AI Terminal
            </p>
          </div>
        </div>

        {/* Indices Ticker */}
        <div className="hidden items-center gap-6 lg:flex">
          {indices.map((index) => (
            <div key={index.name} className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {index.name}
              </span>
              <span className="font-mono text-sm font-semibold text-foreground">
                {index.value.toFixed(2)}
              </span>
              <div className={cn(
                "flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-xs font-medium",
                index.change >= 0 
                  ? "bg-buy/20 text-buy" 
                  : "bg-sell/20 text-sell"
              )}>
                {index.change >= 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {index.change >= 0 ? "+" : ""}{index.changePercent.toFixed(2)}%
              </div>
            </div>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search stocks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-64 bg-secondary/50 pl-9 text-sm placeholder:text-muted-foreground focus-visible:ring-primary"
            />
          </div>

          {/* Market Status */}
          <Badge variant="outline" className="hidden gap-1.5 border-border sm:flex">
            <span className={cn("h-2 w-2 rounded-full", marketStatus.color)} />
            <span className="text-xs text-muted-foreground">{marketStatus.label}</span>
          </Badge>

          {/* Time */}
          {currentTime && (
            <div className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
              <Activity className="h-3.5 w-3.5" />
              <span className="font-mono">
                {currentTime.toLocaleTimeString("en-IN", { 
                  hour: "2-digit", 
                  minute: "2-digit", 
                  second: "2-digit" 
                })}
              </span>
            </div>
          )}

          {/* Actions */}
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Bell className="h-4 w-4 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Settings className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>
      </div>
    </header>
  )
}
