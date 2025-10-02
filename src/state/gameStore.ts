import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameState, Player, AuctionItem, Bid } from '../types/game';

const PLAYER_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'
];

const AUCTION_ITEMS: AuctionItem[] = [
  {
    id: '1',
    title: 'Immunity Idol',
    description: 'Protection from the next elimination',
    type: 'immunity',
    icon: 'shield-checkmark',
    value: 10
  },
  {
    id: '2',
    title: 'Extra Time',
    description: 'Gain 10 minutes of game time',
    type: 'advantage',
    icon: 'time',
    value: 8
  },
  {
    id: '3',
    title: 'Secret Information',
    description: 'Learn about other players strategies',
    type: 'information',
    icon: 'eye',
    value: 6
  },
  {
    id: '4',
    title: 'Penalty Avoidance',
    description: 'Skip the next penalty challenge',
    type: 'penalty_avoid',
    icon: 'checkmark-circle',
    value: 7
  },
  {
    id: '5',
    title: 'Double Vote',
    description: 'Your vote counts twice in the next round',
    type: 'advantage',
    icon: 'duplicate',
    value: 9
  },
  {
    id: '6',
    title: 'Time Steal',
    description: 'Take 5 minutes from another player',
    type: 'advantage',
    icon: 'swap-horizontal',
    value: 8
  }
];

interface GameStore extends GameState {
  // Actions
  addPlayer: (name: string) => void;
  removePlayer: (playerId: string) => void;
  updatePlayerTime: (playerId: string, timeChange: number) => void;
  startAuction: (item?: AuctionItem) => void;
  placeBid: (playerId: string, timeAmount: number) => void;
  endAuction: () => void;
  resetGame: () => void;
  setGamePhase: (phase: GameState['gamePhase']) => void;
  getRandomAuctionItem: () => AuctionItem;
}

const initialState: GameState = {
  players: [],
  currentAuction: null,
  auctionTimeLeft: 60,
  isAuctionActive: false,
  bids: [],
  highestBid: null,
  auctionHistory: [],
  gamePhase: 'setup'
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      addPlayer: (name: string) => {
        const players = get().players;
        const newPlayer: Player = {
          id: Date.now().toString(),
          name,
          remainingTime: 3600, // 60 minutes in seconds
          color: PLAYER_COLORS[players.length % PLAYER_COLORS.length],
          isActive: true,
          totalTimeLost: 0
        };
        
        set(state => ({
          players: [...state.players, newPlayer]
        }));
      },

      removePlayer: (playerId: string) => {
        set(state => ({
          players: state.players.filter(p => p.id !== playerId)
        }));
      },

      updatePlayerTime: (playerId: string, timeChange: number) => {
        set(state => ({
          players: state.players.map(player => 
            player.id === playerId 
              ? { 
                  ...player, 
                  remainingTime: Math.max(0, player.remainingTime + timeChange),
                  totalTimeLost: timeChange < 0 ? player.totalTimeLost + Math.abs(timeChange) : player.totalTimeLost
                }
              : player
          )
        }));
      },

      getRandomAuctionItem: () => {
        const randomIndex = Math.floor(Math.random() * AUCTION_ITEMS.length);
        return AUCTION_ITEMS[randomIndex];
      },

      startAuction: (item?: AuctionItem) => {
        const auctionItem = item || get().getRandomAuctionItem();
        set({
          currentAuction: auctionItem,
          auctionTimeLeft: 60,
          isAuctionActive: true,
          bids: [],
          highestBid: null,
          gamePhase: 'auction'
        });
      },

      placeBid: (playerId: string, timeAmount: number) => {
        const state = get();
        const player = state.players.find(p => p.id === playerId);
        
        if (!player || !state.isAuctionActive || player.remainingTime < timeAmount) {
          return;
        }

        const newBid: Bid = {
          playerId,
          playerName: player.name,
          timeAmount,
          timestamp: Date.now()
        };

        set(currentState => ({
          bids: [...currentState.bids, newBid],
          highestBid: !currentState.highestBid || timeAmount > currentState.highestBid.timeAmount 
            ? newBid 
            : currentState.highestBid
        }));
      },

      endAuction: () => {
        const state = get();
        if (!state.currentAuction || !state.highestBid) {
          set({ isAuctionActive: false, gamePhase: 'setup' });
          return;
        }

        const winner = state.players.find(p => p.id === state.highestBid!.playerId);
        if (!winner) return;

        // Deduct time from winner
        get().updatePlayerTime(winner.id, -state.highestBid.timeAmount);

        // Add to auction history
        const historyEntry = {
          item: state.currentAuction,
          winner,
          winningBid: state.highestBid.timeAmount,
          timestamp: Date.now()
        };

        set(currentState => ({
          auctionHistory: [...currentState.auctionHistory, historyEntry],
          isAuctionActive: false,
          currentAuction: null,
          bids: [],
          highestBid: null,
          gamePhase: 'results'
        }));
      },

      setGamePhase: (phase: GameState['gamePhase']) => {
        set({ gamePhase: phase });
      },

      resetGame: () => {
        set(initialState);
      }
    }),
    {
      name: 'time-auction-game',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);