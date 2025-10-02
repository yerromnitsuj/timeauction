import { useEffect } from 'react';
import { useTimeGameStore } from '../state/timeGameStore';
import { demoPlayerService } from '../services/demoPlayerService';

const CPUPlayerManager = () => {
  const { players, gamePhase, gameId } = useTimeGameStore();

  useEffect(() => {
    // Check if we have CPU players
    const hasCPUPlayers = players.some(p => p.deviceId.startsWith('cpu-'));
    const cpuNames = players.filter(p => p.deviceId.startsWith('cpu-')).map(p => p.name);
    
    console.log(`🤖 CPUPlayerManager check - hasCPU: ${hasCPUPlayers}, gamePhase: ${gamePhase}, cpuPlayers: [${cpuNames.join(', ')}]`);
    
    if (hasCPUPlayers && gameId && 
        (gamePhase === 'waiting_for_all_holding' || gamePhase === 'round_active')) {
      console.log(`🤖 Starting demoPlayerService for ${cpuNames.length} CPU player(s)`);
      demoPlayerService.start();
    } else {
      console.log(`🤖 Stopping demoPlayerService`);
      demoPlayerService.stop();
    }

    return () => {
      demoPlayerService.stop();
    };
  }, [players, gamePhase, gameId]);

  return null; // This component doesn't render anything
};

export default CPUPlayerManager;