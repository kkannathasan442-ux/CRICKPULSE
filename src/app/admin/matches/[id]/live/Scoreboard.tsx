"use client";

import { useState } from 'react';

interface ScoreboardProps {
  totalRuns: number;
  totalWickets: number;
  overs: number; // e.g., 12.3
  runRate: number;
  requiredRunRate?: number;
}

export default function Scoreboard({ totalRuns, totalWickets, overs, runRate, requiredRunRate }: ScoreboardProps) {
  return (
    <div className="scoreboard">
      <div className="score">
        <span className="runs">{totalRuns}</span>/<span className="wickets">{totalWickets}</span>
      </div>
      <div className="overs">Overs: {overs.toFixed(1)}</div>
      <div className="run-rate">Run Rate: {runRate.toFixed(2)}</div>
      {requiredRunRate !== undefined && (
        <div className="req-rr">Required RR: {requiredRunRate.toFixed(2)}</div>
      )}
      <style jsx>{`
        .scoreboard {
          background: rgba(25, 25, 25, 0.7);
          padding: 1rem;
          border-radius: 10px;
          backdrop-filter: blur(8px);
          color: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
        }
        .score {
          font-size: 2rem;
          font-weight: 600;
        }
        .runs { color: #4caf50; }
        .wickets { color: #ff5252; }
        .overs, .run-rate, .req-rr { font-size: 1rem; }
      `}</style>
    </div>
  );
}
