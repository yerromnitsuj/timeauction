import { Player, GameRound } from '../types/timeGame';

export interface AIPlayerBehavior {
  riskTolerance: number; // 0-1, how aggressive they are
  patience: number; // 0-1, how long they wait before acting
  adaptability: number; // 0-1, how much they adapt to game state
  personality: 'aggressive' | 'conservative' | 'adaptive' | 'unpredictable';
}

// AI personalities for CPU players
export const AI_PERSONALITIES: Record<string, AIPlayerBehavior> = {
  Alex: {
    riskTolerance: 0.7,
    patience: 0.6,
    adaptability: 0.8,
    personality: 'aggressive'
  },
  Jordan: {
    riskTolerance: 0.3,
    patience: 0.8,
    adaptability: 0.5,
    personality: 'conservative'
  },
  Casey: {
    riskTolerance: 0.5,
    patience: 0.4,
    adaptability: 0.9,
    personality: 'adaptive'
  },
  Riley: {
    riskTolerance: 0.8,
    patience: 0.3,
    adaptability: 0.6,
    personality: 'aggressive'
  },
  Morgan: {
    riskTolerance: 0.4,
    patience: 0.7,
    adaptability: 0.7,
    personality: 'conservative'
  },
  Taylor: {
    riskTolerance: 0.6,
    patience: 0.5,
    adaptability: 0.8,
    personality: 'adaptive'
  },
  Cameron: {
    riskTolerance: 0.9,
    patience: 0.2,
    adaptability: 0.4,
    personality: 'unpredictable'
  },
  Avery: {
    riskTolerance: 0.2,
    patience: 0.9,
    adaptability: 0.6,
    personality: 'conservative'
  },
  Quinn: {
    riskTolerance: 0.7,
    patience: 0.4,
    adaptability: 0.9,
    personality: 'adaptive'
  },
  Sage: {
    riskTolerance: 0.5,
    patience: 0.6,
    adaptability: 0.5,
    personality: 'unpredictable'
  }
};

// Calculate how long an AI player should hold the button
export const calculateAIHoldTime = (
  player: Player,
  roundNumber: number,
  totalPlayers: number,
  playersWithTimeRemaining: number
): number => {
  const behavior = AI_PERSONALITIES[player.name];
  if (!behavior) return Math.random() * 3000 + 2000; // Default 2-5 seconds

  let baseHoldTime = 0;
  const timeRemainingRatio = player.timeRemaining / player.totalTimeLimit;
  const gameProgressRatio = roundNumber / Math.max(totalPlayers * 2, 10);
  const competitionLevel = playersWithTimeRemaining; // More players = more competition

  switch (behavior.personality) {
    case 'aggressive':
      // Alex, Riley: Takes bigger risks, holds longer especially early game
      baseHoldTime = 3000 + (behavior.riskTolerance * 8000); // 3-11 seconds base
      if (roundNumber <= 3) baseHoldTime *= 1.5; // Extra aggressive early
      if (timeRemainingRatio < 0.2) baseHoldTime *= 0.5; // Conservative when low
      if (competitionLevel >= 5) baseHoldTime *= 1.2; // More aggressive with more players
      if (player.points === 0 && roundNumber > 3) baseHoldTime *= 1.4; // Desperate if no points
      break;

    case 'conservative':
      // Jordan, Morgan, Avery: Plays it safe, shorter holds but consistent
      baseHoldTime = 1500 + (behavior.riskTolerance * 3000); // 1.5-4.5 seconds base
      if (timeRemainingRatio > 0.7) baseHoldTime *= 1.2; // Slightly more when safe
      if (playersWithTimeRemaining <= 2) baseHoldTime *= 1.5; // More aggressive in endgame
      if (competitionLevel <= 3) baseHoldTime *= 1.3; // More confident with fewer players
      if (player.points > 0) baseHoldTime *= 0.9; // Slightly more conservative if ahead
      break;

    case 'adaptive':
      // Casey, Taylor, Quinn: Adapts to game state
      baseHoldTime = 2000 + (behavior.riskTolerance * 5000); // 2-7 seconds base
      
      // Adapt to game progress
      if (gameProgressRatio < 0.3) {
        baseHoldTime *= 0.8; // Shorter early
      } else if (gameProgressRatio > 0.7) {
        baseHoldTime *= 1.4; // Longer late game
      }
      
      // Adapt to competition level
      if (competitionLevel >= 6) {
        baseHoldTime *= 1.1; // Slightly longer with many players
      } else if (competitionLevel <= 3) {
        baseHoldTime *= 1.3; // Much longer with few players
      }
      
      // Adapt to score position
      if (player.points === 0 && roundNumber > 2) {
        baseHoldTime *= 1.3; // More desperate if behind
      } else if (player.points >= 2) {
        baseHoldTime *= 0.9; // More conservative if ahead
      }
      
      // Adapt to time remaining
      if (timeRemainingRatio < 0.3) {
        baseHoldTime *= 0.7; // More conservative when low on time
      } else if (timeRemainingRatio > 0.8) {
        baseHoldTime *= 1.2; // More aggressive when time is abundant
      }
      break;

    case 'unpredictable':
    default:
      // Cameron, Sage: Random behavior with wide variance
      baseHoldTime = 1000 + (Math.random() * 8000); // 1-9 seconds
      
      // Even unpredictable players have some logic
      if (Math.random() < 0.3) { // 30% chance to be strategic
        if (timeRemainingRatio < 0.2) baseHoldTime *= 0.5; // Sometimes conservative when low
        if (competitionLevel <= 2) baseHoldTime *= 1.5; // Sometimes aggressive in endgame
      }
      break;
  }

  // Add some randomness to all behaviors
  const randomFactor = 0.7 + (Math.random() * 0.6); // ±30% variance
  baseHoldTime *= randomFactor;

  // Ensure minimum and maximum bounds
  baseHoldTime = Math.max(1000, Math.min(baseHoldTime, 15000)); // 1-15 seconds max

  // Don't hold longer than remaining time
  baseHoldTime = Math.min(baseHoldTime, player.timeRemaining - 100); // Leave 100ms buffer

  return Math.max(500, baseHoldTime); // Minimum 500ms
};

