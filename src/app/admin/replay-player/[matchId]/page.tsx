"use client";
import { useParams } from "next/navigation";

export default function ReplayPlayerPage() {
  const { matchId } = useParams() as { matchId: string };
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Replay Player</h1>
      <p>Match ID: {matchId}</p>
    </div>
  );
}
