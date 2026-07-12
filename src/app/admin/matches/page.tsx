"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Edit, Trash2, Plus } from "lucide-react";
import Link from "next/link";
import { Match } from "@/types/match";

export default function AdminMatchesPage() {
  const supabase = createClient();
  const [matches, setMatches] = useState<any[]>([]);
  const router = useRouter();

  const fetchMatches = useCallback(async () => {
    const { data } = await supabase
      .from('matches')
      .select(`id, tournament_id, team_a:teams!matches_team_a_id_fkey(team_name), team_b:teams!matches_team_b_id_fkey(team_name), status, result, date, time`)
      .order('date', { ascending: true });
    setMatches(data || []);
  }, [supabase]);

  useEffect(() => {
    fetchMatches();
    const channel = supabase.channel('public:matches')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches' }, fetchMatches)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchMatches, supabase]);

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Edit className="h-8 w-8 text-yellow-400" /> Matches Management
        </h1>
        <Link href="/admin/matches/new" className="inline-flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl h-9 px-4">
          <Plus className="mr-2 h-5 w-5" /> New Match
        </Link>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="bg-slate-950 text-slate-400 uppercase text-xs">
            <TableHead className="px-4 py-2">Tournament</TableHead>
            <TableHead className="px-4 py-2">Teams</TableHead>
            <TableHead className="px-4 py-2">Date & Time</TableHead>
            <TableHead className="px-4 py-2">Status</TableHead>
            <TableHead className="px-4 py-2 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {matches.map((m) => (
            <TableRow key={m.id} className="hover:bg-slate-800/50 transition-colors">
              <TableCell className="px-4 py-2 font-medium">{m.tournament_id}</TableCell>
              <TableCell className="px-4 py-2 flex gap-2 items-center">
                <span>{m.team_a?.team_name || 'TBD'}</span> <span className="font-bold">vs</span> <span>{m.team_b?.team_name || 'TBD'}</span>
              </TableCell>
              <TableCell className="px-4 py-2 text-sm text-slate-400">
                {m.date ? new Date(m.date).toLocaleDateString() : '-'} {m.time ? m.time.slice(0,5) : ''}
              </TableCell>
              <TableCell className="px-4 py-2">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  m.status === 'live' ? 'bg-red-500/20 text-red-400' :
                  m.status === 'completed' ? 'bg-slate-800 text-slate-400' :
                  'bg-blue-500/20 text-blue-400'
                }`}>{m.status || 'scheduled'}</span>
              </TableCell>
              <TableCell className="px-4 py-2 text-right">
                <div className="flex gap-2 justify-end">
                  <Link href={`/admin/matches/${m.id}/score`} className="inline-flex items-center justify-center size-8 rounded-lg hover:bg-slate-800 text-slate-300"> 
                      <Edit className="h-4 w-4 text-green-400" />
                  </Link>
                  <Button variant="ghost" size="icon" className="text-red-400 hover:bg-red-500/20">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {matches.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="px-4 py-12 text-center text-slate-500">
                No matches found. Create one to get started!
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
