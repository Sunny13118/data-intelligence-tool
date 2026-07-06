'use client'

import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { findActivityWindows, formatHour, getAqiCategory } from '@/lib/aqi'
import type { AirQualityData } from '@/lib/api'

export function ActivityWindows({ hourly }: { hourly: AirQualityData['hourly'] }) {
  const { best, worst } = findActivityWindows(hourly.time, hourly.us_aqi)
  if (!best || !worst) return null

  const bestCat = getAqiCategory(best.avgAqi)
  const worstCat = getAqiCategory(worst.avgAqi)

  return (
    <section aria-label="Recommended activity windows" className="grid gap-3 md:grid-cols-2">
      <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0" style={{ color: 'var(--aqi-good)' }} aria-hidden="true" />
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Best window · next 24h
          </p>
          <p className="mt-1 text-sm font-semibold">
            {formatHour(best.start)} – {formatHour(best.end)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Avg AQI {best.avgAqi} ({bestCat.label}). Ideal slot for runs, commutes, or outdoor play.
          </p>
        </div>
      </div>
      <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
        <AlertTriangle className="mt-0.5 size-5 shrink-0" style={{ color: worstCat.colorVar }} aria-hidden="true" />
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Avoid window · next 24h
          </p>
          <p className="mt-1 text-sm font-semibold">
            {formatHour(worst.start)} – {formatHour(worst.end)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Avg AQI {worst.avgAqi} ({worstCat.label}). Plan indoor activities during this stretch.
          </p>
        </div>
      </div>
    </section>
  )
}
