import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTimeGameStore } from '../state/timeGameStore';
import { cn } from '../utils/cn';
import InstructionsModal from '../components/InstructionsModal';
import LeaveGameModal from '../components/LeaveGameModal';
import ErrorModal from '../components/ErrorModal';
import SuccessModal from '../components/SuccessModal';
import CPUSelectionModal from '../components/CPUSelectionModal';

const LobbyScreen = ({ onGameStart }: { onGameStart: () => void }) => {
  const {
    gameId,
    players,
    isHost,
    timeLimit,
    totalRounds,
    currentPlayerId,
    createGame,
    joinGame,
    removePlayer,
    updateGameSettings,
    startGame,
    resetGame,
    addCPUPlayer
  } = useTimeGameStore();

  const [playerName, setPlayerName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [selectedTimeLimit, setSelectedTimeLimit] = useState<5 | 10 | 15 | 20>(10);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorTitle, setErrorTitle] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successTitle, setSuccessTitle] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showCPUOptions, setShowCPUOptions] = useState(false);

  const handleCreateGame = () => {
    if (playerName.trim().length === 0) {
      setErrorTitle('Error');
      setErrorMessage('Please enter your name');
      setShowError(true);
      return;
    }

    const gameCode = createGame(playerName.trim(), {
      timeLimit: selectedTimeLimit,
      maxPlayers: 8
    });

    setSuccessTitle('Game Created!');
    setSuccessMessage(`Game Code: ${gameCode}\n\nShare this code with other players so they can join your game.`);
    setShowSuccess(true);
  };

  const handleJoinGame = () => {
    if (playerName.trim().length === 0) {
      setErrorTitle('Error');
      setErrorMessage('Please enter your name');
      setShowError(true);
      return;
    }

    if (joinCode.trim().length === 0) {
      setErrorTitle('Error');
      setErrorMessage('Please enter a game code');
      setShowError(true);
      return;
    }

    joinGame(joinCode.trim().toUpperCase(), playerName.trim());
    setShowJoinForm(false);
  };

  const handleStartGame = () => {
    if (players.length < 2) {
      setErrorTitle('Error');
      setErrorMessage('Need at least 2 players to start');
      setShowError(true);
      return;
    }

    startGame();
    onGameStart();
  };

  const handleAddCPU = (cpuName: string) => {
    console.log(`🤖 Attempting to add CPU player: ${cpuName}`);
    const success = addCPUPlayer(cpuName);
    
    if (!success) {
      console.log(`❌ Failed to add CPU player: ${cpuName}`);
      // Check specific error conditions for better error messages
      if (players.length >= 8) {
        setErrorTitle('Cannot Add CPU');
        setErrorMessage('Maximum of 8 players allowed in a game.');
      } else if (players.some(p => p.name === cpuName)) {
        setErrorTitle('Name Unavailable');
        setErrorMessage(`The name "${cpuName}" is already taken. Please try a different CPU personality.`);
      } else {
        setErrorTitle('Error Adding CPU');
        setErrorMessage('Failed to add CPU player. Please try again.');
      }
      setShowError(true);
    } else {
      console.log(`✅ Successfully added CPU player: ${cpuName}`);
      setShowCPUOptions(false);
    }
  };

  const getAvailableCPUNames = () => {
    const allCPUNames = ['Alex', 'Jordan', 'Casey', 'Riley', 'Morgan', 'Taylor', 'Cameron', 'Avery', 'Quinn', 'Sage'];
    const usedNames = players.map(p => p.name);
    const available = allCPUNames.filter(name => !usedNames.includes(name));
    console.log("🤖 getAvailableCPUNames - all:", allCPUNames);
    console.log("🤖 getAvailableCPUNames - used:", usedNames);
    console.log("🤖 getAvailableCPUNames - available:", available);
    return available;
  };

  const formatTime = (minutes: number) => {
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  };

  const getMaxRoundsForTimeLimit = (timeLimit: 5 | 10 | 15 | 20): number => {
    switch (timeLimit) {
      case 5: return 9;
      case 10: return 17;
      case 15: return 25;
      case 20: return 28;
      default: return 20;
    }
  };

  // If in a game lobby
  if (gameId) {
    return (
      <>
      <ScrollView className="flex-1 bg-gray-100" contentInsetAdjustmentBehavior="automatic">
        <View className="p-4 pt-16">
          {/* Game Info */}
          <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
            <View className="items-center mb-4">
              <Text className="text-2xl font-bold text-gray-800 mb-2">
                Time Battle
              </Text>
              <View className="bg-indigo-100 px-4 py-2 rounded-lg">
                <Text className="text-indigo-700 font-bold text-lg">
                  Game Code: {gameId}
                </Text>
              </View>
            </View>
            
            <View className="bg-blue-50 p-4 rounded-lg">
              <Text className="text-blue-800 font-medium mb-1">
                Game Settings:
              </Text>
              <Text className="text-blue-700">
                • Time Limit: {formatTime(timeLimit)} per player{"\n"}
                • Maximum Rounds: {totalRounds}{"\n"}
                • Players: {players.length}/8{"\n"}
                • {isHost ? "You are the host" : "Waiting for host to start"}
              </Text>
            </View>
          </View>

          {/* Settings (Host Only) */}
          {isHost && (
            <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
              <Text className="text-lg font-bold text-gray-800 mb-4">
                Game Settings
              </Text>
              
              <Text className="text-gray-700 font-medium mb-2">
                Time Limit per Player:
              </Text>
              <View className="flex-row flex-wrap mb-4">
                {[5, 10, 15, 20].map((time) => (
                  <Pressable
                    key={time}
                    onPress={() => {
                      updateGameSettings({ timeLimit: time as 5 | 10 | 15 | 20 });
                    }}
                    className={cn(
                      "mr-2 mb-2 px-4 py-2 rounded-lg border",
                      timeLimit === time
                        ? "bg-indigo-600 border-indigo-600"
                        : "bg-white border-gray-300"
                    )}
                  >
                    <Text className={cn(
                      "font-medium text-center",
                      timeLimit === time ? "text-white" : "text-gray-700"
                    )}>
                      {time}m
                    </Text>
                    <Text className={cn(
                      "text-xs text-center mt-1",
                      timeLimit === time ? "text-blue-100" : "text-gray-500"
                    )}>
                      {getMaxRoundsForTimeLimit(time as 5 | 10 | 15 | 20)} rounds
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Players List */}
          <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
            <Text className="text-lg font-bold text-gray-800 mb-4">
              Players ({players.length})
            </Text>
            
            {players.map((player) => (
              <View
                key={player.id}
                className="flex-row items-center py-3 border-b border-gray-100 last:border-b-0"
              >
                <View
                  className="w-8 h-8 rounded-full mr-3"
                  style={{ backgroundColor: player.color }}
                />
                <View className="flex-1">
                  <Text className="font-semibold text-gray-800">
                    {player.name}
                    {player.id === currentPlayerId && " (You)"}
                    {isHost && player.id === players[0]?.id && " (Host)"}
                    {player.deviceId.startsWith('cpu-') && " (CPU)"}
                  </Text>
                  <Text className="text-gray-600 text-sm">
                    {formatTime(timeLimit)} available
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons 
                    name="checkmark-circle" 
                    size={20} 
                    color="#10B981" 
                  />
                  <Text className="text-green-600 ml-1 font-medium">Ready</Text>
                  
                  {/* Remove CPU Player Button */}
                  {isHost && player.deviceId.startsWith('cpu-') && (
                    <Pressable
                      onPress={() => removePlayer(player.id)}
                      className="bg-red-100 p-1 rounded ml-2"
                    >
                      <Ionicons name="close" size={16} color="#DC2626" />
                    </Pressable>
                  )}
                </View>
              </View>
            ))}
            
            {players.length < 8 && (
              <View className="bg-gray-50 p-4 rounded-lg mt-4" pointerEvents="box-none">
                <Text className="text-gray-600 text-center mb-3">
                  Waiting for more players to join...
                </Text>
                <Text className="text-gray-500 text-sm text-center mb-3">
                  Share the game code: <Text className="font-bold">{gameId}</Text>
                </Text>
                
                {isHost && players.length < 8 && (
                  <Pressable
                    onPressIn={() => {
                      console.log("🎮 Add CPU Player button TOUCHED (onPressIn)");
                    }}
                    onPress={() => {
                      console.log("🎮 Add CPU Player button PRESSED (onPress)");
                      console.log("🎮 Current state - showCPUOptions:", showCPUOptions);
                      console.log("🎮 Available names:", getAvailableCPUNames());
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setShowCPUOptions(true);
                      console.log("🎮 setShowCPUOptions(true) called");
                    }}
                    className="bg-blue-100 py-3 px-4 rounded-lg mt-2 active:bg-blue-200"
                    style={{ minHeight: 44 }}
                    testID="add-cpu-button"
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text className="text-blue-600 text-center font-medium text-sm">
                      + Add CPU Player
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>

          {/* Game Rules */}
          <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
            <Text className="text-lg font-bold text-gray-800 mb-4">
              How to Play
            </Text>
            <Text className="text-gray-700 leading-6">
              1. Each player has {formatTime(timeLimit)} total{"\n"}
              2. All players with time press "Hold" to start rounds{"\n"}
              3. Hold the big button as long as you dare{"\n"}
              4. Last player holding wins the round (1 point){"\n"}
              5. Your holding time is deducted from your total{"\n"}
              6. When your time runs out, you can't play rounds{"\n"}
              7. Game ends when all but one run out of time OR all rounds played{"\n"}
              8. Player with most points wins (even if out of time!)
            </Text>
          </View>

          {/* Action Buttons */}
          <View className="space-y-3">
            {isHost ? (
              <Pressable
                onPress={handleStartGame}
                className={cn(
                  "py-4 rounded-lg",
                  players.length >= 2
                    ? "bg-green-600"
                    : "bg-gray-400"
                )}
                disabled={players.length < 2}
              >
                <Text className="text-white font-semibold text-center text-lg">
                  Start Game
                </Text>
              </Pressable>
            ) : (
              <View className="bg-yellow-50 p-4 rounded-lg">
                <Text className="text-yellow-800 text-center font-medium">
                  Waiting for host to start the game...
                </Text>
              </View>
            )}

            <Pressable
              onPress={() => {
                console.log("🎮 Leave Game button pressed");
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setShowLeaveModal(true);
              }}
              className="bg-red-600 py-3 rounded-lg active:bg-red-700"
              style={{ minHeight: 44 }}
            >
              <Text className="text-white font-semibold text-center">
                Leave Game
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
      
      {/* Modals for Lobby Screen */}
      <LeaveGameModal
        visible={showLeaveModal}
        onConfirm={() => {
          console.log("🚪 Resetting game and leaving");
          resetGame();
          setShowLeaveModal(false);
        }}
        onCancel={() => {
          console.log("🚪 Leave game cancelled");
          setShowLeaveModal(false);
        }}
        isInGame={false}
      />
      
      <CPUSelectionModal
        visible={showCPUOptions}
        onClose={() => {
          console.log("🤖 CPU Selection Modal closed");
          setShowCPUOptions(false);
        }}
        onSelectCPU={handleAddCPU}
        availableNames={getAvailableCPUNames()}
      />
      
      <ErrorModal
        visible={showError}
        title={errorTitle}
        message={errorMessage}
        onClose={() => setShowError(false)}
      />
      
      <SuccessModal
        visible={showSuccess}
        title={successTitle}
        message={successMessage}
        onClose={() => setShowSuccess(false)}
      />
      </>
    );
  }

  // Main menu
  return (
    <>
    <ScrollView className="flex-1 bg-gray-100" contentInsetAdjustmentBehavior="automatic">
      <View className="p-4 pt-16">
        {/* Header */}
        <View className="bg-white rounded-xl p-6 mb-6 shadow-sm items-center">
          <Ionicons name="timer" size={64} color="#6366f1" />
          <Text className="text-3xl font-bold text-gray-800 mt-4">
            Time Battle
          </Text>
          <Text className="text-gray-600 text-center mt-2">
            Strategic timing game for 2-8 players
          </Text>
          
          <Pressable
            onPress={() => setShowInstructions(true)}
            className="flex-row items-center bg-blue-100 px-4 py-2 rounded-lg mt-4"
          >
            <Ionicons name="help-circle" size={20} color="#3B82F6" />
            <Text className="text-blue-600 font-medium ml-2">
              How to Play
            </Text>
          </Pressable>
        </View>

        {/* Player Name Input */}
        <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
          <Text className="text-lg font-bold text-gray-800 mb-4">
            Enter Your Name
          </Text>
          <TextInput
            className="border border-gray-300 rounded-lg px-4 py-3"
            placeholder="Your name"
            value={playerName}
            onChangeText={setPlayerName}
            maxLength={20}
          />
        </View>

        {!showJoinForm ? (
          <>
            {/* Create Game */}
            <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
              <Text className="text-lg font-bold text-gray-800 mb-4">
                Create New Game
              </Text>
              
              <Text className="text-gray-700 font-medium mb-2">
                Time Limit per Player:
              </Text>
              <View className="flex-row flex-wrap mb-4">
                {[5, 10, 15, 20].map((time) => (
                  <Pressable
                    key={time}
                    onPress={() => setSelectedTimeLimit(time as 5 | 10 | 15 | 20)}
                    className={cn(
                      "mr-2 mb-2 px-4 py-2 rounded-lg border",
                      selectedTimeLimit === time
                        ? "bg-indigo-600 border-indigo-600"
                        : "bg-white border-gray-300"
                    )}
                  >
                    <Text className={cn(
                      "font-medium text-center",
                      selectedTimeLimit === time ? "text-white" : "text-gray-700"
                    )}>
                      {time} min
                    </Text>
                    <Text className={cn(
                      "text-xs text-center mt-1",
                      selectedTimeLimit === time ? "text-blue-100" : "text-gray-500"
                    )}>
                      {getMaxRoundsForTimeLimit(time as 5 | 10 | 15 | 20)} rounds
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                onPress={handleCreateGame}
                className="bg-indigo-600 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold text-center text-lg">
                  Create Game
                </Text>
              </Pressable>
            </View>

            {/* Join Game */}
            <View className="bg-white rounded-xl p-6 shadow-sm">
              <Text className="text-lg font-bold text-gray-800 mb-4">
                Join Existing Game
              </Text>
              <Pressable
                onPress={() => setShowJoinForm(true)}
                className="bg-green-600 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold text-center text-lg">
                  Join Game
                </Text>
              </Pressable>
            </View>
          </>
        ) : (
          <View className="bg-white rounded-xl p-6 shadow-sm">
            <Text className="text-lg font-bold text-gray-800 mb-4">
              Join Game
            </Text>
            
            <Text className="text-gray-700 font-medium mb-2">
              Game Code:
            </Text>
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3 mb-4"
              placeholder="Enter 6-letter code"
              value={joinCode}
              onChangeText={(text) => setJoinCode(text.toUpperCase())}
              maxLength={6}
              autoCapitalize="characters"
            />

            <View className="flex-row space-x-3">
              <Pressable
                onPress={() => setShowJoinForm(false)}
                className="flex-1 bg-gray-400 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold text-center">
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleJoinGame}
                className="flex-1 bg-green-600 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold text-center">
                  Join
                </Text>
              </Pressable>
            </View>
          </View>
        )}

      </View>
    </ScrollView>
    
    {/* Modals for Main Menu */}
        {/* Instructions Modal */}
        <InstructionsModal
          visible={showInstructions}
          onClose={() => setShowInstructions(false)}
        />

        {/* Leave Game Modal */}
        <LeaveGameModal
          visible={showLeaveModal}
          onConfirm={() => {
            console.log("🚪 Resetting game and leaving");
            resetGame();
            setShowLeaveModal(false);
          }}
          onCancel={() => {
            console.log("🚪 Leave game cancelled");
            setShowLeaveModal(false);
          }}
          isInGame={false}
        />

        {/* Error Modal */}
        <ErrorModal
          visible={showError}
          title={errorTitle}
          message={errorMessage}
          onClose={() => setShowError(false)}
        />

        {/* Success Modal */}
        <SuccessModal
          visible={showSuccess}
          title={successTitle}
          message={successMessage}
          onClose={() => setShowSuccess(false)}
        />

        {/* CPU Selection Modal */}
        <CPUSelectionModal
          visible={showCPUOptions}
          onClose={() => {
            console.log("🤖 CPU Selection Modal closed");
            setShowCPUOptions(false);
          }}
          onSelectCPU={handleAddCPU}
          availableNames={getAvailableCPUNames()}
        />
    </>
  );
};

export default LobbyScreen;