'use client'

import { useState } from 'react'
import { login } from '@/app/login/actions'
import { Activity } from 'lucide-react'

export function LoginForm() {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError(null)
    
    try {
      const result = await login(formData)
      if (result?.error) {
        setError(result.error)
      }
    } catch (e) {
      setError('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md p-8 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-800 shadow-2xl shadow-black/50">
      <div className="flex flex-col items-center mb-8">
        <div className="p-3 bg-red-500/10 rounded-full mb-4">
          <Activity className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold text-white">CRICKPULSE Admin</h1>
        <p className="text-slate-400 text-sm mt-2">Sign in to manage tournaments</p>
      </div>

      <form action={handleSubmit} className="flex flex-col gap-5">
        {error && (
          <div className="p-3 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg">
            {error}
          </div>
        )}
        
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-sm font-medium text-slate-300">
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500/50 text-slate-100 transition-all"
            placeholder="admin@crickpulse.com"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm font-medium text-slate-300">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500/50 text-slate-100 transition-all"
            placeholder="••••••••"
          />
        </div>

        <div className="flex items-center gap-2 mt-1">
          <input 
            type="checkbox" 
            id="remember" 
            name="remember"
            className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-red-500 focus:ring-red-500/50 focus:ring-offset-slate-900" 
          />
          <label htmlFor="remember" className="text-sm text-slate-400">
            Remember me
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center h-[44px]"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            'Sign In'
          )}
        </button>
      </form>
    </div>
  )
}
