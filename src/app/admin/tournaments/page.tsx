import { createClient } from "@/lib/supabase/server";
import { Trophy, Plus, Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminTournamentsPage() {
  const supabase = await createClient();
  
  const { data: tournaments } = await supabase
    .from("tournaments")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
             <Trophy className="text-green-500 h-8 w-8" />
             Manage Tournaments
          </h1>
          <p className="text-slate-400 mt-1">Create and manage your cricket tournaments.</p>
        </div>
        <Link href="/admin/tournaments/new" className="inline-flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl h-9 px-4">
           <Plus className="mr-2 h-5 w-5" />
           New Tournament
        </Link>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Tournament Name</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Overs</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {tournaments?.map((t) => (
                <tr key={t.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-bold">{t.tournament_name}</td>
                  <td className="px-6 py-4">
                     <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${
                       t.status === 'live' ? 'bg-red-500/20 text-red-400' :
                       t.status === 'completed' ? 'bg-slate-800 text-slate-400' :
                       'bg-blue-500/20 text-blue-400'
                     }`}>
                       {t.status}
                     </span>
                  </td>
                  <td className="px-6 py-4 text-slate-400">{t.overs_per_match}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                       <Button variant="ghost" size="icon" className="text-blue-400 hover:bg-blue-500/20 hover:text-blue-300">
                         <Edit className="h-4 w-4" />
                       </Button>
                       <Button variant="ghost" size="icon" className="text-red-400 hover:bg-red-500/20 hover:text-red-300">
                         <Trash2 className="h-4 w-4" />
                       </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {(!tournaments || tournaments.length === 0) && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                    No tournaments found. Create one to get started!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
