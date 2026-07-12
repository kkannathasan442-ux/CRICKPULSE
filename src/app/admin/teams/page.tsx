import Link from "next/link";
import { Users, Plus, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from '@/lib/supabase/server';
import Image from 'next/image';

export default async function AdminTeamsPage() {
  const supabase = await createClient();
  const { data: teams } = await supabase.from("teams").select("*").order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Users className="text-blue-500 h-8 w-8" />
            Manage Teams
          </h1>
          <p className="text-slate-400 mt-1">Create and edit cricket teams.</p>
        </div>
        <Link href="/admin/teams/new" className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl h-9 px-4">
          <Plus className="mr-2 h-5 w-5" />
          New Team
        </Link>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Team Name</th>
                <th className="px-6 py-4">Owner</th>
                <th className="px-6 py-4" style={{ minWidth: "150px" }}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {teams?.map((team) => (
                <tr key={team.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-bold flex items-center gap-2">
                    {team.logo_url ? (
                      <Image src={team.logo_url} alt="logo" width={24} height={24} className="rounded-full" />
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-slate-700" />
                    )}
                    {team.team_name}
                  </td>
                  <td className="px-6 py-4 text-slate-400">{team.owner_name}</td>
                  <td className="px-6 py-4 flex gap-2 justify-end">
                    <Button variant="ghost" size="icon" className="text-green-400 hover:bg-green-500/20">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-red-400 hover:bg-red-500/20">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {(!teams || teams.length === 0) && (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-slate-500">
                    No teams found. Create one to get started!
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
