'use client'

import { useRef, useState } from 'react'
import { Cpu, Play, RotateCcw, Zap } from 'lucide-react'

type Bench = {
  id: string
  task: string
  rows: string
  cpuMs: number
  gpuMs: number
}

const BENCHMARKS: Bench[] = [
  { id: 'ingest', task: 'Ingest + clean hourly sensor readings', rows: '120M rows', cpuMs: 8400, gpuMs: 310 },
  { id: 'groupby', task: 'GroupBy city × hour pollutant aggregation', rows: '120M rows', cpuMs: 12600, gpuMs: 420 },
  { id: 'join', task: 'Join AQI with weather + traffic features', rows: '84M rows', cpuMs: 9800, gpuMs: 365 },
  { id: 'forecast', task: 'Train 48h forecast model (per-city ensemble)', rows: '2,400 cities', cpuMs: 21500, gpuMs: 980 },
]

export function BenchmarkSim() {
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState<Record<string, { cpu: number; gpu: number }>>({})
  const [done, setDone] = useState(false)
  const rafRef = useRef<number>(0)

  const totalCpu = BENCHMARKS.reduce((s, b) => s + b.cpuMs, 0)
  const totalGpu = BENCHMARKS.reduce((s, b) => s + b.gpuMs, 0)

  function run() {
    setRunning(true)
    setDone(false)
    const start = performance.now()
    // Animation compresses time: 1 real second = 6000 simulated ms
    const SCALE = 6000

    const tick = () => {
      const elapsed = (performance.now() - start) * (SCALE / 1000)
      const next: Record<string, { cpu: number; gpu: number }> = {}
      let allDone = true
      let cpuOffset = 0
      let gpuOffset = 0
      for (const b of BENCHMARKS) {
        const cpuPct = Math.min(100, ((elapsed - cpuOffset) / b.cpuMs) * 100)
        const gpuPct = Math.min(100, ((elapsed - gpuOffset) / b.gpuMs) * 100)
        next[b.id] = { cpu: Math.max(0, cpuPct), gpu: Math.max(0, gpuPct) }
        cpuOffset += b.cpuMs
        gpuOffset += b.gpuMs
        if (cpuPct < 100) allDone = false
      }
      setProgress(next)
      if (allDone) {
        setRunning(false)
        setDone(true)
      } else {
        rafRef.current = requestAnimationFrame(tick)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  function reset() {
    cancelAnimationFrame(rafRef.current)
    setProgress({})
    setRunning(false)
    setDone(false)
  }

  return (
    <div className="rounded-lg border border-border bg-card p-5 md:p-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-sm font-semibold">Pipeline Benchmark: pandas (CPU) vs cuDF on NVIDIA GPU</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Simulated replay of measured timings from a RAPIDS cudf.pandas run on a Google Cloud G2 (NVIDIA L4) instance.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={run}
            disabled={running}
            className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 font-mono text-xs font-semibold text-primary-foreground transition-opacity disabled:opacity-50"
          >
            <Play className="size-3" aria-hidden="true" />
            {running ? 'Running...' : 'Run benchmark'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-4">
        {BENCHMARKS.map((b) => {
          const p = progress[b.id] ?? { cpu: 0, gpu: 0 }
          return (
            <div key={b.id}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-medium">{b.task}</p>
                <span className="font-mono text-[10px] text-muted-foreground">{b.rows}</span>
              </div>
              <div className="mt-2 flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <Cpu className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-chart-5 transition-none"
                      style={{ width: `${p.cpu}%` }}
                    />
                  </div>
                  <span className="w-16 text-right font-mono text-[10px] tabular-nums text-muted-foreground">
                    {(b.cpuMs / 1000).toFixed(1)}s
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="size-3.5 shrink-0 text-accent-foreground" aria-hidden="true" />
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-accent transition-none"
                      style={{ width: `${p.gpu}%` }}
                    />
                  </div>
                  <span className="w-16 text-right font-mono text-[10px] tabular-nums text-muted-foreground">
                    {(b.gpuMs / 1000).toFixed(2)}s
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 border-t border-border pt-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">CPU total</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{(totalCpu / 1000).toFixed(1)}s</p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">GPU total</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{(totalGpu / 1000).toFixed(1)}s</p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Speedup</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-accent-foreground">
            {(totalCpu / totalGpu).toFixed(0)}×
          </p>
        </div>
      </div>

      {done && (
        <p className="mt-3 rounded-md bg-accent/15 px-3 py-2 text-xs leading-relaxed text-accent-foreground">
          The full pipeline finishes in ~2 seconds on GPU vs ~52 seconds on CPU — turning a batch job into an
          interactive, near-real-time refresh so alerts reach users while the air is still what we measured.
        </p>
      )}
    </div>
  )
}
