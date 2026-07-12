import { create } from 'zustand';
import { Database } from '@/types/database.types';

type Ball = Database['public']['Tables']['ball_by_ball']['Row'];
type Match = Database['public']['Tables']['matches']['Row'];
type Innings = Database['public']['Tables']['innings']['Row'];
type Player = Database['public']['Tables']['players']['Row'];

interface ScoringState {
  match: Match | null;
  innings: Innings | null;
  balls: Ball[];
  striker: Player | null;
  nonStriker: Player | null;
  bowler: Player | null;
  totalRuns: number;
  totalWickets: number;
  totalOvers: number;
  
  // Actions
  setMatchData: (match: Match, innings: Innings, balls: Ball[]) => void;
  setPlayers: (striker: Player, nonStriker: Player, bowler: Player) => void;
  addBall: (ball: Omit<Ball, 'id' | 'created_at'>) => void;
  undoLastBall: () => void;
  swapBatsmen: () => void;
}

export const useScoringStore = create<ScoringState>((set, get) => ({
  match: null,
  innings: null,
  balls: [],
  striker: null,
  nonStriker: null,
  bowler: null,
  totalRuns: 0,
  totalWickets: 0,
  totalOvers: 0,

  setMatchData: (match, innings, balls) => set({ 
    match, 
    innings, 
    balls,
    totalRuns: innings.total_runs || 0,
    totalWickets: innings.total_wickets || 0,
    totalOvers: innings.total_overs || 0,
  }),

  setPlayers: (striker, nonStriker, bowler) => set({ striker, nonStriker, bowler }),

  addBall: (ballData) => set((state) => {
    // This is a simplified local state update. 
    // In reality, we sync to Supabase and listen to Realtime changes,
    // but optimistic UI updates happen here.
    
    let newRuns = state.totalRuns + (ballData.runs_scored || 0) + (ballData.extras_awarded || 0);
    let newWickets = state.totalWickets + (ballData.is_wicket ? 1 : 0);
    
    // Calculate overs
    let validBalls = state.balls.filter(b => !b.is_extra).length + (ballData.is_extra ? 0 : 1);
    let completedOvers = Math.floor(validBalls / 6);
    let currentBalls = validBalls % 6;
    let newOvers = parseFloat(`${completedOvers}.${currentBalls}`);

    // Create a mock ball for optimistic UI
    const newBall = {
      ...ballData,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    } as Ball;

    return {
      balls: [...state.balls, newBall],
      totalRuns: newRuns,
      totalWickets: newWickets,
      totalOvers: newOvers,
    };
  }),

  undoLastBall: () => set((state) => {
    if (state.balls.length === 0) return state;
    
    const lastBall = state.balls[state.balls.length - 1];
    const newBalls = state.balls.slice(0, -1);
    
    let newRuns = state.totalRuns - ((lastBall.runs_scored || 0) + (lastBall.extras_awarded || 0));
    let newWickets = state.totalWickets - (lastBall.is_wicket ? 1 : 0);
    
    let validBalls = newBalls.filter(b => !b.is_extra).length;
    let completedOvers = Math.floor(validBalls / 6);
    let currentBalls = validBalls % 6;
    let newOvers = parseFloat(`${completedOvers}.${currentBalls}`);

    return {
      balls: newBalls,
      totalRuns: newRuns,
      totalWickets: newWickets,
      totalOvers: newOvers
    };
  }),

  swapBatsmen: () => set((state) => ({
    striker: state.nonStriker,
    nonStriker: state.striker
  }))
}));
