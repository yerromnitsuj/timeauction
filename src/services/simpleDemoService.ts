import { useTimeGameStore } from '../state/timeGameStore';

class CPUPlayerService {
  private intervalId: number | null = null;
  private playerTimers: Map<string, number> = new Map();
  private isRunning = false;

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log('🤖 CPU player service started');
    
    // Check game state every 500ms
    this.intervalId = setInterval(() => {
      this.checkGameState();
    }, 500) as any;
  }

  stop() {
    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.clearAllTimers();
    console.log('🤖 CPU player service stopped');
  }

  private clearAllTimers() {
    this.playerTimers.forEach(timer => clearTimeout(timer));
    this.playerTimers.clear();
  }

  private checkGameState() {
    if (!this.isRunning) return;

    const store = useTimeGameStore.getState();
    const { gamePhase, players, currentRound } = store;

    console.log(`🤖 Checking game state: ${gamePhase}, Round: ${currentRound}`);

    if (gamePhase === 'waiting_for_all_holding') {
      this.handleWaitingPhase(store);
    } else if (gamePhase === 'round_active') {
      this.handleActivePhase(store);
    }
  }

  private handleWaitingPhase(store: any) {
    const { players } = store;
    
    const cpuPlayers = players.filter((p: any) => 
      p.deviceId.startsWith('cpu-') && 
      p.timeRemaining > 0 &&
      !p.isHoldingButton &&
      !p.hasReleasedThisRound
    );

    console.log(`🤖 CPU players needing to press: ${cpuPlayers.map((p: any) => p.name).join(', ')}`);

    cpuPlayers.forEach((player: any) => {
      if (!this.playerTimers.has(player.id)) {
        // Press button after 0.5-3 seconds
        const delay = 500 + Math.random() * 2500;
        
        const timer = setTimeout(() => {
          const currentStore = useTimeGameStore.getState();
          const currentPlayer = currentStore.players.find((p: any) => p.id === player.id);
          
          if (currentPlayer && 
              currentPlayer.timeRemaining > 0 && 
              !currentPlayer.isHoldingButton &&
              currentStore.gamePhase === 'waiting_for_all_holding') {
            
            console.log(`🤖 ${player.name} pressing button`);
            currentStore.pressButton(player.id);
          }
          
          this.playerTimers.delete(player.id);
        }, delay) as any;

        this.playerTimers.set(player.id, timer);
      }
    });
  }

  private handleActivePhase(store: any) {
    const { players, roundStartTime } = store;
    
    if (!roundStartTime) return;

    const cpuPlayers = players.filter((p: any) => 
      p.deviceId.startsWith('cpu-') && 
      p.timeRemaining > 0 &&
      p.isHoldingButton &&
      !p.hasReleasedThisRound
    );

    console.log(`🤖 CPU players still holding: ${cpuPlayers.map((p: any) => p.name).join(', ')}`);

    cpuPlayers.forEach((player: any) => {
      if (!this.playerTimers.has(player.id)) {
        // Hold for 2-30 seconds (random)
        const holdDuration = 2000 + Math.random() * 28000;
        
        const timer = setTimeout(() => {
          const currentStore = useTimeGameStore.getState();
          const currentPlayer = currentStore.players.find((p: any) => p.id === player.id);
          
          if (currentPlayer && 
              currentPlayer.isHoldingButton && 
              currentStore.gamePhase === 'round_active') {
            
            console.log(`🤖 ${player.name} releasing button after ${Math.round(holdDuration/1000)}s`);
            currentStore.releaseButton(player.id);
          }
          
          this.playerTimers.delete(player.id);
        }, holdDuration) as any;

        this.playerTimers.set(player.id, timer);
      }
    });
  }
}

// Singleton instance
export const cpuPlayerService = new CPUPlayerService();