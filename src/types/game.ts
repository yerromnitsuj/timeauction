export interface Player {
  id: string;
  name: string;
  remainingTime: number; // in seconds
  color: string;
  isActive: boolean;
  totalTimeLost: number;
}

export interface AuctionItem {
  id: string;
  title: string;
  description: string;
  type: 'advantage' | 'immunity' | 'penalty_avoid' | 'information';
  icon: string;
  value: number;
}

export interface Bid {
  playerId: string;
  playerName: string;
  timeAmount: number;
  timestamp: number;
}

export interface GameState {
  players: Player[];
  currentAuction: AuctionItem | null;
  auctionTimeLeft: number;
  isAuctionActive: boolean;
  bids: Bid[];
  highestBid: Bid | null;
  auctionHistory: {
    item: AuctionItem;
    winner: Player;
    winningBid: number;
    timestamp: number;
  }[];
  gamePhase: 'setup' | 'auction' | 'results' | 'finished';
}

export type AuctionItemType = 'advantage' | 'immunity' | 'penalty_avoid' | 'information';