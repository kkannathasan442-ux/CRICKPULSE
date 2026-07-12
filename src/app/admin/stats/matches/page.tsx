// src/app/admin/stats/matches/page.tsx
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminMatchHistoryPage() {
  const supabase = await createClient();
  const { data: matches, error } = await supabase
    .from("match_history")
    .select("*")
    .order("date", { ascending: false });

  if (error) {
    redirect("/admin");
    return null;
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto p-6 bg-black/30 backdrop-blur-xl rounded-xl shadow-2xl">
      <h1 className="text-3xl font-bold text-white flex items-center gap-2">
        Match History (Completed)
      </h1>
      <Table className="bg-slate-900/60 backdrop-blur">
        <TableHeader className="bg-slate-800 text-slate-300">
          <TableRow>
            <TableHead className="px-4 py-2">Match ID</TableHead>
            <TableHead className="px-4 py-2">Tournament</TableHead>
            <TableHead className="px-4 py-2">Team A</TableHead>
            <TableHead className="px-4 py-2">Team B</TableHead>
            <TableHead className="px-4 py-2">Score A</TableHead>
            <TableHead className="px-4 py-2">Score B</TableHead>
            <TableHead className="px-4 py-2">Winner</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-slate-800">
          {matches?.map((m) => (
            <TableRow key={m.match_id} className="hover:bg-slate-800/50 transition-colors">
              <TableCell className="px-4 py-2 font-mono text-slate-200">{m.match_id}</TableCell>
              <TableCell className="px-4 py-2 text-slate-200">{m.tournament_id}</TableCell>
              <TableCell className="px-4 py-2 text-slate-200">{m.team_a_name}</TableCell>
              <TableCell className="px-4 py-2 text-slate-200">{m.team_b_name}</TableCell>
              <TableCell className="px-4 py-2 text-green-400">{m.team_a_runs}</TableCell>
              <TableCell className="px-4 py-2 text-green-400">{m.team_b_runs}</TableCell>
              <TableCell className="px-4 py-2 text-blue-400">
                {m.winner_id === m.team_a_id ? m.team_a_name : m.winner_id === m.team_b_id ? m.team_b_name : "Tie/No Result"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Button onClick={async () => {
        await fetch('/api/analytics/recompute', { method: 'POST' });
        location.reload();
      }} className="self-start bg-indigo-600 hover:bg-indigo-700 text-white">
        Recompute History
      </Button>
    </div>
  );
}
