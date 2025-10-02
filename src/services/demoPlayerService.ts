import { useTimeGameStore } from '../state/timeGameStore';
import { calculateFairAIHoldTime, calculateReadyDelay, shouldAIWaitBeforeHolding, PublicGameInfo } from '../utils/aiSimulation';
import { validateFairPlay, logAIDecision } from '../utils/fairPlayValidation';

// Updated: 2025-10-02 - Fixed CPU release logic

class DemoPlayerService {
  private readyTimers: Map<string, number> = new Map();
  private holdTimers: Map<string, number> = new Map();
  private releaseTimers: Map<string, number> = new Map();
  private monitorTimer: number | null = null;
  private isRunning = false;

  start() {
    if (this.isRunning) {
      console.log('🤖 ⚠️  DemoPlayerService.start() called but already running');
      return;
    }
    console.log('🤖 🚀 DemoPlayerService STARTING');
    this.isRunning = true;
    this.monitorGameState();
  }

  stop() {
    console.log('🤖 🛑 DemoPlayerService STOPPING');
    this.isRunning = false;
    this.clearAllTimers();
  }

  private clearAllTimers() {
    this.readyTimers.forEach(timer => clearTimeout(timer));
    this.holdTimers.forEach(timer => clearTimeout(timer));
    this.releaseTimers.forEach(timer => clearTimeout(timer));
    this.readyTimers.clear();
    this.holdTimers.clear();
    this.releaseTimers.clear();
    
    if (this.monitorTimer) {
      clearTimeout(this.monitorTimer);
      this.monitorTimer = null;
    }
  }

  private monitorGameState() {
    if (!this.isRunning) return;

    const store = useTimeGameStore.getState();
    const { gamePhase, players, roundStartTime } = store;
    
    const cpuPlayers = players.filter(p => p.deviceId.startsWith('cpu-'));
    console.log(`🤖 Monitor: phase=${gamePhase}, cpuCount=${cpuPlayers.length}, roundStartTime=${roundStartTime ? 'set' : 'null'}`);

    if (gamePhase === 'waiting_for_all_holding') {
      this.handleWaitingPhase();
    } else if (gamePhase === 'round_active') {
      this.handleActiveRound();
    }

    // Continue monitoring
    this.monitorTimer = setTimeout(() => this.monitorGameState(), 500) as any;
  }

  private handleWaitingPhase() {
    const store = useTimeGameStore.getState();
    const { players } = store;

    const cpuPlayers = players.filter(p => 
      p.deviceId.startsWith('cpu-') && 
      p.timeRemaining > 0 &&
      !p.isHoldingButton &&
      !p.hasReleasedThisRound
    );

    console.log(`🤖 CPU players needing to press: ${cpuPlayers.map(p => p.name).join(', ')}`);

    cpuPlayers.forEach(player => {
      if (!this.readyTimers.has(player.id)) {
        const delay = calculateReadyDelay(player);
        
        const timer = setTimeout(() => {
          const currentStore = useTimeGameStore.getState();
          const currentPlayer = currentStore.players.find(p => p.id === player.id);
          
          if (currentPlayer && 
              currentPlayer.timeRemaining > 0 && 
              !currentPlayer.isHoldingButton &&
              currentStore.gamePhase === 'waiting_for_all_holding') {
            
            console.log(`🤖 ${player.name} pressing button`);
            logAIDecision(player.name, 'pressing button', 'waiting phase - all players must hold');
            currentStore.pressButton(player.id);
          }
          
          this.readyTimers.delete(player.id);
        }, delay) as any;

        this.readyTimers.set(player.id, timer);
      }
    });
  }

  private handleActiveRound() {
    const store = useTimeGameStore.getState();
    const { players, currentRound, roundStartTime } = store;

    if (!roundStartTime) return;

    // Find CPU players who are holding but haven't scheduled their release yet
    const cpuPlayers = players.filter(p => 
      p.deviceId.startsWith('cpu-') && 
      p.timeRemaining > 0 &&
      p.isHoldingButton &&
      !p.hasReleasedThisRound
    );

    console.log(`🤖 CPU players still holding: ${cpuPlayers.map(p => p.name).join(', ')}`);

    cpuPlayers.forEach(player => {
      // Only schedule release if we haven't already
      if (!this.releaseTimers.has(player.id)) {
        console.log(`🤖 ⏰ Scheduling release for ${player.name}`);
        
        // Create fair public information (only what human players can see)
        const publicInfo: PublicGameInfo = {
          playersRemaining: players.filter(p => p.timeRemaining > 0).length,
          roundNumber: currentRound,
          totalRounds: store.totalRounds,
          gamePhase: store.gamePhase,
          roundHistory: store.roundHistory
        };

        // Validate that we're only using fair information
        validateFairPlay('calculateFairAIHoldTime', publicInfo);

        // Calculate hold duration using fair AI (no cheating!)
        const holdDuration = calculateFairAIHoldTime(
          player,
          publicInfo
        );
        
        console.log(`🤖 ⏱️  ${player.name} will hold for ${Math.round(holdDuration/1000)}s (${holdDuration}ms)`);
        console.log(`🤖 📊 ${player.name} stats - timeRemaining: ${Math.round(player.timeRemaining/1000)}s, isHolding: ${player.isHoldingButton}, hasReleased: ${player.hasReleasedThisRound}`);
        
        // Schedule release
        const releaseTimer = setTimeout(() => {
          console.log(`🤖 ⏰ Timer fired for ${player.name} - attempting release`);
          const releaseStore = useTimeGameStore.getState();
          const releasePlayer = releaseStore.players.find(p => p.id === player.id);
          
          if (releasePlayer && 
              releasePlayer.isHoldingButton && 
              releaseStore.gamePhase === 'round_active') {
            console.log(`🤖 ✅ ${player.name} releasing after ${Math.round(holdDuration/1000)}s`);
            logAIDecision(player.name, `releasing after ${Math.round(holdDuration/1000)}s`, 'strategic timing decision');
            releaseStore.releaseButton(player.id);
          } else {
            console.log(`🤖 ❌ ${player.name} cannot release - isHolding: ${releasePlayer?.isHoldingButton}, phase: ${releaseStore.gamePhase}`);
          }
          
          this.releaseTimers.delete(player.id);
          console.log(`🤖 🗑️  Removed release timer for ${player.name}`);
        }, holdDuration) as any;
        
        this.releaseTimers.set(player.id, releaseTimer);
        console.log(`🤖 ✅ Release timer SET for ${player.name}, total timers: ${this.releaseTimers.size}`);
      } else {
        console.log(`🤖 ⏭️  ${player.name} already has a release timer scheduled`);
      }
    });
  }

  // Clean up timers for specific player
  clearPlayerTimers(playerId: string) {
    const readyTimer = this.readyTimers.get(playerId);
    if (readyTimer) {
      clearTimeout(readyTimer);
      this.readyTimers.delete(playerId);
    }

    const holdTimer = this.holdTimers.get(playerId);
    if (holdTimer) {
      clearTimeout(holdTimer);
      this.holdTimers.delete(playerId);
    }

    const releaseTimer = this.releaseTimers.get(playerId);
    if (releaseTimer) {
      clearTimeout(releaseTimer);
      this.releaseTimers.delete(playerId);
    }
  }
}

// Singleton instance
export const demoPlayerService = new DemoPlayerService();