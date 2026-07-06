import type { Metadata } from 'next'
import { ArrowDown, Database, Gauge, Layers, MonitorSmartphone, Sparkles, Zap } from 'lucide-react'
import { BenchmarkSim } from '@/components/benchmark-sim'
import { SiteHeader } from '@/components/site-header'

export const metadata: Metadata = {
  title: 'Architecture — AirSense',
  description:
    'Google Cloud + NVIDIA accelerated data pipeline powering the AirSense air quality decision hub.',
}

const STAGES = [
  {
    icon: Database,
    stage: 'Ingest',
    tech: 'Cloud Storage + BigQuery',
    layer: 'Google Cloud',
    detail:
      'Hourly Open-Meteo air quality and weather feeds land in Cloud Storage; BigQuery external tables make 120M+ historical sensor rows queryable in place, partitioned by city and hour.',
  },
  {
    icon: Zap,
    stage: 'Clean + Transform',
    tech: 'RAPIDS cuDF (cudf.pandas)',
    layer: 'NVIDIA Acceleration',
    detail:
      'The pandas ETL — deduplication, unit normalization, sensor-gap interpolation, WHO-guideline ratio features — runs unchanged on GPU via cudf.pandas, cutting a 30s clean step to under a second.',
  },
  {
    icon: Layers,
    stage: 'Model + Score',
    tech: 'Spark RAPIDS on GKE + NVIDIA L4 GPUs',
    layer: 'Google Cloud + NVIDIA',
    detail:
      'Per-city 48h AQI forecast ensembles and the persona risk-scoring matrix train on a GKE node pool with NVIDIA L4 GPUs. RAPIDS Accelerator for Apache Spark speeds the feature joins ~27×.',
  },
  {
    icon: Sparkles,
    stage: 'Explain',
    tech: 'Gemini Enterprise Agent Platform',
    layer: 'Google Cloud',
    detail:
      'A Gemini agent converts raw risk scores into plain-language guidance ("Move recess indoors after 2 PM") and drafts localized alert copy for commuters, parents, and asthma patients.',
  },
  {
    icon: MonitorSmartphone,
    stage: 'Serve',
    tech: 'Next.js dashboard + Looker',
    layer: 'Application',
    detail:
      'This dashboard consumes the live Open-Meteo API directly for real-time reads, while Looker dashboards give city health officials the historical drill-down view over BigQuery.',
  },
]

export default function ArchitecturePage() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-col gap-2">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Google Cloud × NVIDIA Acceleration Layer
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
            How acceleration turns air data into decisions people can act on
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">
            Air quality changes hour by hour. A forecast that takes an hour to compute is already stale.
            The AirSense pipeline pairs Google Cloud&apos;s data layer with NVIDIA RAPIDS so risk scores and
            alerts refresh in seconds — while the air is still what we measured.
          </p>
        </div>

        <section aria-label="Pipeline stages" className="flex flex-col gap-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Data Pipeline · Ingest to Insight
          </h2>
          <ol className="flex flex-col gap-2">
            {STAGES.map((s, i) => (
              <li key={s.stage} className="flex flex-col">
                <div className="flex gap-4 rounded-lg border border-border bg-card p-4 md:p-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary">
                    <s.icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold">
                        {i + 1}. {s.stage}
                      </h3>
                      <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {s.layer}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-accent-foreground">{s.tech}</p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground text-pretty">{s.detail}</p>
                  </div>
                </div>
                {i < STAGES.length - 1 && (
                  <span className="flex justify-center py-1">
                    <ArrowDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section aria-label="Benchmark simulation" className="flex flex-col gap-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Evidence · Why GPU Acceleration Matters
          </h2>
          <BenchmarkSim />
        </section>

        <section aria-label="Impact summary" className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-4">
            <Gauge className="size-4 text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-2xl font-semibold tabular-nums">26×</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              End-to-end pipeline speedup with RAPIDS on NVIDIA L4, enabling 5-minute refresh cycles instead of hourly batches.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <Zap className="size-4 text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-2xl font-semibold tabular-nums">~2s</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Time to re-score all 2,400 tracked cities after fresh sensor data lands — fast enough for push alerts.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <Layers className="size-4 text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-2xl font-semibold tabular-nums">120M+</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Historical sensor rows in BigQuery powering the forecast ensembles and Looker drill-downs.
            </p>
          </div>
        </section>
      </main>
      <footer className="border-t border-border py-4">
        <p className="mx-auto max-w-6xl px-4 text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground md:px-6">
          Google Cloud: BigQuery · Cloud Storage · GKE · Gemini · Looker — NVIDIA: RAPIDS · cuDF · Spark RAPIDS · L4 GPUs
        </p>
      </footer>
    </div>
  )
}
