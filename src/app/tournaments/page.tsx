import Link from "next/link";
import { Trophy, Calendar } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function TournamentsPage() {
  const supabase = await createClient();
  
  const { data: tournaments } = await supabase
    .from("tournaments")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="container px-4 py-8 mx-auto max-w-5xl">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-green-500/20 text-green-400 rounded-full">
          <Trophy className="h-8 w-8" />
        </div>
        <h1 className="text-3xl font-black bg-gradient-to-r from-green-400 to-emerald-600 bg-clip-text text-transparent">
          Tournaments
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tournaments?.map((tournament) => (
          <Link key={tournament.id} href={`/tournaments/${tournament.id}`}>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-green-500/50 transition-all shadow-lg hover:-translate-y-1">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold">{tournament.tournament_name}</h2>
                <span className={`text-xs px-2 py-1 rounded-md font-semibold uppercase ${
                  tournament.status === 'live' ? 'bg-red-500/20 text-red-400' :
                  tournament.status === 'completed' ? 'bg-slate-800 text-slate-400' :
                  'bg-blue-500/20 text-blue-400'
                }`}>
                  {tournament.status}
                </span>
              </div>
              
              <div className="flex items-center gap-4 text-slate-400 text-sm">
                <div className="flex items-center gap-1">
                  <Trophy className="h-4 w-4" />
                  <span>{tournament.overs_per_match} Overs</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(tournament.start_date || '').toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
        {(!tournaments || tournaments.length === 0) && (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-500">
             <Trophy className="h-12 w-12 mb-4 opacity-50" />
             <p>No tournaments available at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
