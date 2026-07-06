'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { MapPin, Search } from 'lucide-react'
import { fetcher, geocodeUrl, QUICK_CITIES, type City } from '@/lib/api'
import { cn } from '@/lib/utils'

type GeocodeResponse = { results?: City[] }

export function CitySearch({
  selected,
  onSelect,
}: {
  selected: City
  onSelect: (city: City) => void
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const { data, isLoading } = useSWR<GeocodeResponse>(
    query.length >= 2 ? geocodeUrl(query) : null,
    fetcher,
    { keepPreviousData: true },
  )

  const results = data?.results ?? []

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <label htmlFor="city-search" className="sr-only">
          Search for a city
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="city-search"
          type="text"
          value={query}
          placeholder="Search any city worldwide..."
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          className="w-full rounded-md border border-input bg-card py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
        {open && query.length >= 2 && (
          <ul
            className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-border bg-popover shadow-lg"
            role="listbox"
            aria-label="City results"
          >
            {isLoading && results.length === 0 && (
              <li className="px-4 py-3 font-mono text-xs text-muted-foreground">Searching...</li>
            )}
            {!isLoading && results.length === 0 && (
              <li className="px-4 py-3 font-mono text-xs text-muted-foreground">No cities found</li>
            )}
            {results.map((city) => (
              <li key={city.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-secondary"
                  onMouseDown={() => {
                    onSelect(city)
                    setQuery('')
                    setOpen(false)
                  }}
                >
                  <MapPin className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="truncate">
                    {city.name}
                    <span className="text-muted-foreground">
                      {city.admin1 ? `, ${city.admin1}` : ''} · {city.country}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {QUICK_CITIES.map((city) => (
          <button
            key={city.id}
            type="button"
            onClick={() => onSelect(city)}
            className={cn(
              'rounded-full border px-3 py-1 font-mono text-xs transition-colors',
              selected.id === city.id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:border-ring hover:text-foreground',
            )}
          >
            {city.name}
          </button>
        ))}
      </div>
    </div>
  )
}
