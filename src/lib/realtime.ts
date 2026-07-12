// src/lib/realtime.ts
// Realtime connection helper with auto‑reconnect, heartbeat, and idempotent handling
// ---------------------------------------------------------------
import { createClient } from '@/lib/supabase/client';

export interface RealtimeOptions {
  matchId: string;
  onBall: (payload: any) => void;
}

export class RealtimeHandler {
  private channel: any;
  private supabase = createClient();
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private readonly maxBackoff = 30000; // 30s
  private readonly baseBackoff = 1000; // 1s
  private seenBallIds = new Set<string>(); // deduplication

  constructor(private opts: RealtimeOptions) {}

  public start() {
    this.subscribe();
    this.startHeartbeat();
  }

  private subscribe() {
    const { matchId, onBall } = this.opts;
    this.channel = this.supabase
      .channel(`match-${matchId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ball_by_ball', filter: `match_id=eq.${matchId}` },
        (payload: any) => {
          // Idempotent handling – ignore if we've already processed this ball id
          const ballId = payload?.new?.id;
          if (ballId && this.seenBallIds.has(ballId)) return;
          if (ballId) this.seenBallIds.add(ballId);
          onBall(payload);
        }
      )
      .subscribe((status: string, err: any) => {
        if (status === 'SUBSCRIPTION_ERROR' || status === 'CLOSED') {
          this.handleDisconnect();
        }
      });
  }

  private async handleDisconnect() {
    this.cleanup();
    this.reconnectAttempts++;
    const delay = Math.min(this.baseBackoff * 2 ** this.reconnectAttempts, this.maxBackoff);
    setTimeout(() => this.start(), delay);
  }

  private startHeartbeat() {
    // Send lightweight ping every 15 seconds to keep the websocket alive
    this.heartbeatInterval = setInterval(() => {
      this.supabase.channel('heartbeat').send({ type: 'broadcast', event: 'ping', payload: { ts: Date.now() } });
    }, 15000);
  }

  public stop() {
    this.cleanup();
    this.seenBallIds.clear();
    this.reconnectAttempts = 0;
  }

  private cleanup() {
    if (this.channel) {
      this.supabase.removeChannel(this.channel);
      this.channel = null;
    }
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }
}
