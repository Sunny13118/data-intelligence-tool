'use client'

import type { AirQualityData } from '@/lib/api'

type Pollutant = {
  key: string
  label: string
  value: number
  unit: string
  /** WHO / EPA rough guideline used to scale the bar */
  guideline: number
  source: string
}

export function PollutantGrid({ current }: { current: AirQualityData['current'] }) {
  const pollutants: Pollutant[] = [
    { key: 'pm2_5', label: 'PM2.5', value: current.pm2_5, unit: 'µg/m³', guideline: 15, source: 'Fine particles from combustion' },
    { key: 'pm10', label: 'PM10', value: current.pm10, unit: 'µg/m³', guideline: 45, source: 'Dust, pollen, construction' },
    { key: 'ozone', label: 'O₃', value: current.ozone, unit: 'µg/m³', guideline: 100, source: 'Ground-level ozone / smog' },
    { key: 'no2', label: 'NO₂', value: current.nitrogen_dioxide, unit: 'µg/m³', guideline: 25, source: 'Vehicle exhaust emissions' },
    { key: 'so2', label: 'SO₂', value: current.sulphur_dioxide, unit: 'µg/m³', guideline: 40, source: 'Industrial fuel burning' },
    { key: 'co', label: 'CO', value: current.carbon_monoxide, unit: 'µg/m³', guideline: 4000, source: 'Incomplete combustion' },
  ]

  return (
    <section aria-label="Pollutant breakdown" className="flex flex-col gap-3">
      <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Pollutant Breakdown · vs WHO 24h Guideline
      </h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {pollutants.map((p) => {
          const ratio = p.value / p.guideline
          const pct = Math.min(100, ratio * 50)
          const color =
            ratio <= 1 ? 'var(--aqi-good)' : ratio <= 2 ? 'var(--aqi-moderate)' : 'var(--aqi-unhealthy)'
          return (
            <div key={p.key} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs font-semibold">{p.label}</span>
                <span
                  className="font-mono text-[10px] tabular-nums"
                  style={{ color }}
                >
                  {ratio <= 1 ? 'OK' : `${ratio.toFixed(1)}× limit`}
                </span>
              </div>
              <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">
                {p.value < 10 ? p.value.toFixed(1) : Math.round(p.value)}
                <span className="ml-1 text-xs font-normal text-muted-foreground">{p.unit}</span>
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{p.source}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
