"use client";

import { useState } from 'react';

interface LiveScoringPanelProps {
  matchId: string;
  innings: number;
  oversCompleted: number;
  ballsInCurrentOver: number;
}

export default function LiveScoringPanel({ matchId, innings, oversCompleted, ballsInCurrentOver }: LiveScoringPanelProps) {
  const [runs, setRuns] = useState<number>(0);
  const [extraType, setExtraType] = useState<string>('');
  const [extraRuns, setExtraRuns] = useState<number>(0);
  const [wicket, setWicket] = useState<boolean>(false);
  const [commentary, setCommentary] = useState<string>('');

  const submitBall = async () => {
    const over = oversCompleted + 1;
    const ball = ballsInCurrentOver + 1;
    const payload = {
      innings,
      over,
      ball,
      runs,
      extras: extraType ? { type: extraType, runs: extraRuns } : {},
      wicket: wicket ? { type: 'bowled' } : null,
      commentary,
    };
    try {
      const res = await fetch(`/api/match/${matchId}/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to record ball');
      // Reset fields
      setRuns(0);
      setExtraType('');
      setExtraRuns(0);
      setWicket(false);
      setCommentary('');
    } catch (e) {
      console.error(e);
      alert('Error recording ball');
    }
  };

  return (
    <div className="panel">
      <h2 className="section-title">Record Ball</h2>
      <div className="runs-grid">
        {[0, 1, 2, 3, 4, 5, 6].map((num) => (
          <button
            key={num}
            className={runs === num ? 'selected' : ''}
            onClick={() => setRuns(num)}
          >
            {num}
          </button>
        ))}
      </div>
      <div className="extras">
        <label>
          Extra Type:
          <select value={extraType} onChange={(e) => setExtraType(e.target.value)}>
            <option value="">None</option>
            <option value="wide">Wide</option>
            <option value="no_ball">No‑ball</option>
            <option value="bye">Bye</option>
            <option value="leg_bye">Leg Bye</option>
          </select>
        </label>
        {extraType && (
          <label>
            Extra Runs:
            <input
              type="number"
              min="0"
              value={extraRuns}
              onChange={(e) => setExtraRuns(Number(e.target.value))}
            />
          </label>
        )}
      </div>
      <div className="wicket">
        <label>
          <input
            type="checkbox"
            checked={wicket}
            onChange={(e) => setWicket(e.target.checked)}
          />
          Wicket
        </label>
      </div>
      <div className="commentary">
        <label>
          Commentary:
          <input
            type="text"
            value={commentary}
            onChange={(e) => setCommentary(e.target.value)}
            placeholder="Enter commentary (optional)"
          />
        </label>
      </div>
      <button className="submit" onClick={submitBall}>Submit Ball</button>
      <style jsx>{`
        .panel {
          background: rgba(30, 30, 30, 0.7);
          padding: 1.5rem;
          border-radius: 12px;
          backdrop-filter: blur(10px);
          color: #fff;
          margin-top: 1rem;
        }
        .section-title { margin-bottom: 0.5rem; font-size: 1.25rem; }
        .runs-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.5rem; margin-bottom: 0.5rem; }
        button { padding: 0.5rem; background: #444; border: none; border-radius: 6px; color: #fff; cursor: pointer; }
        button.selected { background: #1e90ff; }
        .extras, .wicket, .commentary { margin: 0.5rem 0; }
        .submit { margin-top: 0.5rem; padding: 0.5rem 1rem; background: #28a745; border: none; border-radius: 6px; color: #fff; cursor: pointer; }
      `}</style>
    </div>
  );
}
