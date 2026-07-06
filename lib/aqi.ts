export type AqiCategory = {
  label: string
  colorVar: string
  textClass: string
  bgClass: string
  advice: string
}

export function getAqiCategory(aqi: number): AqiCategory {
  if (aqi <= 50)
    return {
      label: 'Good',
      colorVar: 'var(--aqi-good)',
      textClass: 'text-aqi-good',
      bgClass: 'bg-aqi-good',
      advice: 'Air quality is satisfactory. Outdoor activity is safe for everyone.',
    }
  if (aqi <= 100)
    return {
      label: 'Moderate',
      colorVar: 'var(--aqi-moderate)',
      textClass: 'text-aqi-moderate',
      bgClass: 'bg-aqi-moderate',
      advice: 'Acceptable air quality. Unusually sensitive people should limit prolonged exertion.',
    }
  if (aqi <= 150)
    return {
      label: 'Unhealthy for Sensitive Groups',
      colorVar: 'var(--aqi-sensitive)',
      textClass: 'text-aqi-sensitive',
      bgClass: 'bg-aqi-sensitive',
      advice: 'Children, elderly, and people with respiratory conditions should reduce outdoor exertion.',
    }
  if (aqi <= 200)
    return {
      label: 'Unhealthy',
      colorVar: 'var(--aqi-unhealthy)',
      textClass: 'text-aqi-unhealthy',
      bgClass: 'bg-aqi-unhealthy',
      advice: 'Everyone may experience health effects. Limit outdoor activity.',
    }
  return {
    label: aqi <= 300 ? 'Very Unhealthy' : 'Hazardous',
    colorVar: 'var(--aqi-hazardous)',
    textClass: 'text-aqi-hazardous',
    bgClass: 'bg-aqi-hazardous',
    advice: 'Health alert. Avoid all outdoor activity and keep windows closed.',
  }
}

export type PersonaRisk = {
  id: string
  name: string
  description: string
  score: number
  level: 'Low' | 'Elevated' | 'High' | 'Severe'
  recommendation: string
}

function levelFor(score: number): PersonaRisk['level'] {
  if (score < 30) return 'Low'
  if (score < 55) return 'Elevated'
  if (score < 80) return 'High'
  return 'Severe'
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))

export function computePersonaRisks(input: {
  usAqi: number
  pm25: number
  pm10: number
  ozone: number
  no2: number
  so2: number
}): PersonaRisk[] {
  const { usAqi, pm25, ozone, no2, so2 } = input

  const commuter = clamp(usAqi * 0.45 + no2 * 0.6 + ozone * 0.15)
  const parent = clamp(usAqi * 0.4 + pm25 * 1.6 + ozone * 0.12)
  const asthma = clamp(usAqi * 0.35 + pm25 * 2.2 + ozone * 0.2 + so2 * 0.8)

  return [
    {
      id: 'commuter',
      name: 'Commuter',
      description: 'Cycling or walking to work near traffic corridors',
      score: commuter,
      level: levelFor(commuter),
      recommendation:
        commuter < 30
          ? 'Safe to bike or walk your usual route.'
          : commuter < 55
            ? 'Prefer side streets away from heavy traffic.'
            : commuter < 80
              ? 'Consider transit or driving today; avoid rush-hour exposure.'
              : 'Avoid outdoor commuting. NO2 and particulate exposure is severe.',
    },
    {
      id: 'parent',
      name: 'Parent / Children',
      description: 'Outdoor play, school sports, and recess decisions',
      score: parent,
      level: levelFor(parent),
      recommendation:
        parent < 30
          ? 'Outdoor play and sports are fine.'
          : parent < 55
            ? 'Outdoor play is OK; keep intense sports shorter.'
            : parent < 80
              ? 'Move activities indoors where possible.'
              : 'Keep children indoors. PM2.5 levels are dangerous for developing lungs.',
    },
    {
      id: 'asthma',
      name: 'Asthma / Respiratory',
      description: 'People with asthma, COPD, or heart conditions',
      score: asthma,
      level: levelFor(asthma),
      recommendation:
        asthma < 30
          ? 'Conditions are favorable. Normal activity is fine.'
          : asthma < 55
            ? 'Carry your inhaler; limit prolonged outdoor exertion.'
            : asthma < 80
              ? 'Stay indoors with filtration if possible. Pre-medicate per your action plan.'
              : 'Health alert: remain indoors, run air purifiers, and monitor symptoms closely.',
    },
  ]
}

export type WindowRec = {
  start: string
  end: string
  avgAqi: number
}

/** Find the best and worst 3-hour windows in the next 24 hours of hourly AQI data. */
export function findActivityWindows(times: string[], aqi: (number | null)[]): { best: WindowRec | null; worst: WindowRec | null } {
  const now = Date.now()
  const idx: number[] = []
  for (let i = 0; i < times.length; i++) {
    const t = new Date(times[i]).getTime()
    if (t >= now && t <= now + 24 * 3600 * 1000 && aqi[i] != null) idx.push(i)
  }
  if (idx.length < 3) return { best: null, worst: null }

  let best: WindowRec | null = null
  let worst: WindowRec | null = null
  for (let j = 0; j + 2 < idx.length; j++) {
    const a = idx[j]
    const vals = [aqi[idx[j]], aqi[idx[j + 1]], aqi[idx[j + 2]]] as number[]
    const avg = vals.reduce((s, v) => s + v, 0) / 3
    const rec: WindowRec = { start: times[a], end: times[idx[j + 2]], avgAqi: Math.round(avg) }
    if (!best || avg < best.avgAqi) best = rec
    if (!worst || avg > worst.avgAqi) worst = rec
  }
  return { best, worst }
}

export function formatHour(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric' })
}
