export type City = {
  id: number
  name: string
  country: string
  admin1?: string
  latitude: number
  longitude: number
}

export type AirQualityData = {
  current: {
    time: string
    us_aqi: number
    pm2_5: number
    pm10: number
    ozone: number
    nitrogen_dioxide: number
    sulphur_dioxide: number
    carbon_monoxide: number
  }
  hourly: {
    time: string[]
    us_aqi: (number | null)[]
    pm2_5: (number | null)[]
    ozone: (number | null)[]
  }
}

export type WeatherData = {
  current: {
    temperature_2m: number
    relative_humidity_2m: number
    wind_speed_10m: number
    weather_code: number
  }
}

export const fetcher = async <T,>(url: string): Promise<T> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return res.json()
}

export function airQualityUrl(lat: number, lon: number): string {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide',
    hourly: 'us_aqi,pm2_5,ozone',
    forecast_days: '3',
    timezone: 'auto',
  })
  return `https://air-quality-api.open-meteo.com/v1/air-quality?${params}`
}

export function weatherUrl(lat: number, lon: number): string {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
    timezone: 'auto',
  })
  return `https://api.open-meteo.com/v1/forecast?${params}`
}

export function geocodeUrl(query: string): string {
  const params = new URLSearchParams({ name: query, count: '6', language: 'en', format: 'json' })
  return `https://geocoding-api.open-meteo.com/v1/search?${params}`
}

export const DEFAULT_CITY: City = {
  id: 1261481,
  name: 'New Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
}

export const QUICK_CITIES: City[] = [
  DEFAULT_CITY,
  { id: 5368361, name: 'Los Angeles', country: 'United States', latitude: 34.0522, longitude: -118.2437 },
  { id: 2643743, name: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278 },
  { id: 1850147, name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503 },
  { id: 1275339, name: 'Mumbai', country: 'India', latitude: 19.076, longitude: 72.8777 },
  { id: 1816670, name: 'Beijing', country: 'China', latitude: 39.9042, longitude: 116.4074 },
]
