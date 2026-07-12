"use client";

import { useEffect, useState } from "react";
import { useScoringStore } from "@/store/scoringStore";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function ScoringPad({ matchId, initialData }: { matchId: string, initialData: any }) {
  const { match, innings, balls, striker, nonStriker, bowler, totalRuns, totalWickets, totalOvers, addBall, undoLastBall, setMatchData } = useScoringStore();
  const supabase = createClient();

  useEffect(() => {
    if (initialData) {
      setMatchData(initialData.match, initialData.innings, initialData.balls);
    }
  }, [initialData, setMatchData]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase.channel(`match-${matchId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ball_by_ball', filter: `match_id=eq.${matchId}` }, (payload) => {
        // Handle incoming realtime balls if they are not from this client
        console.log("Realtime payload:", payload);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [matchId, supabase]);

  const handleRun = async (runs: number) => {
    if (!innings || !striker || !bowler) return;

    const ballData = {
      match_id: matchId,
      innings_id: innings.id,
      over_number: Math.floor(totalOvers),
      ball_number: Math.round((totalOvers - Math.floor(totalOvers)) * 10) + 1,
      striker_id: striker.id,
      non_striker_id: nonStriker?.id || null,
      bowler_id: bowler.id,
      runs_scored: runs,
      is_extra: false,
      extra_type: null,
      extras_awarded: 0,
      is_wicket: false,
      wicket_type: null,
      player_out_id: null,
    };

    // Optimistic UI update
    addBall(ballData);

    // Sync to DB
    const { error } = await supabase.from('ball_by_ball').insert([ballData]);
    if (error) console.error("Error saving ball:", error);
    
    // Check for over complete, strike rotation
  };

  const handleWicket = async () => {
     // Trigger wicket modal
  };

  const handleExtra = async (type: string) => {
     // Trigger extra modal / logic
  };

  if (!match) return <div>Loading scoring pad...</div>;

  return (
    <div className="flex flex-col h-full bg-slate-950 text-white pb-20">
      
      {/* Score Header */}
      <div className="sticky top-0 z-10 bg-slate-900 border-b border-slate-800 p-4 rounded-b-3xl shadow-xl shadow-black/50">
        <div className="flex justify-between items-center mb-2">
           <span className="text-sm font-semibold text-slate-400">1st Innings</span>
           <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-md">Live</span>
        </div>
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-5xl font-black tracking-tighter">
              {totalRuns}<span className="text-2xl text-slate-400 font-bold">/{totalWickets}</span>
            </h1>
            <p className="text-slate-400 text-sm font-medium mt-1">Overs: <span className="text-white">{totalOvers.toFixed(1)}</span></p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-400">CRR</p>
            <p className="text-xl font-bold">{(totalRuns / (Math.floor(totalOvers) + (totalOvers % 1) * 10 / 6 || 1)).toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Current Players */}
      <div className="p-4 grid grid-cols-2 gap-4 mt-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="text-xs text-slate-500 font-semibold mb-1">BATSMEN</div>
          <div className="flex justify-between items-center text-sm font-bold text-green-400">
            <span>{striker?.player_name || 'Select Striker'} *</span>
            <span>24 (12)</span>
          </div>
          <div className="flex justify-between items-center text-sm text-slate-400 mt-1">
            <span>{nonStriker?.player_name || 'Select Non-Striker'}</span>
            <span>12 (8)</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="text-xs text-slate-500 font-semibold mb-1">BOWLER</div>
          <div className="flex justify-between items-center text-sm font-bold text-white">
            <span>{bowler?.player_name || 'Select Bowler'}</span>
          </div>
          <div className="text-xs text-slate-400 mt-1">
            2.3-0-18-1
          </div>
        </div>
      </div>

      {/* Control Pad */}
      <div className="mt-auto px-4 pb-4 space-y-4">
        
        {/* Runs Row */}
        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3, 4, 6].map((run) => (
            <Button 
              key={run}
              onClick={() => handleRun(run)}
              className={`h-16 text-2xl font-bold rounded-xl ${
                run === 4 || run === 6 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white border border-blue-500 shadow-lg shadow-blue-900/50' 
                  : 'bg-slate-800 hover:bg-slate-700 text-white'
              }`}
            >
              {run}
            </Button>
          ))}
          <Button 
            className="h-16 text-lg font-bold rounded-xl bg-slate-800 hover:bg-slate-700 col-span-2"
          >
            5
          </Button>
        </div>

        {/* Action Row */}
        <div className="grid grid-cols-4 gap-2">
          <Button 
            onClick={handleWicket}
            className="h-14 font-bold rounded-xl bg-red-600 hover:bg-red-700 text-white col-span-2 shadow-lg shadow-red-900/50"
          >
            WICKET
          </Button>
          <Button 
            onClick={() => handleExtra('wide')}
            className="h-14 font-bold rounded-xl bg-orange-600 hover:bg-orange-700 text-white"
          >
            WD
          </Button>
          <Button 
            onClick={() => handleExtra('no-ball')}
            className="h-14 font-bold rounded-xl bg-orange-600 hover:bg-orange-700 text-white"
          >
            NB
          </Button>
        </div>

        {/* Bottom Actions */}
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={undoLastBall}
            className="h-12 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Undo
          </Button>
          <Button 
            className="h-12 flex-1 bg-slate-800 hover:bg-slate-700 text-white"
          >
            Leg Bye
          </Button>
          <Button 
            className="h-12 flex-1 bg-slate-800 hover:bg-slate-700 text-white"
          >
            Bye
          </Button>
        </div>
      </div>
    </div>
  );
}
