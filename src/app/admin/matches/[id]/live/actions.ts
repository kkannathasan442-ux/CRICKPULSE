// src/app/admin/matches/[id]/live/actions.ts

/**
 * Record a ball event for a live match.
 * This utility is used by the LiveScoringPanel component.
 * It sends a POST request to the match event API.
 */
export async function recordBall(matchId: string, payload: any): Promise<void> {
  try {
    const res = await fetch(`/api/match/${matchId}/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Failed to record ball: ${res.status} ${errorText}`);
    }
  } catch (error) {
    console.error("recordBall error:", error);
    // Re‑throw so callers can handle it if needed
    throw error;
  }
}
