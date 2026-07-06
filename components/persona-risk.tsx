'use client'

import { Baby, Bike, HeartPulse } from 'lucide-react'
import { computePersonaRisks } from '@/lib/aqi'
import type { AirQualityData } from '@/lib/api'

const ICONS = {
  commuter: Bike,
  parent: Baby,
  asthma: HeartPulse,
} as const

const LEVEL_COLORS: Record<string, string> = {
  Low: 'var(--aqi-good)',
  Elevated: 'var(--aqi-moderate)',
  High: 'var(--aqi-sensitive)',
  Severe: 'var(--aqi-unhealthy)',
}

export function PersonaRisk({ current }: { current: AirQualityData['current'] }) {
  const risks = computePersonaRisks({
    usAqi: current.us_aqi,
    pm25: current.pm2_5,
    pm10: current.pm10,
    ozone: current.ozone,
    no2: current.nitrogen_dioxide,
    so2: current.sulphur_dioxide,
  })

  return (
    <section aria-label="Personalized risk scores" className="flex flex-col gap-3">
      <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Decision Support · Who Can Go Outside?
      </h2>
      <div className="grid gap-3 md:grid-cols-3">
        {risks.map((risk) => {
          const Icon = ICONS[risk.id as keyof typeof ICONS]
          const color = LEVEL_COLORS[risk.level]
          return (
            <article key={risk.id} className="flex flex-col rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-md bg-secondary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-semibold">{risk.name}</h3>
                </div>
                <span
                  className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                  style={{ backgroundColor: `color-mix(in oklch, ${color} 18%, transparent)`, color }}
                >
                  {risk.level}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{risk.description}</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="text-3xl font-semibold tabular-nums" style={{ color }}>
                  {risk.score}
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${risk.score}%`, backgroundColor: color }}
                  />
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-pretty">{risk.recommendation}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
