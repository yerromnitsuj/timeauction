import { useEffect } from 'react';
import { useTimeGameStore } from '../state/timeGameStore';

// Mock multiplayer system for demonstration
// In a real implementation, this would use WebSockets or similar real-time communication

export const useMockMultiplayer = () => {
  const { 
    gameId, 
    players, 
    gamePhase,
    currentPlayerId,
    isHost,
    setPlayerReady,
    startRound,
    endRound
  } = useTimeGameStore();

  useEffect(() => {
    if (!gameId || !isHost) return;

    // Mock AI players for demo purposes
    const addMockPlayers = () => {
      const mockNames = ['Alice', 'Bob', 'Charlie', 'Diana'];
      const currentPlayerCount = players.length;
      
      if (currentPlayerCount < 4) {
        // Add mock players after a delay
        setTimeout(() => {
          // This would typically be handled by real players joining
          console.log('Mock multiplayer: Adding demo players...');
        }, 2000);
      }
    };

    // Simulate other players getting ready
    const simulateReadiness = () => {
      if (gamePhase === 'waiting_for_ready') {
        // Simulate other players becoming ready after 2-5 seconds
        const otherPlayers = players.filter(p => p.id !== currentPlayerId && !p.isReady);
        
        otherPlayers.forEach((player, index) => {
          setTimeout(() => {
            setPlayerReady(player.id, true);
          }, (index + 1) * 1000 + Math.random() * 2000);
        });
      }
    };

    if (gamePhase === 'lobby') {
      addMockPlayers();
    } else if (gamePhase === 'waiting_for_ready') {
      simulateReadiness();
    }

  }, [gameId, gamePhase, players, currentPlayerId, isHost, setPlayerReady]);

  return null;
};

// Component to enable mock multiplayer
const MockMultiplayer = () => {
  useMockMultiplayer();
  return null;
};

export default MockMultiplayer;