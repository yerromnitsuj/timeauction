import { create } from 'zustand';
import { GameState, Player, GameRound, GameSettings } from '../types/timeGame';
import { feedbackService } from '../services/feedbackService';

const PLAYER_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'
];

// Generate a simple room code
const generateRoomCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// Generate device ID
const generateDeviceId = () => {
  return Date.now().toString() + Math.random().toString(36).substring(2);
};

// Calculate max rounds based on time limit
const getMaxRoundsForTimeLimit = (timeLimit: 5 | 10 | 15 | 20): number => {
  switch (timeLimit) {
    case 5: return 9;
    case 10: return 17;
    case 15: return 25;
    case 20: return 28;
    default: return 20;
  }
};

interface TimeGameStore extends GameState {
  // Player management
  joinGame: (gameId: string, playerName: string) => void;
  createGame: (playerName: string, settings: GameSettings) => string;
  leaveGame: () => void;
  removePlayer: (playerId: string) => void;
  setPlayerReady: (playerId: string, ready: boolean) => void;
  addCPUPlayer: (specificName?: string) => boolean;
  
  // Game flow
  startGame: () => void;
  startNewRound: () => void;
  pressButton: (playerId: string) => void;
  releaseButton: (playerId: string) => void;
  endRound: () => void;
  nextRound: () => void;
  endGame: () => void;
  
  // Settings
  updateGameSettings: (settings: Partial<GameSettings>) => void;
  
  // Utility
  resetGame: () => void;
  getPlayerById: (playerId: string) => Player | undefined;
  getActivePlayers: () => Player[];
  getCurrentPlayer: () => Player | undefined;
  
  // Local state
  currentPlayerId: string;
  deviceId: string;
  setCurrentPlayer: (playerId: string) => void;
}

const initialState: Omit<GameState, 'isHost'> = {
  gameId: '',
  hostId: '',
  players: [],
  currentRound: 0,
  totalRounds: getMaxRoundsForTimeLimit(10), // Default for 10 minutes
  gamePhase: 'lobby',
  roundHistory: [],
  timeLimit: 10,
  roundStartTime: null,
  lastPlayerHolding: null,
};

