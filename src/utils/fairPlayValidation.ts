import { Player } from '../types/timeGame';
import { PublicGameInfo } from './aiSimulation';

// Fair play validation - ensures AI doesn't access unfair information
export const validateFairPlay = (functionName: string, accessedData: any) => {
  const unfairProperties = [
    'isHoldingButton', 'buttonStartTime', 'hasReleasedThisRound', 
    'timeUsedThisRound', 'timeRemaining', 'points'
  ];
  
  if (typeof accessedData === 'object' && accessedData !== null) {
    // Check if accessing other players' private data
    if (Array.isArray(accessedData)) {
      // If it's an array of players, warn about potential unfair access
      console.warn(`⚠️ ${functionName}: AI is accessing player array - ensure only public data is used`);
    } else {
      // Check individual properties
      unfairProperties.forEach(prop => {
        if (prop in accessedData && functionName.includes('AI')) {
          console.warn(`⚠️ ${functionName}: AI is accessing potentially unfair property '${prop}'`);
        }
      });
    }
  }
};

// Safe AI information getter - only returns fair information
export const getSafeAIInfo = (currentPlayer: Player, publicInfo: PublicGameInfo) => {
  // Validate that we're not accidentally passing unfair data
  validateFairPlay('getSafeAIInfo', { currentPlayer, publicInfo });
  
  return {
    // Only the AI player's own data (fair)
    ownId: currentPlayer.id,
    ownName: currentPlayer.name,
    ownTimeRemaining: currentPlayer.timeRemaining,
    ownPoints: currentPlayer.points,
    ownTotalTimeLimit: currentPlayer.totalTimeLimit,
    
    // Only public information (fair)
    playersRemaining: publicInfo.playersRemaining,
    roundNumber: publicInfo.roundNumber,
    totalRounds: publicInfo.totalRounds,
    gamePhase: publicInfo.gamePhase,
    roundHistory: publicInfo.roundHistory
  };
};

// Development helper - logs what information AI is using
export const logAIDecision = (playerName: string, decision: string, reasoning: any) => {
  console.log(`🤖 ${playerName}: ${decision}`, reasoning);
};