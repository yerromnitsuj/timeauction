export interface Player {
  id: string;
  name: string;
  deviceId: string;
  totalTimeLimit: number; // in milliseconds (5, 10, 15, or 20 minutes)
  timeRemaining: number; // in milliseconds
  timeUsedThisRound: number; // in milliseconds
  points: number;
  isEliminated: boolean;
  isHoldingButton: boolean;
  buttonStartTime: number | null; // when they started holding this round
  hasReleasedThisRound: boolean; // prevents re-pressing in same round
  color: string;
}

export interface GameRound {
  roundNumber: number;
  startTime: number | null;
  endTime: number | null;
  winner: Player | null;
  playerStats: {
    playerId: string;
    timeHeld: number;
    eliminated: boolean;
  }[];
}

export interface GameState {
  gameId: string;
  hostId: string;
  players: Player[];
  currentRound: number;
  totalRounds: number;
  gamePhase: 'lobby' | 'setup' | 'waiting_for_all_holding' | 'round_active' | 'round_ended' | 'game_finished';
  roundHistory: GameRound[];
  timeLimit: 5 | 10 | 15 | 20; // minutes
  roundStartTime: number | null;
  lastPlayerHolding: Player | null;
  isHost: boolean;
}

export interface GameSettings {
  timeLimit: 5 | 10 | 15 | 20;
  maxPlayers: number;
}

export type GamePhase = 'lobby' | 'setup' | 'waiting_for_all_holding' | 'round_active' | 'round_ended' | 'game_finished';