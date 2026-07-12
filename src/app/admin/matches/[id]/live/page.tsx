"use client";

import { useEffect, useState } from 'react';
import useSWR from 'swr';
import LiveScoringPanel from './LiveScoringPanel';
import Scoreboard from './Scoreboard';
import MatchControlPanel from './MatchControlPanel';
import { useRouter } from 'next/navigation';

// Simple fetcher for SWR
const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function LiveMatchPage({ params }: { params: { id: string } }) {
  const { id: matchId } = params;
  const router = useRouter();

  // SWR polling every 2 seconds
  const { data, error, mutate } = useSWR(`/api/match/${matchId}/state`, fetcher, {
    refreshInterval: 2000,
    dedupingInterval: 0,
  });

  // If match is completed, redirect to result page
  useEffect(() => {
    if (data?.match?.status === 'completed') {
      router.replace(`/admin/matches/${matchId}/result`);
    }
  }, [data, router, matchId]);

  if (error) return <div className="error">Failed to load match state.</div>;
  if (!data) return <div className="loading">Loading match data...</div>;

  const { match, innings, overs, runRate, requiredRunRate } = data;

  return (
    <div className="live-container">
      <h1 className="title">Live Scoring – Match {matchId}</h1>
      <MatchControlPanel matchId={matchId} status={match.status} />
      <Scoreboard
        totalRuns={innings.total_runs}
        totalWickets={innings.total_wickets}
        overs={overs}
        runRate={runRate}
        requiredRunRate={requiredRunRate}
      />
      <LiveScoringPanel matchId={matchId} innings={innings.innings} oversCompleted={innings.overs_completed} ballsInCurrentOver={innings.balls_in_current_over} />
      <style jsx>{`
        .live-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
          background: rgba(20, 20, 20, 0.6);
          backdrop-filter: blur(12px);
          border-radius: 12px;
          color: #fff;
        }
        .title {
          text-align: center;
          margin-bottom: 1.5rem;
          font-size: 2rem;
          font-weight: 600;
        }
        .loading, .error {
          text-align: center;
          font-size: 1.2rem;
          margin-top: 2rem;
        }
      `}</style>
    </div>
  );
}
