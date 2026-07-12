import Link from 'next/link'
import { AlertTriangle, ArrowLeft } from 'lucide-react'

export const metadata = {
  title: 'Unauthorized - CRICKPULSE',
  description: 'Access denied',
}

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-red-500/10 blur-[120px]" />
      
      <div className="w-full max-w-md p-8 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-800 shadow-2xl shadow-black/50 text-center flex flex-col items-center">
        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
        <p className="text-slate-400 mb-8">
          You do not have permission to access the admin dashboard.
        </p>
        
        <Link 
          href="/"
          className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 px-6 rounded-lg transition-colors border border-slate-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Return Home
        </Link>
      </div>
    </div>
  )
}
