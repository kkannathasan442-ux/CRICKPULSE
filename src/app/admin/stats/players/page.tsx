// src/app/admin/stats/players/page.tsx
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic"; // always fresh data

export default async function AdminPlayersStatsPage() {
  const supabase = await createClient();
  const { data: stats, error } = await supabase
    .from("player_stats_cache")
    .select("player_id, runs, balls, fours, sixes, strike_rate, wickets, overs, economy")
    .order("runs", { ascending: false });

  if (error) {
    // In admin routes we can redirect to a safe page
    redirect("/admin");
    return null;
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto p-6 bg-black/30 backdrop-blur-xl rounded-xl shadow-2xl">
      <h1 className="text-3xl font-bold text-white flex items-center gap-2">
        Player Statistics
      </h1>
      <Table className="bg-slate-900/60 backdrop-blur">
        <TableHeader className="bg-slate-800 text-slate-300">
          <TableRow>
            <TableHead className="px-4 py-2">Player ID</TableHead>
            <TableHead className="px-4 py-2">Runs</TableHead>
            <TableHead className="px-4 py-2">Balls</TableHead>
            <TableHead className="px-4 py-2">4s</TableHead>
            <TableHead className="px-4 py-2">6s</TableHead>
            <TableHead className="px-4 py-2">SR</TableHead>
            <TableHead className="px-4 py-2">Wickets</TableHead>
            <TableHead className="px-4 py-2">Overs</TableHead>
            <TableHead className="px-4 py-2">Economy</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-slate-800">
          {stats?.map((s) => (
            <TableRow key={s.player_id} className="hover:bg-slate-800/50 transition-colors">
              <TableCell className="px-4 py-2 font-mono text-slate-200">{s.player_id}</TableCell>
              <TableCell className="px-4 py-2 text-green-400">{s.runs}</TableCell>
              <TableCell className="px-4 py-2 text-slate-300">{s.balls}</TableCell>
              <TableCell className="px-4 py-2 text-yellow-400">{s.fours}</TableCell>
              <TableCell className="px-4 py-2 text-yellow-400">{s.sixes}</TableCell>
              <TableCell className="px-4 py-2 text-blue-400">{s.strike_rate?.toFixed(2)}</TableCell>
              <TableCell className="px-4 py-2 text-red-400">{s.wickets}</TableCell>
              <TableCell className="px-4 py-2 text-slate-300">{s.overs?.toFixed(1)}</TableCell>
              <TableCell className="px-4 py-2 text-purple-400">{s.economy?.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Button onClick={async () => {
        await fetch('/api/analytics/recompute', { method: 'POST' });
        // reload page to show updated data
        location.reload();
      }} className="self-start bg-indigo-600 hover:bg-indigo-700 text-white">
        Recompute Stats
      </Button>
    </div>
  );
}
