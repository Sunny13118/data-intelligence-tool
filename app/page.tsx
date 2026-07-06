'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { ActivityWindows } from '@/components/activity-windows'
import { AqiHero } from '@/components/aqi-hero'
import { CitySearch } from '@/components/city-search'
import { ForecastChart } from '@/components/forecast-chart'
import { PersonaRisk } from '@/components/persona-risk'
import { PollutantGrid } from '@/components/pollutant-grid'
import { SiteHeader } from '@/components/site-header'
import {
  airQualityUrl,
  DEFAULT_CITY,
  fetcher,
  weatherUrl,
  type AirQualityData,
  type City,
  type WeatherData,
} from '@/lib/api'

const REFRESH_MS = 5 * 60 * 1000

export default function DashboardPage() {
  const [city, setCity] = useState<City>(DEFAULT_CITY)

  const { data: air, error: airError, isLoading } = useSWR<AirQualityData>(
    airQualityUrl(city.latitude, city.longitude),
    fetcher,
    { refreshInterval: REFRESH_MS, keepPreviousData: true },
  )
  const { data: weather } = useSWR<WeatherData>(weatherUrl(city.latitude, city.longitude), fetcher, {
    refreshInterval: REFRESH_MS,
    keepPreviousData: true,
  })

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">Air Quality Decision Hub</h1>
          <p className="text-sm text-muted-foreground">
            Live pollution intelligence from the Open-Meteo network. Should you go outside right now?
          </p>
        </div>

        <CitySearch selected={city} onSelect={setCity} />

        {airError && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
            Failed to load air quality data. Please try again in a moment.
          </div>
        )}

        {isLoading && !air && (
          <div className="flex flex-col gap-3" aria-live="polite" aria-busy="true">
            <div className="h-56 animate-pulse rounded-lg border border-border bg-card" />
            <div className="grid gap-3 md:grid-cols-3">
              <div className="h-44 animate-pulse rounded-lg border border-border bg-card" />
              <div className="h-44 animate-pulse rounded-lg border border-border bg-card" />
              <div className="h-44 animate-pulse rounded-lg border border-border bg-card" />
            </div>
            <span className="sr-only">Loading air quality data</span>
          </div>
        )}

        {air && (
          <>
            <AqiHero city={city} usAqi={air.current.us_aqi} time={air.current.time} weather={weather?.current} />
            <PersonaRisk current={air.current} />
            <ActivityWindows hourly={air.hourly} />
            <ForecastChart hourly={air.hourly} />
            <PollutantGrid current={air.current} />
          </>
        )}
      </main>
      <footer className="border-t border-border py-4">
        <p className="mx-auto max-w-6xl px-4 text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground md:px-6">
          Data: Open-Meteo Air Quality API · Auto-refreshes every 5 min · Built for Google Gen AI Academy Hackathon
        </p>
      </footer>
    </div>
  )
}
