"use client"

import { useState, useEffect, useMemo } from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ComposedChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts"
import { TrendingUp, TrendingDown, Clock, BarChart3, CandlestickChart, LineChart } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface ChartProps {
  symbol: string
}

type TimeFrame = "1D" | "1W" | "1M" | "3M" | "1Y"
type ChartType = "area" | "candlestick" | "line"

const generateChartData = (days: number, basePrice: number) => {
  const data = []
  let price = basePrice
  const now = new Date()
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    
    const change = (Math.random() - 0.48) * (basePrice * 0.03)
    price = Math.max(price + change, basePrice * 0.8)
    
    const open = price - (Math.random() - 0.5) * (basePrice * 0.01)
    const high = Math.max(open, price) + Math.random() * (basePrice * 0.015)
    const low = Math.min(open, price) - Math.random() * (basePrice * 0.015)
    const close = price
    const volume = Math.floor(Math.random() * 5000000) + 1000000
    
    data.push({
      date: date.toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      time: date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      open,
      high,
      low,
      close,
      volume,
      price: close,
    })
  }
  
  return data
}

const stockData: Record<string, { name: string; basePrice: number; sector: string }> = {
  RELIANCE: { name: "Reliance Industries Ltd", basePrice: 2456.75, sector: "Energy" },
  TCS: { name: "Tata Consultancy Services", basePrice: 3876.20, sector: "IT" },
  HDFCBANK: { name: "HDFC Bank Ltd", basePrice: 1678.45, sector: "Banking" },
  INFY: { name: "Infosys Ltd", basePrice: 1456.90, sector: "IT" },
  ICICIBANK: { name: "ICICI Bank Ltd", basePrice: 1089.30, sector: "Banking" },
  BHARTIARTL: { name: "Bharti Airtel Ltd", basePrice: 1234.55, sector: "Telecom" },
  SBIN: { name: "State Bank of India", basePrice: 654.85, sector: "Banking" },
  WIPRO: { name: "Wipro Ltd", basePrice: 412.30, sector: "IT" },
  TATASTEEL: { name: "Tata Steel Ltd", basePrice: 145.60, sector: "Metals" },
  MARUTI: { name: "Maruti Suzuki India", basePrice: 12456.80, sector: "Auto" },
}

const timeFrameDays: Record<TimeFrame, number> = {
  "1D": 1,
  "1W": 7,
  "1M": 30,
  "3M": 90,
  "1Y": 365,
}

