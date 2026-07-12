// src/app/admin/stats/tournaments/page.tsx
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminTournamentStatsPage() {
  const supabase = await createClient();
  const { data: points, error } = await supabase
    .from("tournament_points_cache")
    .select("tournament_id, team_id, points, nrr")
    .order("points", { ascending: false });

  if (error) {
    redirect("/admin");
    return null;
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto p-6 bg-black/30 backdrop-blur-xl rounded-xl shadow-2xl">
      <h1 className="text-3xl font-bold text-white flex items-center gap-2">
        Tournament Points Table
      </h1>
      <Table className="bg-slate-900/60 backdrop-blur">
        <TableHeader className="bg-slate-800 text-slate-300">
          <TableRow>
            <TableHead className="px-4 py-2">Tournament ID</TableHead>
            <TableHead className="px-4 py-2">Team ID</TableHead>
            <TableHead className="px-4 py-2">Points</TableHead>
            <TableHead className="px-4 py-2">NRR</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-slate-800">
          {points?.map((p) => (
            <TableRow key={`${p.tournament_id}-${p.team_id}`} className="hover:bg-slate-800/50 transition-colors">
              <TableCell className="px-4 py-2 font-mono text-slate-200">{p.tournament_id}</TableCell>
              <TableCell className="px-4 py-2 font-mono text-slate-200">{p.team_id}</TableCell>
              <TableCell className="px-4 py-2 text-green-400">{p.points}</TableCell>
              <TableCell className="px-4 py-2 text-blue-400">{Number(p.nrr).toFixed(3)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Button onClick={async () => {
        await fetch('/api/analytics/recompute', { method: 'POST' });
        location.reload();
      }} className="self-start bg-indigo-600 hover:bg-indigo-700 text-white">
        Recompute Points
      </Button>
    </div>
  );
}
