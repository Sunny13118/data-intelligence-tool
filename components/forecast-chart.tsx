'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AirQualityData } from '@/lib/api'

type Point = { time: string; label: string; aqi: number | null; pm25: number | null }

function buildSeries(hourly: AirQualityData['hourly']): Point[] {
  const now = Date.now()
  const points: Point[] = []
  for (let i = 0; i < hourly.time.length; i++) {
    const t = new Date(hourly.time[i]).getTime()
    if (t < now - 3600 * 1000 || t > now + 48 * 3600 * 1000) continue
    points.push({
      time: hourly.time[i],
      label: new Date(hourly.time[i]).toLocaleTimeString([], { hour: 'numeric' }),
      aqi: hourly.us_aqi[i],
      pm25: hourly.pm2_5[i],
    })
  }
  return points
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: Point }> }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 shadow-md">
      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {new Date(p.time).toLocaleString([], { weekday: 'short', hour: 'numeric' })}
      </p>
      <p className="mt-1 text-sm font-semibold tabular-nums">AQI {p.aqi != null ? Math.round(p.aqi) : '—'}</p>
      <p className="text-xs tabular-nums text-muted-foreground">
        PM2.5 {p.pm25 != null ? p.pm25.toFixed(1) : '—'} µg/m³
      </p>
    </div>
  )
}

export function ForecastChart({ hourly }: { hourly: AirQualityData['hourly'] }) {
  const data = buildSeries(hourly)

  return (
    <section aria-label="48 hour AQI forecast" className="flex flex-col gap-3">
      <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        48-Hour AQI Forecast
      </h2>
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="aqiFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontFamily: 'var(--font-mono)' }}
                tickLine={false}
                axisLine={false}
                interval={5}
              />
              <YAxis
                tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontFamily: 'var(--font-mono)' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<ChartTooltip />} />
              <ReferenceLine
                y={100}
                stroke="var(--aqi-sensitive)"
                strokeDasharray="4 4"
                label={{
                  value: 'Unhealthy threshold',
                  position: 'insideTopRight',
                  fontSize: 10,
                  fill: 'var(--aqi-sensitive)',
                  fontFamily: 'var(--font-mono)',
                }}
              />
              <Area
                type="monotone"
                dataKey="aqi"
                stroke="var(--chart-1)"
                strokeWidth={2}
                fill="url(#aqiFill)"
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  )
}
