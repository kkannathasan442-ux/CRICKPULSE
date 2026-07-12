import Link from 'next/link'
import { Activity } from 'lucide-react'

export function TopBar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur supports-[backdrop-filter]:bg-slate-950/60">
      <div className="container flex h-14 items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Activity className="h-6 w-6 text-green-500" />
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-green-400 to-emerald-600 bg-clip-text text-transparent">
            CrickPulse
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/" className="transition-colors hover:text-green-400">Home</Link>
          <Link href="/tournaments" className="transition-colors hover:text-green-400">Tournaments</Link>
          <Link href="/admin" className="transition-colors hover:text-green-400">Admin</Link>
        </nav>
      </div>
    </header>
  )
}
