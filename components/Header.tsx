"use client"

import Link from 'next/link'
import { ModeToggle } from '@/components/ui/mode-toggle'
import { cn } from '@/lib/utils'

export function Header() {
  return (
    <header className={cn("sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60")}> 
      <div className="container mx-auto max-w-6xl flex h-14 items-center justify-between px-4">
        <Link href="/" className="font-semibold tracking-tight">
          AI Agent Orchestration
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <Link href="/results" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Results</Link>
          <ModeToggle />
        </nav>
      </div>
    </header>
  )
}