export function TradingChart({ symbol }: ChartProps) {
  const [timeFrame, setTimeFrame] = useState<TimeFrame>("1M")
  const [chartType, setChartType] = useState<ChartType>("area")
  const [currentPrice, setCurrentPrice] = useState<number | null>(null)
  const [chartData, setChartData] = useState<ReturnType<typeof generateChartData>>([])
  const [isClient, setIsClient] = useState(false)
  
  const stock = stockData[symbol] || stockData.RELIANCE
  
  // Generate chart data only on client side to avoid hydration mismatch
  useEffect(() => {
    setIsClient(true)
    setChartData(generateChartData(timeFrameDays[timeFrame], stock.basePrice))
  }, [timeFrame, stock.basePrice])
  
  const firstPrice = chartData[0]?.price || stock.basePrice
  const lastPrice = chartData[chartData.length - 1]?.price || stock.basePrice
  const priceChange = chartData.length > 0 ? lastPrice - firstPrice : 0
  const priceChangePercent = chartData.length > 0 ? ((priceChange / firstPrice) * 100) : 0
  const isPositive = priceChange >= 0
  
  useEffect(() => {
    if (chartData.length > 0) {
      setCurrentPrice(lastPrice)
    }
    
    const interval = setInterval(() => {
      setCurrentPrice(prev => prev !== null ? prev + (Math.random() - 0.5) * 2 : stock.basePrice)
    }, 2000)
    
    return () => clearInterval(interval)
  }, [lastPrice, chartData.length, stock.basePrice])
  
  const minPrice = chartData.length > 0 ? Math.min(...chartData.map(d => d.low)) * 0.998 : stock.basePrice * 0.9
  const maxPrice = chartData.length > 0 ? Math.max(...chartData.map(d => d.high)) * 1.002 : stock.basePrice * 1.1
  const avgPrice = (minPrice + maxPrice) / 2

  // Show loading state until client-side data is ready
  if (!isClient || chartData.length === 0) {
    return (
      <div className="flex h-full flex-col rounded-xl border border-border bg-card">
        <div className="flex flex-1 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <span className="text-sm text-muted-foreground">Loading chart data...</span>
          </div>
        </div>
      </div>
    )
  }
  
  // Use a display price that falls back to lastPrice if currentPrice hasn't been set yet
  const displayPrice = currentPrice ?? lastPrice

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-4">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-card-foreground">{symbol}</h2>
              <Badge variant="outline" className="text-xs text-muted-foreground">
                {stock.sector}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{stock.name}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="flex items-center gap-2">
              <span className="font-mono text-2xl font-bold text-card-foreground">
                ₹{displayPrice.toFixed(2)}
              </span>
              <div className={cn(
                "flex items-center gap-1 rounded-md px-2 py-1",
                isPositive ? "bg-buy/20 text-buy" : "bg-sell/20 text-sell"
              )}>
                {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                <span className="font-mono text-sm font-semibold">
                  {isPositive ? "+" : ""}{priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              Last updated: {new Date().toLocaleTimeString("en-IN")}
            </p>
          </div>
        </div>
      </div>
      
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
        <div className="flex items-center gap-1">
          {(["1D", "1W", "1M", "3M", "1Y"] as TimeFrame[]).map((tf) => (
            <Button
              key={tf}
              variant={timeFrame === tf ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeFrame(tf)}
              className={cn(
                "h-7 px-3 text-xs font-medium",
                timeFrame === tf && "bg-primary text-primary-foreground"
              )}
            >
              {tf}
            </Button>
          ))}
        </div>
        
        <div className="flex items-center gap-1 rounded-lg border border-border bg-secondary/50 p-0.5">
          <Button
            variant={chartType === "area" ? "default" : "ghost"}
            size="sm"
            onClick={() => setChartType("area")}
            className="h-7 w-7 p-0"
          >
            <BarChart3 className="h-4 w-4" />
          </Button>
          <Button
            variant={chartType === "candlestick" ? "default" : "ghost"}
            size="sm"
            onClick={() => setChartType("candlestick")}
            className="h-7 w-7 p-0"
          >
            <CandlestickChart className="h-4 w-4" />
          </Button>
          <Button
            variant={chartType === "line" ? "default" : "ghost"}
            size="sm"
            onClick={() => setChartType("line")}
            className="h-7 w-7 p-0"
          >
            <LineChart className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      {/* Chart */}
      <div className="flex-1 p-4">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "area" ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={isPositive ? "oklch(0.65 0.2 145)" : "oklch(0.6 0.22 25)"} stopOpacity={0.4}/>
                  <stop offset="95%" stopColor={isPositive ? "oklch(0.65 0.2 145)" : "oklch(0.6 0.22 25)"} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: "oklch(0.6 0 0)", fontSize: 11 }}
                tickMargin={8}
              />
              <YAxis 
                domain={[minPrice, maxPrice]}
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: "oklch(0.6 0 0)", fontSize: 11 }}
                tickFormatter={(value) => `₹${value.toFixed(0)}`}
                width={65}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "oklch(0.12 0.008 260)", 
                  border: "1px solid oklch(0.22 0.015 260)",
                  borderRadius: "8px",
                  color: "oklch(0.95 0 0)"
                }}
                formatter={(value: number) => [`₹${value.toFixed(2)}`, "Price"]}
                labelStyle={{ color: "oklch(0.6 0 0)" }}
              />
              <ReferenceLine y={avgPrice} stroke="oklch(0.3 0 0)" strokeDasharray="3 3" />
              <Area
                type="monotone"
                dataKey="price"
                stroke={isPositive ? "oklch(0.65 0.2 145)" : "oklch(0.6 0.22 25)"}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorPrice)"
              />
            </AreaChart>
          ) : chartType === "candlestick" ? (
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: "oklch(0.6 0 0)", fontSize: 11 }}
                tickMargin={8}
              />
              <YAxis 
                domain={[minPrice, maxPrice]}
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: "oklch(0.6 0 0)", fontSize: 11 }}
                tickFormatter={(value) => `₹${value.toFixed(0)}`}
                width={65}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "oklch(0.12 0.008 260)", 
                  border: "1px solid oklch(0.22 0.015 260)",
                  borderRadius: "8px",
                  color: "oklch(0.95 0 0)"
                }}
                formatter={(value: number, name: string) => [`₹${value.toFixed(2)}`, name]}
                labelStyle={{ color: "oklch(0.6 0 0)" }}
              />
              <Bar 
                dataKey="volume" 
                fill="oklch(0.3 0.02 260)" 
                opacity={0.3}
                yAxisId="volume"
              />
              <YAxis yAxisId="volume" orientation="right" hide domain={[0, "dataMax * 3"]} />
              <Line
                type="monotone"
                dataKey="high"
                stroke="oklch(0.65 0.2 145)"
                strokeWidth={1}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="low"
                stroke="oklch(0.6 0.22 25)"
                strokeWidth={1}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="close"
                stroke="oklch(0.7 0.15 55)"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          ) : (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: "oklch(0.6 0 0)", fontSize: 11 }}
                tickMargin={8}
              />
              <YAxis 
                domain={[minPrice, maxPrice]}
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: "oklch(0.6 0 0)", fontSize: 11 }}
                tickFormatter={(value) => `₹${value.toFixed(0)}`}
                width={65}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "oklch(0.12 0.008 260)", 
                  border: "1px solid oklch(0.22 0.015 260)",
                  borderRadius: "8px",
                  color: "oklch(0.95 0 0)"
                }}
                formatter={(value: number) => [`₹${value.toFixed(2)}`, "Price"]}
                labelStyle={{ color: "oklch(0.6 0 0)" }}
              />
              <Line
                type="monotone"
                dataKey="price"
                stroke={isPositive ? "oklch(0.65 0.2 145)" : "oklch(0.6 0.22 25)"}
                strokeWidth={2}
                dot={false}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
      
      {/* Volume Bar */}
      <div className="border-t border-border px-4 py-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Volume</span>
          <span className="font-mono font-medium text-card-foreground">
            {(chartData[chartData.length - 1]?.volume / 1000000).toFixed(2)}M
          </span>
        </div>
        <ResponsiveContainer width="100%" height={40}>
          <BarChart data={chartData.slice(-20)} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
            <Bar 
              dataKey="volume" 
              fill="oklch(0.55 0.2 270)"
              opacity={0.6}
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
