import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../state/gameStore';
import { cn } from '../utils/cn';

const PlayersScreen = () => {
  const { players, addPlayer, removePlayer, resetGame, updatePlayerTime } = useGameStore();
  const [newPlayerName, setNewPlayerName] = useState('');

  const handleAddPlayer = () => {
    if (newPlayerName.trim().length === 0) {
      Alert.alert('Error', 'Please enter a player name');
      return;
    }
    
    if (players.some(p => p.name.toLowerCase() === newPlayerName.toLowerCase())) {
      Alert.alert('Error', 'A player with this name already exists');
      return;
    }

    if (players.length >= 8) {
      Alert.alert('Error', 'Maximum 8 players allowed');
      return;
    }

    addPlayer(newPlayerName.trim());
    setNewPlayerName('');
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  const adjustPlayerTime = (playerId: string, adjustment: number) => {
    updatePlayerTime(playerId, adjustment);
  };

  return (
    <ScrollView className="flex-1 bg-gray-100">
      <View className="p-4">
        {/* Header */}
        <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
          <Text className="text-2xl font-bold text-gray-800 mb-2">
            Player Management
          </Text>
          <Text className="text-gray-600">
            Add players and manage their remaining time
          </Text>
        </View>

        {/* Add New Player */}
        <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
          <Text className="text-lg font-bold text-gray-800 mb-4">
            Add New Player
          </Text>
          <View className="flex-row">
            <TextInput
              className="flex-1 border border-gray-300 rounded-lg px-4 py-3 mr-3"
              placeholder="Enter player name"
              value={newPlayerName}
              onChangeText={setNewPlayerName}
              onSubmitEditing={handleAddPlayer}
              maxLength={20}
            />
            <Pressable
              onPress={handleAddPlayer}
              className="bg-indigo-600 px-6 py-3 rounded-lg justify-center"
            >
              <Ionicons name="add" size={20} color="white" />
            </Pressable>
          </View>
          <Text className="text-gray-500 text-sm mt-2">
            {players.length}/8 players
          </Text>
        </View>

        {/* Players List */}
        <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
          <Text className="text-lg font-bold text-gray-800 mb-4">
            Current Players ({players.length})
          </Text>
          
          {players.length === 0 ? (
            <View className="items-center py-8">
              <Ionicons name="people-outline" size={48} color="#9CA3AF" />
              <Text className="text-gray-500 mt-2">No players added yet</Text>
            </View>
          ) : (
            players.map((player) => (
              <View
                key={player.id}
                className="flex-row items-center py-3 border-b border-gray-100 last:border-b-0"
              >
                {/* Player Info */}
                <View className="flex-1 flex-row items-center">
                  <View
                    className="w-8 h-8 rounded-full mr-3"
                    style={{ backgroundColor: player.color }}
                  />
                  <View className="flex-1">
                    <Text className="font-semibold text-gray-800">
                      {player.name}
                    </Text>
                    <Text className="text-gray-600">
                      Remaining: {formatTime(player.remainingTime)}
                    </Text>
                    <Text className="text-gray-500 text-sm">
                      Lost: {formatTime(player.totalTimeLost)}
                    </Text>
                  </View>
                </View>

                {/* Time Controls */}
                <View className="flex-row items-center">
                  <Pressable
                    onPress={() => adjustPlayerTime(player.id, -60)}
                    className="bg-red-100 p-2 rounded-lg mr-1"
                    disabled={player.remainingTime <= 0}
                  >
                    <Text className="text-red-600 font-bold">-1m</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => adjustPlayerTime(player.id, 60)}
                    className="bg-green-100 p-2 rounded-lg mr-3"
                  >
                    <Text className="text-green-600 font-bold">+1m</Text>
                  </Pressable>
                  
                  {/* Remove Player */}
                  <Pressable
                    onPress={() => {
                      Alert.alert(
                        'Remove Player',
                        `Are you sure you want to remove ${player.name}?`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          { 
                            text: 'Remove', 
                            style: 'destructive',
                            onPress: () => removePlayer(player.id)
                          }
                        ]
                      );
                    }}
                    className="bg-red-100 p-2 rounded-lg"
                  >
                    <Ionicons name="trash" size={16} color="#DC2626" />
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Game Stats */}
        {players.length > 0 && (
          <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
            <Text className="text-lg font-bold text-gray-800 mb-4">
              Game Statistics
            </Text>
            <View className="space-y-2">
              <View className="flex-row justify-between">
                <Text className="text-gray-600">Total Players:</Text>
                <Text className="font-semibold">{players.length}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-600">Active Players:</Text>
                <Text className="font-semibold">
                  {players.filter(p => p.remainingTime > 0).length}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-600">Total Time Remaining:</Text>
                <Text className="font-semibold">
                  {formatTime(players.reduce((sum, p) => sum + p.remainingTime, 0))}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-600">Total Time Lost:</Text>
                <Text className="font-semibold text-red-600">
                  {formatTime(players.reduce((sum, p) => sum + p.totalTimeLost, 0))}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Game Actions */}
        <View className="bg-white rounded-xl p-6 shadow-sm">
          <Text className="text-lg font-bold text-gray-800 mb-4">
            Game Actions
          </Text>
          
          <Pressable
            onPress={() => {
              Alert.alert(
                'Reset Game',
                'This will remove all players and reset the game. Are you sure?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { 
                    text: 'Reset', 
                    style: 'destructive',
                    onPress: resetGame
                  }
                ]
              );
            }}
            className="bg-red-600 py-3 rounded-lg mb-3"
          >
            <Text className="text-white font-semibold text-center">
              Reset Game
            </Text>
          </Pressable>

          <View className="bg-yellow-50 p-4 rounded-lg">
            <Text className="text-yellow-800 font-medium mb-1">
              Quick Start Tips:
            </Text>
            <Text className="text-yellow-700 text-sm">
              • Add 3-8 players for best experience{"\n"}
              • Each player starts with 60 minutes{"\n"}
              • Use time controls to adjust penalties{"\n"}
              • Players bid their remaining time for advantages
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default PlayersScreen;