// Calculate delay before AI player gets ready
export const calculateReadyDelay = (player: Player): number => {
  const behavior = AI_PERSONALITIES[player.name];
  if (!behavior) return 1000 + Math.random() * 2000; // 1-3 seconds default

  const baseDelay = behavior.patience * 3000; // 0-3 seconds based on patience
  const randomDelay = Math.random() * 2000; // 0-2 seconds random
  
  return baseDelay + randomDelay;
};

// Determine if AI should start holding immediately or wait
export const shouldAIWaitBeforeHolding = (player: Player, roundNumber: number): number => {
  const behavior = AI_PERSONALITIES[player.name];
  if (!behavior) return Math.random() * 1000; // 0-1 second default

  let waitTime = 0;
  
  switch (behavior.personality) {
    case 'aggressive':
      // Alex, Riley often start immediately or very quickly
      waitTime = Math.random() < 0.7 ? 0 : Math.random() * 500;
      break;
      
    case 'conservative':
      // Jordan, Morgan, Avery usually wait to see what others do
      waitTime = 500 + Math.random() * 2000; // 0.5-2.5 seconds
      break;
      
    case 'adaptive':
      // Casey, Taylor, Quinn adapt timing based on round
      if (roundNumber <= 2) {
        waitTime = Math.random() * 1000; // Quick early
      } else {
        waitTime = Math.random() * 1500; // More varied later
      }
      break;
      
    case 'unpredictable':
    default:
      waitTime = Math.random() * 3000; // 0-3 seconds
      break;
  }
  
  return waitTime;
};

// Public information that all players can see (fair for AI to use)
export interface PublicGameInfo {
  playersRemaining: number; // Visible as "X players with time remaining"
  roundNumber: number; // Visible in header
  totalRounds: number; // Visible in header
  gamePhase: string; // Game state is visible to all
  roundHistory: GameRound[]; // Past round results are public
}

