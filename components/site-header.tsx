'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Wind } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Wind className="size-4" aria-hidden="true" />
          </span>
          <span className="font-mono text-sm font-semibold tracking-tight">AIRSENSE</span>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-1">
          <Link
            href="/"
            className={cn(
              'rounded-md px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors',
              pathname === '/' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            Dashboard
          </Link>
          <Link
            href="/architecture"
            className={cn(
              'rounded-md px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors',
              pathname === '/architecture'
                ? 'bg-secondary text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            Architecture
          </Link>
        </nav>
      </div>
    </header>
  )
}
