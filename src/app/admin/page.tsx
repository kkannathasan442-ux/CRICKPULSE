import Link from "next/link";
import { Trophy, Users, Activity, PlusCircle } from "lucide-react";

export default function AdminDashboard() {
  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-600 bg-clip-text text-transparent">Admin Dashboard</h1>
          <p className="text-slate-400 mt-1">Manage your cricket tournaments, teams, and matches.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quick Stats Cards */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-400 mb-1">Active Tournaments</p>
              <h3 className="text-4xl font-black">2</h3>
            </div>
            <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl">
              <Trophy className="h-6 w-6" />
            </div>
          </div>
          <Link href="/admin/tournaments" className="text-sm text-green-400 hover:text-green-300 mt-4 inline-block font-medium">View all &rarr;</Link>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-400 mb-1">Registered Teams</p>
              <h3 className="text-4xl font-black">16</h3>
            </div>
            <div className="p-3 bg-purple-500/20 text-purple-400 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
          </div>
          <Link href="/admin/teams" className="text-sm text-green-400 hover:text-green-300 mt-4 inline-block font-medium">View all &rarr;</Link>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-400 mb-1">Matches Today</p>
              <h3 className="text-4xl font-black">4</h3>
            </div>
            <div className="p-3 bg-red-500/20 text-red-400 rounded-xl">
              <Activity className="h-6 w-6" />
            </div>
          </div>
          <Link href="/admin/matches" className="text-sm text-green-400 hover:text-green-300 mt-4 inline-block font-medium">View all &rarr;</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="flex flex-col gap-3">
            <Link href="/admin/tournaments/new" className="flex items-center gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-green-500/50 hover:bg-slate-800 transition-all group">
               <PlusCircle className="h-5 w-5 text-green-500 group-hover:scale-110 transition-transform" />
               <span className="font-medium">Create New Tournament</span>
            </Link>
            <Link href="/admin/teams/new" className="flex items-center gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-purple-500/50 hover:bg-slate-800 transition-all group">
               <Users className="h-5 w-5 text-purple-500 group-hover:scale-110 transition-transform" />
               <span className="font-medium">Register New Team</span>
            </Link>
            <Link href="/admin/matches/new" className="flex items-center gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-red-500/50 hover:bg-slate-800 transition-all group">
               <Activity className="h-5 w-5 text-red-500 group-hover:scale-110 transition-transform" />
               <span className="font-medium">Schedule Match</span>
            </Link>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
           <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
           <div className="text-slate-400 text-sm flex flex-col justify-center items-center h-40 opacity-70">
             <Activity className="h-8 w-8 mb-2" />
             No recent activity.
           </div>
        </div>
      </div>
    </div>
  );
}