// DEPRECATED - This function gave AI unfair access to hidden information
// Keeping for backward compatibility but should not be used
export const getGameStateInfo = (allPlayers: Player[], currentPlayer: Player) => {
  console.warn('⚠️ getGameStateInfo is deprecated - AI should use getFairGameStateInfo instead');
  const playersWithTime = allPlayers.filter(p => p.timeRemaining > 0);
  const averagePoints = allPlayers.reduce((sum, p) => sum + p.points, 0) / allPlayers.length;
  const leadingPlayer = allPlayers.reduce((prev, current) => 
    prev.points > current.points ? prev : current
  );
  
  return {
    isLeading: currentPlayer.points >= leadingPlayer.points,
    isBehind: currentPlayer.points < averagePoints,
    playersRemaining: playersWithTime.length,
    averageTimeRemaining: playersWithTime.reduce((sum, p) => sum + p.timeRemaining, 0) / playersWithTime.length,
    isLowOnTime: currentPlayer.timeRemaining < (currentPlayer.totalTimeLimit * 0.3),
    hasTimeAdvantage: currentPlayer.timeRemaining > (currentPlayer.totalTimeLimit * 0.7)
  };
};

// Fair information system - only uses data that human players can see
export const getFairGameStateInfo = (currentPlayer: Player, publicInfo: PublicGameInfo) => {
  return {
    // Own player state (visible to the player)
    isLowOnTime: currentPlayer.timeRemaining < (currentPlayer.totalTimeLimit * 0.3),
    hasTimeAdvantage: currentPlayer.timeRemaining > (currentPlayer.totalTimeLimit * 0.7),
    ownPoints: currentPlayer.points,
    ownTimeRemaining: currentPlayer.timeRemaining,
    
    // Public information (visible to all players)
    playersRemaining: publicInfo.playersRemaining,
    roundNumber: publicInfo.roundNumber,
    totalRounds: publicInfo.totalRounds,
    gamePhase: publicInfo.gamePhase,
    
    // Game progression (calculable from public info)
    gameProgressRatio: publicInfo.roundNumber / Math.max(publicInfo.totalRounds, 1),
    isEarlyGame: publicInfo.roundNumber <= 3,
    isLateGame: publicInfo.roundNumber > (publicInfo.totalRounds * 0.7),
    isEndGame: publicInfo.playersRemaining <= 3,
    
    // Historical performance (from public round history)
    hasWonRounds: publicInfo.roundHistory.some(round => round.winner?.id === currentPlayer.id),
    recentWins: publicInfo.roundHistory.slice(-3).filter(round => round.winner?.id === currentPlayer.id).length
  };
};

// DEPRECATED - Enhanced hold time calculation with unfair game state access
// This function is kept for backward compatibility but should not be used
export const calculateSmartAIHoldTime = (
  player: Player,
  allPlayers: Player[],
  roundNumber: number,
  totalPlayers: number
): number => {
  console.warn('⚠️ calculateSmartAIHoldTime is deprecated - AI should use calculateFairAIHoldTime instead');
  const behavior = AI_PERSONALITIES[player.name];
  if (!behavior) return calculateAIHoldTime(player, roundNumber, totalPlayers, allPlayers.filter(p => p.timeRemaining > 0).length);

  const gameInfo = getGameStateInfo(allPlayers, player);
  const baseTime = calculateAIHoldTime(player, roundNumber, totalPlayers, gameInfo.playersRemaining);
  
  let strategicMultiplier = 1.0;
  
  // Strategic adjustments based on game state
  if (gameInfo.isLeading && behavior.personality === 'conservative') {
    strategicMultiplier *= 0.8; // Play it safe when ahead
  }
  
  if (gameInfo.isBehind && behavior.personality === 'aggressive') {
    strategicMultiplier *= 1.3; // Take more risks when behind
  }
  
  if (gameInfo.isLowOnTime) {
    strategicMultiplier *= 0.6; // Be more careful with limited time
  }
  
  if (gameInfo.hasTimeAdvantage && gameInfo.playersRemaining <= 3) {
    strategicMultiplier *= 1.4; // Use time advantage in endgame
  }
  
  // Adaptive players get extra strategic bonuses
  if (behavior.personality === 'adaptive') {
    if (gameInfo.playersRemaining === 2) {
      strategicMultiplier *= 1.5; // Very aggressive in final showdown
    }
    if (roundNumber === 1) {
      strategicMultiplier *= 0.7; // Conservative in first round to observe
    }
  }
  
  return Math.max(500, Math.min(baseTime * strategicMultiplier, player.timeRemaining - 100));
};

