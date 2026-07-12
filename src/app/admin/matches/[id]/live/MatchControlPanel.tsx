"use client";

import { useState } from 'react';

interface MatchControlPanelProps {
  matchId: string;
  status: string; // NOT_STARTED | LIVE | COMPLETED
}

export default function MatchControlPanel({ matchId, status }: MatchControlPanelProps) {
  const [loading, setLoading] = useState(false);

  const startMatch = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/match/${matchId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) throw new Error('Failed to start match');
    } catch (e) {
      console.error(e);
      alert('Error starting match');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="control-panel">
      {status === 'live' ? (
        <span className="status live">Live</span>
      ) : status === 'completed' ? (
        <span className="status completed">Completed</span>
      ) : (
        <button onClick={startMatch} disabled={loading} className="start-btn">
          {loading ? 'Starting…' : 'Start Match'}
        </button>
      )}
      <style jsx>{`
        .control-panel { margin-bottom: 1rem; display: flex; align-items: center; gap: 1rem; }
        .status { font-weight: 600; }
        .live { color: #28a745; }
        .completed { color: #ff5252; }
        .start-btn { padding: 0.5rem 1rem; background: #1e90ff; border: none; border-radius: 6px; color: #fff; cursor: pointer; }
      `}</style>
    </div>
  );
}
