"use client"

import { useEffect, useState } from "react"
import { Brain, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

const API_BASE_URL = "https://neuraltrade-terminal-production.up.railway.app"

interface AiSummaryResponse {
  timestamp?: string
  summary?: string
  source?: "rule" | "ollama" | "gemini" | "heuristic"
}

export function AIAnalystCard({ className }: { className?: string }) {
  const [summary, setSummary] = useState<string | null>(null)
  const [source, setSource] = useState<AiSummaryResponse["source"] | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    let cancelled = false

    const fetchSummary = async () => {
      setIsLoading(true)
      try {
        const res = await fetch(`${API_BASE_URL}/api/ai-summary`, { cache: "no-store" })
        if (!res.ok) return
        const data = (await res.json()) as AiSummaryResponse
        if (cancelled) return
        setSummary(typeof data.summary === "string" ? data.summary : null)
        setSource(data.source ?? null)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    fetchSummary()
    const interval = setInterval(fetchSummary, 30_000)

    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [])

  return (
    <div className={cn("rounded-xl border border-border bg-card p-4", className)}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20">
            <Brain className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-card-foreground">AIAnalyst</h3>
            <p className="text-xs text-muted-foreground">Institutional Flow Read</p>
          </div>
        </div>
        <Sparkles className={cn("h-4 w-4 text-muted-foreground", isLoading && "animate-pulse text-primary")} />
      </div>

      <div className="rounded-lg border border-border bg-secondary/30 p-3">
        <p className="text-sm leading-relaxed text-card-foreground">
          {summary ?? "—"}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between text-[10px] text-muted-foreground">
        <span>Refresh: 30s</span>
        <span className="font-mono">{source ? `source=${source}` : ""}</span>
      </div>
    </div>
  )
}