export const useTimeGameStore = create<TimeGameStore>()((set, get) => ({
      ...initialState,
      isHost: false,
      currentPlayerId: '',
      deviceId: generateDeviceId(),

      joinGame: (gameId: string, playerName: string) => {
        const deviceId = get().deviceId;
        const existingPlayer = get().players.find(p => p.deviceId === deviceId);
        
        if (existingPlayer) {
          // Rejoin existing game
          set({ 
            gameId, 
            currentPlayerId: existingPlayer.id,
            isHost: existingPlayer.id === get().hostId 
          });
          return;
        }

        const newPlayer: Player = {
          id: Date.now().toString(),
          name: playerName,
          deviceId,
          totalTimeLimit: get().timeLimit * 60 * 1000, // Convert minutes to milliseconds
          timeRemaining: get().timeLimit * 60 * 1000,
          timeUsedThisRound: 0,
          points: 0,
          isEliminated: false,
          isHoldingButton: false,
          buttonStartTime: null,
          hasReleasedThisRound: false,
          color: PLAYER_COLORS[get().players.length % PLAYER_COLORS.length],
        };

        set(state => ({
          gameId,
          currentPlayerId: newPlayer.id,
          players: [...state.players, newPlayer],
          isHost: state.players.length === 0,
          hostId: state.players.length === 0 ? newPlayer.id : state.hostId,
        }));
      },

      createGame: (playerName: string, settings: GameSettings) => {
        const gameId = generateRoomCode();
        const deviceId = get().deviceId;
        
        const hostPlayer: Player = {
          id: Date.now().toString(),
          name: playerName,
          deviceId,
          totalTimeLimit: settings.timeLimit * 60 * 1000,
          timeRemaining: settings.timeLimit * 60 * 1000,
          timeUsedThisRound: 0,
          points: 0,
          isEliminated: false,
          isHoldingButton: false,
          buttonStartTime: null,
          hasReleasedThisRound: false,
          color: PLAYER_COLORS[0],
        };

        set({
          gameId,
          hostId: hostPlayer.id,
          currentPlayerId: hostPlayer.id,
          players: [hostPlayer],
          timeLimit: settings.timeLimit,
          totalRounds: getMaxRoundsForTimeLimit(settings.timeLimit),
          isHost: true,
          gamePhase: 'lobby',
        });

        return gameId;
      },

      leaveGame: () => {
        const state = get();
        const currentPlayerId = state.currentPlayerId;
        const currentPlayer = state.players.find(p => p.id === currentPlayerId);
        
        if (!currentPlayer) return;

        // If player is currently holding button, release it first
        if (currentPlayer.isHoldingButton) {
          get().releaseButton(currentPlayerId);
        }

        // Remove player from game
        const remainingPlayers = state.players.filter(p => p.id !== currentPlayerId);
        
        // If this was the host, transfer host to next player
        let newHostId = state.hostId;
        if (state.hostId === currentPlayerId && remainingPlayers.length > 0) {
          newHostId = remainingPlayers[0].id;
        }

        // If only one player remains, end the game
        if (remainingPlayers.length <= 1) {
          set({
            ...initialState,
            isHost: false,
            deviceId: state.deviceId,
            currentPlayerId: '',
          });
          return;
        }

        // Update game state with remaining players
        set({
          ...initialState,
          isHost: false,
          players: remainingPlayers,
          hostId: newHostId,
          deviceId: state.deviceId,
          currentPlayerId: '',
        });
      },

      removePlayer: (playerId: string) => {
        console.log(`🗑️ Removing player: ${playerId}`);
        set(state => ({
          players: state.players.filter(p => p.id !== playerId)
        }));
      },

      setPlayerReady: () => {
        // This function is now unused - keeping for compatibility
      },

      startGame: () => {
        set({ 
          gamePhase: 'waiting_for_all_holding',
          currentRound: 1,
        });
        get().startNewRound();
      },

      startNewRound: () => {
        set(state => ({
          gamePhase: 'waiting_for_all_holding',
          roundStartTime: null,
          players: state.players.map(player => ({
            ...player,
            timeUsedThisRound: 0,
            isHoldingButton: false,
            buttonStartTime: null,
            hasReleasedThisRound: false,
          }))
        }));
      },

      pressButton: (playerId: string) => {
        const now = Date.now();
        const state = get();
        const player = state.players.find(p => p.id === playerId);
        
        // During waiting phase, allow re-pressing. During active round, prevent if already released
        if (!player || player.timeRemaining <= 0 || player.isHoldingButton) {
          return;
        }
        
        if (state.gamePhase === 'round_active' && player.hasReleasedThisRound) {
          return; // Can't re-press during active round if already released
        }

        set(currentState => ({
          players: currentState.players.map(p => 
            p.id === playerId 
              ? { 
                  ...p, 
                  isHoldingButton: true,
                  buttonStartTime: now
                } 
              : p
          )
        }));

        // Check if all players with time are now holding
        const updatedState = get();
        const playersWithTime = updatedState.players.filter(p => p.timeRemaining > 0);
        const allHolding = playersWithTime.every(p => p.isHoldingButton);
        
        console.log(`🎮 ${player.name} pressed button. ${playersWithTime.filter(p => p.isHoldingButton).length}/${playersWithTime.length} players holding`);
        
        if (allHolding && playersWithTime.length >= 2 && updatedState.gamePhase === 'waiting_for_all_holding') {
          console.log(`🎮 ✅ All ${playersWithTime.length} players holding! Starting round timer at ${now}`);
          // Start the round timer
          set({
            gamePhase: 'round_active',
            roundStartTime: now
          });
          
          console.log(`🎮 🚀 Game phase changed to 'round_active'`);
          
          // Trigger game start feedback
          feedbackService.playGameStartFeedback().catch(error => {
            console.warn('⚠️ Game start feedback failed:', error);
          });
        }
      },

      releaseButton: (playerId: string) => {
        const now = Date.now();
        const state = get();
        const player = state.players.find(p => p.id === playerId);
        
        console.log(`🎮 releaseButton called for ${player?.name || playerId}, gamePhase: ${state.gamePhase}, isHolding: ${player?.isHoldingButton}`);
        
        if (!player || !player.isHoldingButton) {
          console.log(`🎮 ⚠️ Cannot release - player not found or not holding`);
          return;
        }

        if (state.gamePhase === 'waiting_for_all_holding') {
          // During waiting phase: just release, allow re-pressing
          console.log(`🎮 ${player.name} released during waiting phase`);
          
          set(currentState => ({
            players: currentState.players.map(p => 
              p.id === playerId 
                ? { 
                    ...p, 
                    isHoldingButton: false,
                    buttonStartTime: null
                } 
                : p
            )
          }));
          
        } else if (state.gamePhase === 'round_active' && state.roundStartTime) {
          // During active round: deduct time and mark as released
          const roundTime = now - state.roundStartTime;
          const newTimeRemaining = Math.max(0, player.timeRemaining - roundTime);

          console.log(`🎮 ${player.name} released at round time ${Math.round(roundTime/1000)}s, deducting from their total`);

          set(currentState => ({
            players: currentState.players.map(p => 
              p.id === playerId 
                ? { 
                    ...p, 
                    isHoldingButton: false,
                    timeRemaining: newTimeRemaining,
                    timeUsedThisRound: roundTime,
                    hasReleasedThisRound: true,
                    buttonStartTime: null
                  } 
                : p
            ),
            lastPlayerHolding: player
          }));

          // Check if this was the last player holding
          const updatedState = get();
          const stillHolding = updatedState.players.filter(p => 
            p.isHoldingButton && p.timeRemaining > 0
          );
          
          console.log(`🎮 Player ${player.name} released. Still holding: ${stillHolding.map(p => p.name).join(', ')} (${stillHolding.length} players)`);
          
          if (stillHolding.length === 0) {
            console.log(`🎮 🏁 Round ending - ${player.name} was last to release!`);
            get().endRound();
          } else {
            console.log(`🎮 ⏳ Waiting for ${stillHolding.length} more player(s) to release`);
          }
        }
      },

      endRound: () => {
        const state = get();
        const lastPlayer = state.lastPlayerHolding;
        
        // Award point to last player holding ONLY if they still have time remaining
        let roundWinner = null;
        if (lastPlayer) {
          const updatedLastPlayer = get().players.find(p => p.id === lastPlayer.id);
          if (updatedLastPlayer && updatedLastPlayer.timeRemaining > 0) {
            console.log(`🎮 ${lastPlayer.name} wins the round (has time remaining)`);
            set(currentState => ({
              players: currentState.players.map(p => 
                p.id === lastPlayer.id 
                  ? { ...p, points: p.points + 1 }
                  : p
              )
            }));
            roundWinner = updatedLastPlayer;
          } else {
            console.log(`🎮 ${lastPlayer.name} was last but ran out of time - no point awarded`);
          }
        }

        // Create round record
        const roundRecord: GameRound = {
          roundNumber: state.currentRound,
          startTime: state.roundStartTime,
          endTime: Date.now(),
          winner: roundWinner,
          playerStats: state.players.map(p => ({
            playerId: p.id,
            timeHeld: p.timeUsedThisRound,
            eliminated: p.timeRemaining <= 0
          }))
        };

        set(currentState => ({
          roundHistory: [...currentState.roundHistory, roundRecord],
          gamePhase: 'round_ended',
          lastPlayerHolding: null,
        }));

        // Trigger round end feedback (vibration + bell sound)
        feedbackService.playRoundEndFeedback().catch(error => {
          console.warn('⚠️ Round end feedback failed:', error);
        });

        // Check if game should end - either all but one player out of time OR max rounds reached
        const currentState = get();
        const playersWithTime = currentState.players.filter(p => p.timeRemaining > 0);
        
        if (playersWithTime.length <= 1) {
          console.log('🎮 Game ending - only one player with time remaining');
          get().endGame();
        } else if (currentState.currentRound >= currentState.totalRounds) {
          console.log(`🎮 Game ending - reached maximum rounds (${currentState.totalRounds})`);
          get().endGame();
        }
      },

      nextRound: () => {
        const currentState = get();
        const newRoundNumber = currentState.currentRound + 1;
        
        // Check if we've reached the round limit
        if (newRoundNumber > currentState.totalRounds) {
          console.log(`🎮 Game ending - reached maximum rounds (${currentState.totalRounds})`);
          get().endGame();
          return;
        }
        
        set(() => ({
          currentRound: newRoundNumber,
        }));
        get().startNewRound();
      },

      endGame: () => {
        set({ gamePhase: 'game_finished' });
      },

      updateGameSettings: (settings: Partial<GameSettings>) => {
        set(state => {
          const newTimeLimit = settings.timeLimit || state.timeLimit;
          return {
            ...settings,
            timeLimit: newTimeLimit,
            totalRounds: getMaxRoundsForTimeLimit(newTimeLimit),
            players: state.players.map(player => ({
              ...player,
              totalTimeLimit: newTimeLimit * 60 * 1000,
              timeRemaining: newTimeLimit * 60 * 1000,
            }))
          };
        });
      },

      resetGame: () => {
        console.log("🔄 Resetting game state");
        set(state => ({
          ...initialState,
          isHost: false,
          deviceId: state.deviceId,
          currentPlayerId: '',
        }));
        console.log("🔄 Game state reset complete");
      },

      getPlayerById: (playerId: string) => {
        return get().players.find(p => p.id === playerId);
      },

      getActivePlayers: () => {
        return get().players.filter(p => !p.isEliminated);
      },

      getCurrentPlayer: () => {
        const currentPlayerId = get().currentPlayerId;
        return get().players.find(p => p.id === currentPlayerId);
      },

      setCurrentPlayer: (playerId: string) => {
        set({ currentPlayerId: playerId });
      },

      addCPUPlayer: (specificName?: string) => {
        console.log(`🤖 addCPUPlayer called with name: ${specificName}`);
        const cpuNames = [
          'Alex', 'Jordan', 'Casey', 'Riley', 'Morgan', 
          'Taylor', 'Cameron', 'Avery', 'Quinn', 'Sage'
        ];
        const currentPlayers = get().players;
        const timeLimit = get().timeLimit;
        
        console.log(`🤖 Current players: ${currentPlayers.length}/8`);
        console.log(`🤖 Used names: ${currentPlayers.map(p => p.name).join(', ')}`);
        
        // Check max players limit
        if (currentPlayers.length >= 8) {
          console.log(`🤖 Cannot add CPU - max players reached`);
          return false;
        }
        
        // Use specific name if provided, otherwise find next available CPU name
        const usedNames = currentPlayers.map(p => p.name);
        
        // Check if specific name is already taken
        if (specificName && usedNames.includes(specificName)) {
          console.log(`🤖 Cannot add CPU - name "${specificName}" already taken`);
          return false;
        }
        
        const availableName = specificName && !usedNames.includes(specificName) 
          ? specificName 
          : cpuNames.find(name => !usedNames.includes(name)) || `CPU${currentPlayers.length}`;
        
        console.log(`🤖 Selected name: ${availableName}`);
        
        // Final check if no names available
        if (!availableName) {
          console.log(`🤖 Cannot add CPU - no available names`);
          return false;
        }
        
        try {
          const cpuPlayer: Player = {
            id: `cpu-${Date.now()}`,
            name: availableName,
            deviceId: `cpu-device-${Date.now()}`,
            totalTimeLimit: timeLimit * 60 * 1000,
            timeRemaining: timeLimit * 60 * 1000,
            timeUsedThisRound: 0,
            points: 0,
            isEliminated: false,
            isHoldingButton: false,
            buttonStartTime: null,
            hasReleasedThisRound: false,
            color: PLAYER_COLORS[currentPlayers.length % PLAYER_COLORS.length],
          };

          console.log(`🤖 Creating CPU player:`, cpuPlayer);
          
          set(state => {
            const newPlayers = [...state.players, cpuPlayer];
            console.log(`🤖 Updated players list:`, newPlayers.map(p => p.name));
            return {
              players: newPlayers
            };
          });
          
          console.log(`🤖 Successfully added CPU player: ${availableName}`);
          return true;
        } catch (error) {
          console.error('🤖 Error adding CPU player:', error);
          return false;
        }
      },
    }));