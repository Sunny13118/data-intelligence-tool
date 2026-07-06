'use client'

import { Droplets, Thermometer, Wind } from 'lucide-react'
import { getAqiCategory } from '@/lib/aqi'
import type { City, WeatherData } from '@/lib/api'

export function AqiHero({
  city,
  usAqi,
  time,
  weather,
}: {
  city: City
  usAqi: number
  time: string
  weather?: WeatherData['current']
}) {
  const cat = getAqiCategory(usAqi)
  const pct = Math.min(100, (usAqi / 300) * 100)

  return (
    <section
      aria-label="Current air quality"
      className="rounded-lg border border-border bg-card p-6 md:p-8"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Live US AQI · {city.name}, {city.country}
          </p>
          <div className="flex items-baseline gap-4">
            <span className="text-7xl font-semibold tabular-nums tracking-tight md:text-8xl" style={{ color: cat.colorVar }}>
              {Math.round(usAqi)}
            </span>
            <div className="flex flex-col">
              <span className="text-lg font-semibold text-balance">{cat.label}</span>
              <span className="font-mono text-xs text-muted-foreground">
                Updated{' '}
                {new Date(time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </span>
            </div>
          </div>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground text-pretty">{cat.advice}</p>
        </div>

        {weather && (
          <dl className="grid grid-cols-3 gap-4 md:grid-cols-1 md:gap-3">
            <div className="flex items-center gap-2">
              <Thermometer className="size-4 text-muted-foreground" aria-hidden="true" />
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Temp</dt>
                <dd className="text-sm font-medium tabular-nums">{Math.round(weather.temperature_2m)}°C</dd>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Wind className="size-4 text-muted-foreground" aria-hidden="true" />
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Wind</dt>
                <dd className="text-sm font-medium tabular-nums">{Math.round(weather.wind_speed_10m)} km/h</dd>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Droplets className="size-4 text-muted-foreground" aria-hidden="true" />
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Humidity</dt>
                <dd className="text-sm font-medium tabular-nums">{weather.relative_humidity_2m}%</dd>
              </div>
            </div>
          </dl>
        )}
      </div>

      <div className="mt-6">
        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary" role="presentation">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, backgroundColor: cat.colorVar }}
          />
        </div>
        <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted-foreground">
          <span>0</span>
          <span>50</span>
          <span>100</span>
          <span>150</span>
          <span>200</span>
          <span>300+</span>
        </div>
      </div>
    </section>
  )
}