// Fair AI hold time calculation - only uses information available to human players
export const calculateFairAIHoldTime = (
  player: Player,
  publicInfo: PublicGameInfo
): number => {
  const behavior = AI_PERSONALITIES[player.name];
  if (!behavior) {
    // Default behavior for unknown personalities
    return 2000 + Math.random() * 3000; // 2-5 seconds
  }

  const gameInfo = getFairGameStateInfo(player, publicInfo);
  let baseHoldTime = 0;
  const timeRemainingRatio = player.timeRemaining / player.totalTimeLimit;

  // Base hold time calculation using only fair information
  switch (behavior.personality) {
    case 'aggressive':
      baseHoldTime = 3000 + (behavior.riskTolerance * 8000); // 3-11 seconds base
      if (gameInfo.isEarlyGame) baseHoldTime *= 1.5; // Extra aggressive early
      if (gameInfo.isLowOnTime) baseHoldTime *= 0.5; // Conservative when low on time
      if (gameInfo.isEndGame) baseHoldTime *= 1.2; // More aggressive in endgame
      if (!gameInfo.hasWonRounds && gameInfo.roundNumber > 3) baseHoldTime *= 1.3; // Desperate if no wins
      break;

    case 'conservative':
      baseHoldTime = 1500 + (behavior.riskTolerance * 3000); // 1.5-4.5 seconds base
      if (timeRemainingRatio > 0.7) baseHoldTime *= 1.2; // Slightly more when safe
      if (gameInfo.isEndGame) baseHoldTime *= 1.4; // More aggressive in endgame
      if (gameInfo.hasWonRounds) baseHoldTime *= 0.9; // Slightly more conservative if ahead
      if (gameInfo.playersRemaining <= 3) baseHoldTime *= 1.3; // More confident with fewer players
      break;

    case 'adaptive':
      baseHoldTime = 2000 + (behavior.riskTolerance * 5000); // 2-7 seconds base
      
      // Adapt to game progress (using only public information)
      if (gameInfo.isEarlyGame) {
        baseHoldTime *= 0.8; // Shorter early to observe
      } else if (gameInfo.isLateGame) {
        baseHoldTime *= 1.4; // Longer late game
      }
      
      // Adapt to competition level (public info)
      if (gameInfo.playersRemaining >= 6) {
        baseHoldTime *= 1.1; // Slightly longer with many players
      } else if (gameInfo.playersRemaining <= 3) {
        baseHoldTime *= 1.3; // Much longer with few players
      }
      
      // Adapt based on own performance
      if (gameInfo.recentWins === 0 && gameInfo.roundNumber > 2) {
        baseHoldTime *= 1.2; // More aggressive if no recent wins
      } else if (gameInfo.recentWins >= 2) {
        baseHoldTime *= 0.9; // More conservative if doing well
      }
      
      // Adapt to own time situation
      if (gameInfo.isLowOnTime) {
        baseHoldTime *= 0.7; // More conservative when low on time
      } else if (gameInfo.hasTimeAdvantage) {
        baseHoldTime *= 1.2; // More aggressive when time is abundant
      }
      break;

    case 'unpredictable':
    default:
      baseHoldTime = 1000 + (Math.random() * 8000); // 1-9 seconds
      
      // Even unpredictable players have some logic based on fair info
      if (Math.random() < 0.3) { // 30% chance to be strategic
        if (gameInfo.isLowOnTime) baseHoldTime *= 0.5; // Sometimes conservative when low
        if (gameInfo.isEndGame) baseHoldTime *= 1.5; // Sometimes aggressive in endgame
      }
      break;
  }

  // Add personality-based randomness
  const randomFactor = 0.7 + (Math.random() * 0.6); // ±30% variance
  baseHoldTime *= randomFactor;

  // Ensure minimum and maximum bounds
  baseHoldTime = Math.max(1000, Math.min(baseHoldTime, 15000)); // 1-15 seconds max

  // Don't hold longer than remaining time
  baseHoldTime = Math.min(baseHoldTime, player.timeRemaining - 100); // Leave 100ms buffer

  return Math.max(500, baseHoldTime); // Minimum 500ms
};

