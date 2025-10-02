import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTimeGameStore } from '../state/timeGameStore';
import { cn } from '../utils/cn';
import CPUPlayerManager from '../components/DemoPlayerManager';
import LeaveGameModal from '../components/LeaveGameModal';
import { feedbackService } from '../services/feedbackService';

// VERSION 2.1 - DEBUG COMPLETELY REMOVED - 2025-10-02-14:30
// Updated: Fixed headers, removed debug UI, fixed audio/haptics

const GameScreen = () => {
  const {
    gamePhase,
    currentRound,
    totalRounds,
    players,
    currentPlayerId,
    roundStartTime,
    isHost,
    pressButton,
    releaseButton,
    nextRound,
    endGame,
    getCurrentPlayer,
    leaveGame,
    roundHistory
  } = useTimeGameStore();

  const [roundTimer, setRoundTimer] = useState(0);
  const [showLeaveModal, setShowLeaveModal] = useState(false);

  const buttonScale = useRef(new Animated.Value(1)).current;
  const pulseAnimation = useRef<any>(null);
  const tickTockSound = useRef<Audio.Sound | null>(null);
  const alarmSound = useRef<Audio.Sound | null>(null);
  const tickTockInterval = useRef<any>(null);
  const hapticInterval = useRef<any>(null);

  const insets = useSafeAreaInsets();
  const currentPlayer = getCurrentPlayer();
  const playersWithTime = players.filter(p => p.timeRemaining > 0);
  const lastRound = roundHistory[roundHistory.length - 1];

  // Load sounds
  useEffect(() => {
    let mounted = true;

    const loadSounds = async () => {
      try {
        console.log('🔊 Loading round sounds...');
        // Set audio mode
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        });

        // Load tick-tock sound (we'll use a system sound or create a simple tone)
        console.log('🔊 Loading tick-tock sound...');
        const { sound: tick } = await Audio.Sound.createAsync(
          { uri: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3' }, // Clock tick
          { shouldPlay: false, isLooping: false, volume: 0.3 }
        );
        console.log('🔊 Tick-tock sound loaded');
        
        // Load alarm sound
        console.log('🔊 Loading alarm sound...');
        const { sound: alarm } = await Audio.Sound.createAsync(
          { uri: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3' }, // Alarm
          { shouldPlay: false, isLooping: false, volume: 0.5 }
        );
        console.log('🔊 Alarm sound loaded');

        if (mounted) {
          tickTockSound.current = tick;
          alarmSound.current = alarm;
          console.log('🔊 ✅ All round sounds loaded successfully');
        }
      } catch (error) {
        console.error('❌ Failed to load round sounds:', error);
      }
    };

    loadSounds();

    return () => {
      mounted = false;
      tickTockSound.current?.unloadAsync();
      alarmSound.current?.unloadAsync();
    };
  }, []);

  // Timer for the round
  useEffect(() => {
    if (gamePhase === 'round_active' && roundStartTime) {
      const interval = setInterval(() => {
        setRoundTimer(Date.now() - roundStartTime);
      }, 100);
      return () => clearInterval(interval);
    } else {
      setRoundTimer(0); // Reset timer when not in active round
    }
  }, [gamePhase, roundStartTime]);

  // Tick-tock sound during active round
  useEffect(() => {
    const playTickTock = async () => {
      if (tickTockSound.current) {
        try {
          console.log('🔊 Playing tick-tock...');
          await tickTockSound.current.setPositionAsync(0);
          await tickTockSound.current.playAsync();
          console.log('🔊 ✅ Tick-tock played');
        } catch (error) {
          console.error('❌ Failed to play tick-tock:', error);
        }
      } else {
        console.warn('⚠️ Tick-tock sound not loaded yet');
      }
    };

    console.log(`🔊 Tick-tock effect - gamePhase: ${gamePhase}, soundLoaded: ${!!tickTockSound.current}`);

    if (gamePhase === 'round_active') {
      console.log('🔊 ✅ Starting tick-tock sound loop');
      // Play immediately
      playTickTock();
      // Then play every second
      tickTockInterval.current = setInterval(playTickTock, 1000);
    } else {
      if (tickTockInterval.current) {
        console.log('🔊 ⏹️  Stopping tick-tock sound');
        clearInterval(tickTockInterval.current);
        tickTockInterval.current = null;
      }
    }

    return () => {
      if (tickTockInterval.current) {
        clearInterval(tickTockInterval.current);
      }
    };
  }, [gamePhase]);

  // Alarm sound when round ends
  useEffect(() => {
    const playAlarm = async () => {
      if (alarmSound.current) {
        try {
          console.log('🔊 Playing alarm sound...');
          await alarmSound.current.setPositionAsync(0);
          await alarmSound.current.playAsync();
          console.log('🔊 ✅ Alarm sound played');
        } catch (error) {
          console.error('❌ Failed to play alarm:', error);
        }
      } else {
        console.warn('⚠️ Alarm sound not loaded yet');
      }
    };

    console.log(`🔊 Alarm effect - gamePhase: ${gamePhase}, soundLoaded: ${!!alarmSound.current}`);

    if (gamePhase === 'round_ended') {
      console.log('🔊 ✅ Round ended - playing alarm');
      playAlarm();
    }
  }, [gamePhase]);



  // Button animation
  useEffect(() => {
    if (currentPlayer?.isHoldingButton) {
      pulseAnimation.current = Animated.loop(
        Animated.sequence([
          Animated.timing(buttonScale, {
            toValue: 1.1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(buttonScale, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.current.start();
    } else {
      if (pulseAnimation.current) {
        pulseAnimation.current.stop();
      }
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }

    return () => {
      if (pulseAnimation.current) {
        pulseAnimation.current.stop();
      }
    };
  }, [currentPlayer?.isHoldingButton, buttonScale]);

  // Haptic feedback while holding button
  useEffect(() => {
    console.log(`📳 Haptic effect check - isHolding: ${currentPlayer?.isHoldingButton}, gamePhase: ${gamePhase}`);
    
    const triggerHaptic = async () => {
      try {
        console.log('📳 Triggering haptic vibration');
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (error) {
        console.warn('⚠️ Failed to trigger haptic:', error);
      }
    };

    if (currentPlayer?.isHoldingButton && gamePhase === 'round_active') {
      console.log('📳 ✅ Starting haptic feedback while holding');
      // Trigger immediately
      triggerHaptic();
      // Then trigger every second
      hapticInterval.current = setInterval(triggerHaptic, 1000);
    } else {
      if (hapticInterval.current) {
        console.log('📳 ⏹️  Stopping haptic feedback');
        clearInterval(hapticInterval.current);
        hapticInterval.current = null;
      }
    }

    return () => {
      if (hapticInterval.current) {
        clearInterval(hapticInterval.current);
      }
    };
  }, [currentPlayer?.isHoldingButton, gamePhase]);

  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const ms = Math.floor((milliseconds % 1000) / 10);
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  // Remove this function - no longer needed

  const handleButtonPress = () => {
    if (!currentPlayer || 
        currentPlayer.timeRemaining <= 0 || 
        currentPlayer.hasReleasedThisRound ||
        currentPlayer.isHoldingButton) {
      return;
    }

    pressButton(currentPlayer.id);
    
    // Provide subtle haptic feedback for button press
    feedbackService.playButtonPressFeedback().catch(() => {
      // Silently fail - not critical
    });
  };

  const handleButtonRelease = () => {
    if (!currentPlayer || !currentPlayer.isHoldingButton) return;

    releaseButton(currentPlayer.id);
    
    // Provide haptic feedback for button release
    feedbackService.playButtonReleaseFeedback().catch(() => {
      // Silently fail - not critical
    });
  };

  const handleNextRound = () => {
    nextRound();
  };

  const handleLeaveGame = () => {
    leaveGame();
    setShowLeaveModal(false);
  };

  if (!currentPlayer) {
    return (
      <View className="flex-1 bg-gray-100 justify-center items-center p-4">
        <Text className="text-red-600 text-center">
          Error: Player not found
        </Text>
      </View>
    );
  }

  // Game finished
  if (gamePhase === 'game_finished') {
    const winner = players.reduce((prev, current) => 
      prev.points > current.points ? prev : current
    );

    return (
      <View className="flex-1 bg-gray-100">
        {/* Header with Leave Game Button */}
        <View className="bg-white p-4 shadow-sm" style={{ paddingTop: Math.max(insets.top, 16) + 16 }}>
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => setShowLeaveModal(true)}
              className="p-2 -ml-2"
            >
              <Ionicons name="arrow-back" size={24} color="#6B7280" />
            </Pressable>
            
            <View className="flex-1 items-center">
              <Text className="text-lg font-bold text-gray-800">
                Game Finished
              </Text>
            </View>
            
            <View className="w-8" />
          </View>
        </View>

        <View className="flex-1 p-4">
          <View className="flex-1 justify-center">
          <View className="bg-white rounded-xl p-8 shadow-sm">
            <View className="items-center mb-6">
              <Ionicons name="trophy" size={64} color="#F59E0B" />
              <Text className="text-3xl font-bold text-gray-800 mt-4">
                Game Over!
              </Text>
            </View>

            <View className="items-center mb-6">
              <View
                className="w-20 h-20 rounded-full mb-3"
                style={{ backgroundColor: winner.color }}
              />
              <Text className="text-2xl font-bold text-gray-800">
                {winner.name} Wins!
              </Text>
              <Text className="text-gray-600">
                {winner.points} point{winner.points !== 1 ? 's' : ''}
              </Text>
            </View>

            {/* Final Standings */}
            <View className="bg-gray-50 rounded-lg p-4 mb-6">
              <Text className="font-bold text-gray-800 mb-3 text-center">
                Final Standings
              </Text>
              {players
                .sort((a, b) => b.points - a.points)
                .map((player, index) => (
                <View key={player.id} className="flex-row items-center justify-between py-2">
                  <View className="flex-row items-center">
                    <Text className="text-gray-500 mr-3">#{index + 1}</Text>
                    <View
                      className="w-6 h-6 rounded-full mr-3"
                      style={{ backgroundColor: player.color }}
                    />
                    <Text className="font-medium text-gray-800">
                      {player.name}
                      {player.id === currentPlayerId && " (You)"}
                    </Text>
                  </View>
                  <Text className="font-bold text-indigo-600">
                    {player.points}
                  </Text>
                </View>
              ))}
            </View>

            {isHost && (
              <Pressable
                onPress={() => endGame()}
                className="bg-indigo-600 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold text-center">
                  Back to Lobby
                </Text>
              </Pressable>
            )}
          </View>
        </View>
        </View>

        {/* Leave Game Modal */}
        <LeaveGameModal
          visible={showLeaveModal}
          onConfirm={handleLeaveGame}
          onCancel={() => setShowLeaveModal(false)}
          isInGame={true}
        />
      </View>
    );
  }

  // Round ended screen
  if (gamePhase === 'round_ended') {
    return (
      <View className="flex-1 bg-gray-100">
        {/* Header with Leave Game Button */}
        <View className="bg-white p-4 shadow-sm" style={{ paddingTop: Math.max(insets.top, 16) + 16 }}>
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => setShowLeaveModal(true)}
              className="p-2 -ml-2"
            >
              <Ionicons name="arrow-back" size={24} color="#6B7280" />
            </Pressable>
            
            <View className="flex-1 items-center">
              <Text className="text-lg font-bold text-gray-800">
                Round {currentRound} Complete
              </Text>
            </View>
            
            <View className="w-8" />
          </View>
        </View>

        <View className="flex-1 p-4">
        <View className="flex-1 justify-center">
          <View className="bg-white rounded-xl p-6 shadow-sm">
            <Text className="text-2xl font-bold text-gray-800 text-center mb-6">
              Round {currentRound} Complete!
            </Text>

            {lastRound?.winner ? (
              <View className="items-center mb-6">
                <View
                  className="w-16 h-16 rounded-full mb-3"
                  style={{ backgroundColor: lastRound.winner.color }}
                />
                <Text className="text-xl font-bold text-gray-800">
                  {lastRound.winner.name} wins the round!
                </Text>
                <Text className="text-gray-600">
                  +1 point
                </Text>
              </View>
            ) : (
              <View className="items-center mb-6">
                <View className="w-16 h-16 bg-gray-300 rounded-full mb-3 justify-center items-center">
                  <Ionicons name="close" size={32} color="#6B7280" />
                </View>
                <Text className="text-xl font-bold text-gray-800">
                  No winner this round!
                </Text>
                <Text className="text-gray-600">
                  Last player ran out of time
                </Text>
              </View>
            )}

            {/* Eliminated Players (if any) */}
            {(() => {
              const eliminatedPlayers = players.filter(p => p.timeRemaining <= 0);
              return eliminatedPlayers.length > 0 && (
                <View className="bg-red-50 rounded-lg p-4 mb-4 border border-red-200">
                  <Text className="font-bold text-red-800 mb-3 text-center">
                    ⏰ Players Out of Time
                  </Text>
                  {eliminatedPlayers.map((player) => (
                    <View key={player.id} className="flex-row items-center justify-center py-1">
                      <View
                        className="w-4 h-4 rounded-full mr-2"
                        style={{ backgroundColor: player.color }}
                      />
                      <Text className="text-red-700 font-medium">
                        {player.name}
                        {player.id === currentPlayerId && " (You)"}
                      </Text>
                      <Text className="text-red-600 ml-2 text-sm">
                        ({player.points} pts)
                      </Text>
                    </View>
                  ))}
                  <Text className="text-red-600 text-xs text-center mt-2">
                    These players can still win with their points!
                  </Text>
                </View>
              );
            })()}

            {/* Current Standings */}
            <View className="bg-gray-50 rounded-lg p-4 mb-6">
              <Text className="font-bold text-gray-800 mb-3 text-center">
                Current Standings
              </Text>
              {players
                .sort((a, b) => b.points - a.points)
                .map((player, index) => (
                <View key={player.id} className="flex-row items-center justify-between py-2">
                  <View className="flex-row items-center">
                    <Text className="text-gray-500 mr-3">#{index + 1}</Text>
                    <View
                      className="w-6 h-6 rounded-full mr-3"
                      style={{ backgroundColor: player.color }}
                    />
                    <Text className="font-medium text-gray-800">
                      {player.name}
                      {player.id === currentPlayerId && " (You)"}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="font-bold text-indigo-600">
                      {player.points} pts
                    </Text>
                    <Text className="text-gray-500 text-sm">
                      {player.timeRemaining <= 0 ? "Eliminated" : "Active"}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {isHost && playersWithTime.length > 1 && (
              <Pressable
                onPress={handleNextRound}
                className="bg-green-600 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold text-center text-lg">
                  Next Round
                </Text>
              </Pressable>
            )}
          </View>
        </View>
        </View>

        {/* Leave Game Modal */}
        <LeaveGameModal
          visible={showLeaveModal}
          onConfirm={handleLeaveGame}
          onCancel={() => setShowLeaveModal(false)}
          isInGame={true}
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100">
      <CPUPlayerManager />
      
      {/* Header Info */}
      <View className="bg-white p-4 shadow-sm" style={{ paddingTop: Math.max(insets.top, 16) + 16 }}>
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => setShowLeaveModal(true)}
            className="p-2 -ml-2"
          >
            <Ionicons name="arrow-back" size={24} color="#6B7280" />
          </Pressable>
          
          <View className="flex-1 items-center">
            <Text className="text-lg font-bold text-gray-800">
              Round {currentRound} of {totalRounds}
            </Text>
            <Text className="text-gray-600">
              {playersWithTime.length} players with time remaining
            </Text>
          </View>
          
          <View className="w-8" />
        </View>
      </View>

      {/* Player Stats */}
      <View className="bg-white mx-4 mt-4 rounded-xl p-4 shadow-sm">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View
              className="w-8 h-8 rounded-full mr-3"
              style={{ backgroundColor: currentPlayer.color }}
            />
            <View>
              <Text className="font-bold text-gray-800">
                {currentPlayer.name} (You)
              </Text>
              <Text className="text-gray-600 text-sm">
                {currentPlayer.points} point{currentPlayer.points !== 1 ? 's' : ''}
              </Text>
            </View>
          </View>
          <View className="items-end">
            <Text className="font-bold text-indigo-600">
              {formatTime(currentPlayer.timeRemaining)}
            </Text>
            <Text className="text-gray-500 text-sm">remaining</Text>
          </View>
        </View>

        {currentPlayer.timeRemaining <= 0 && (
          <View className="bg-red-50 p-3 rounded-lg mt-3">
            <Text className="text-red-700 font-medium text-center">
              No time remaining! You can't participate in rounds, but you can still win with your points.
            </Text>
          </View>
        )}
      </View>

      {/* Main Game Area */}
      <View className="flex-1 justify-center p-4">
        {gamePhase === 'waiting_for_all_holding' ? (
          <View className="items-center">
            <Text className="text-xl font-bold text-gray-800 mb-4 text-center">
              Round {currentRound}
            </Text>
            <Text className="text-gray-600 mb-6 text-center">
              All players must be holding their buttons simultaneously to start the round!
            </Text>
            
            {currentPlayer.timeRemaining > 0 ? (
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <Pressable
                  onPressIn={handleButtonPress}
                  onPressOut={handleButtonRelease}
                  className={cn(
                    "w-64 h-64 rounded-full justify-center items-center shadow-lg",
                    currentPlayer.isHoldingButton ? "bg-red-500" : "bg-indigo-500"
                  )}
                >
                  <Ionicons 
                    name="hand-left" 
                    size={64} 
                    color="white" 
                  />
                  <Text className="text-white font-bold text-xl mt-4">
                    {currentPlayer.isHoldingButton ? "HOLDING" : "HOLD TO START"}
                  </Text>
                </Pressable>
              </Animated.View>
            ) : (
              <View className="w-64 h-64 rounded-full justify-center items-center bg-gray-200">
                <Ionicons 
                  name={currentPlayer.timeRemaining <= 0 ? "hourglass" : "checkmark"} 
                  size={64} 
                  color="#9CA3AF" 
                />
                <Text className="text-gray-500 font-bold text-xl mt-4">
                  {currentPlayer.timeRemaining <= 0 ? "NO TIME LEFT" : "RELEASED"}
                </Text>
                <Text className="text-gray-500 text-sm mt-2 text-center">
                  {currentPlayer.timeRemaining <= 0 ? "Can still win with points!" : "Waiting for round to end"}
                </Text>
              </View>
            )}



            {/* Player Count Only (No Individual Status) */}
            <View className="mt-6">
              <Text className="text-gray-600 text-center mb-2">
                Everyone must hold simultaneously to start!
              </Text>
              
              <View className="bg-blue-50 p-3 rounded-lg">
                <Text className="text-blue-800 text-center font-medium">
                  {players.filter(p => p.timeRemaining > 0).length} players with time remaining
                </Text>
                <Text className="text-blue-600 text-center text-sm">
                  Everyone's status is hidden for strategic gameplay
                </Text>
              </View>
            </View>
          </View>
        ) : gamePhase === 'round_active' ? (
          <View className="items-center">
            {/* Round Timer */}
            <Text className="text-3xl font-bold text-gray-800 mb-2">
              {formatTime(roundTimer)}
            </Text>
            <Text className="text-gray-600 mb-8">Round Time</Text>



            {/* Main Button */}
            {currentPlayer.timeRemaining > 0 && !currentPlayer.hasReleasedThisRound ? (
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <Pressable
                  onPressOut={handleButtonRelease}
                  className={cn(
                    "w-64 h-64 rounded-full justify-center items-center shadow-lg",
                    currentPlayer.isHoldingButton ? "bg-red-500" : "bg-gray-400"
                  )}
                >
                  <Ionicons 
                    name="hand-left" 
                    size={64} 
                    color="white" 
                  />
                  <Text className="text-white font-bold text-xl mt-4">
                    {currentPlayer.isHoldingButton ? "RELEASE TO STOP" : "RELEASED"}
                  </Text>
                </Pressable>
              </Animated.View>
            ) : (
              <View className="w-64 h-64 rounded-full justify-center items-center bg-gray-200">
                <Ionicons 
                  name={currentPlayer.timeRemaining <= 0 ? "hourglass" : "checkmark"} 
                  size={64} 
                  color="#9CA3AF" 
                />
                <Text className="text-gray-500 font-bold text-xl mt-4">
                  {currentPlayer.timeRemaining <= 0 ? "NO TIME LEFT" : "RELEASED"}
                </Text>
                <Text className="text-gray-500 text-sm mt-2 text-center">
                  {currentPlayer.timeRemaining <= 0 ? "You can still win!" : "Waiting for round to end"}
                </Text>
              </View>
            )}

            <View className="mt-8">
              <Text className="text-gray-600 text-center mb-4">
                Release when you think you should!{"\n"}
                Last player holding wins the round.
              </Text>
              
              <Text className="text-gray-500 text-center text-sm">
                🤫 Other players' actions are hidden
              </Text>
              <Text className="text-gray-500 text-center text-sm mt-1">
                Use strategy and timing to win!
              </Text>
            </View>
          </View>
        ) : null}
      </View>

      {/* Leave Game Modal */}
      <LeaveGameModal
        visible={showLeaveModal}
        onConfirm={handleLeaveGame}
        onCancel={() => setShowLeaveModal(false)}
        isInGame={true}
      />
    </View>
  );
};

export default GameScreen;