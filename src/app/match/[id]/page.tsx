"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";
import { Activity } from "lucide-react";

export default function PublicMatchPage() {
  const params = useParams();
  const matchId = params.id as string;
  const supabase = createClient();
  
  const [match, setMatch] = useState<any>(null);
  const [innings, setInnings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatch = async () => {
      const { data: matchData } = await supabase
        .from('matches')
        .select('*, team_a:teams!matches_team_a_id_fkey(*), team_b:teams!matches_team_b_id_fkey(*)')
        .eq('id', matchId)
        .single();
        
      if (matchData) {
        setMatch(matchData);
        
        const { data: inningsData } = await supabase
          .from('innings')
          .select('*')
          .eq('match_id', matchId)
          .order('innings_number', { ascending: false })
          .limit(1)
          .single();
          
        setInnings(inningsData);
      }
      setLoading(false);
    };
    
    fetchMatch();

    const channel = supabase.channel(`public:match-${matchId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'innings', filter: `match_id=eq.${matchId}` }, (payload) => {
        setInnings(payload.new);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter: `id=eq.${matchId}` }, (payload) => {
        setMatch((prev: any) => ({ ...prev, ...payload.new }));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [matchId, supabase]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Activity className="animate-pulse h-12 w-12 text-green-500" />
      </div>
    );
  }

  if (!match) return <div>Match not found</div>;

  return (
    <div className="container max-w-3xl mx-auto p-4 md:py-8">
      
      {/* Score Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-emerald-400"></div>
        
        <div className="flex justify-between items-center mb-6">
          <span className="text-xs px-2 py-1 bg-red-500/20 text-red-400 rounded-md font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            LIVE
          </span>
          <span className="text-xs text-slate-400 font-medium">{match.ground || 'Local Ground'}</span>
        </div>

        <div className="flex justify-between items-center mb-8">
          <div className="flex flex-col items-center gap-3 w-1/3">
             <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-2xl font-black border-2 border-slate-700 shadow-inner">
               {match.team_a?.team_name?.charAt(0)}
             </div>
             <span className="font-bold text-center">{match.team_a?.team_name}</span>
          </div>

          <div className="flex flex-col items-center justify-center w-1/3">
            <h1 className="text-5xl font-black tabular-nums tracking-tighter">
              {innings?.total_runs || 0}<span className="text-2xl text-slate-400 font-bold">/{innings?.total_wickets || 0}</span>
            </h1>
            <span className="text-slate-400 font-medium mt-1">
              Overs <span className="text-white">{(innings?.total_overs || 0).toFixed(1)}</span>
            </span>
          </div>

          <div className="flex flex-col items-center gap-3 w-1/3">
             <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-2xl font-black border-2 border-slate-700 shadow-inner">
               {match.team_b?.team_name?.charAt(0)}
             </div>
             <span className="font-bold text-center">{match.team_b?.team_name}</span>
          </div>
        </div>
        
        <div className="text-center text-sm font-medium text-green-400">
           {match.team_a?.team_name} need 45 runs in 24 balls.
        </div>
      </div>

      {/* Tabs placeholder */}
      <div className="flex gap-4 mt-8 border-b border-slate-800 pb-2">
         <button className="text-green-500 font-bold pb-2 border-b-2 border-green-500">Scorecard</button>
         <button className="text-slate-400 font-medium pb-2 hover:text-white transition-colors">Commentary</button>
         <button className="text-slate-400 font-medium pb-2 hover:text-white transition-colors">Playing XI</button>
      </div>
      
      {/* Scorecard Body */}
      <div className="mt-6 space-y-4">
        {/* Batsmen */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="bg-slate-800/50 px-4 py-2 text-xs font-semibold text-slate-400 grid grid-cols-12">
            <div className="col-span-6">BATSMAN</div>
            <div className="col-span-1 text-right">R</div>
            <div className="col-span-1 text-right">B</div>
            <div className="col-span-1 text-right">4s</div>
            <div className="col-span-1 text-right">6s</div>
            <div className="col-span-2 text-right">SR</div>
          </div>
          <div className="divide-y divide-slate-800">
             <div className="px-4 py-3 text-sm grid grid-cols-12 items-center hover:bg-slate-800/20">
               <div className="col-span-6 font-bold flex items-center gap-2">
                 Virat Kohli <span className="text-green-500">*</span>
               </div>
               <div className="col-span-1 text-right font-bold">54</div>
               <div className="col-span-1 text-right text-slate-400">32</div>
               <div className="col-span-1 text-right text-slate-400">4</div>
               <div className="col-span-1 text-right text-slate-400">2</div>
               <div className="col-span-2 text-right text-slate-400">168.75</div>
             </div>
             <div className="px-4 py-3 text-sm grid grid-cols-12 items-center hover:bg-slate-800/20">
               <div className="col-span-6 font-bold flex items-center gap-2">
                 Rohit Sharma
               </div>
               <div className="col-span-1 text-right font-bold">28</div>
               <div className="col-span-1 text-right text-slate-400">16</div>
               <div className="col-span-1 text-right text-slate-400">2</div>
               <div className="col-span-1 text-right text-slate-400">2</div>
               <div className="col-span-2 text-right text-slate-400">175.00</div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
