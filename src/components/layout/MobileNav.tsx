"use client";

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Trophy, Settings, Activity } from 'lucide-react'

export function MobileNav() {
  const pathname = usePathname()

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/'
    return pathname.startsWith(path)
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-slate-800 bg-slate-950/90 backdrop-blur pb-safe">
      <Link 
        href="/" 
        className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive('/') ? 'text-green-500' : 'text-slate-400 hover:text-slate-300'}`}
      >
        <Home className="h-5 w-5" />
        <span className="text-[10px] font-medium">Home</span>
      </Link>
      
      <Link 
        href="/tournaments" 
        className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive('/tournaments') ? 'text-green-500' : 'text-slate-400 hover:text-slate-300'}`}
      >
        <Trophy className="h-5 w-5" />
        <span className="text-[10px] font-medium">Tourneys</span>
      </Link>
      
      <Link 
        href="/admin" 
        className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive('/admin') ? 'text-green-500' : 'text-slate-400 hover:text-slate-300'}`}
      >
        <Settings className="h-5 w-5" />
        <span className="text-[10px] font-medium">Admin</span>
      </Link>
    </nav>
  )
}
