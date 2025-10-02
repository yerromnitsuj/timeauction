import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../state/gameStore';
import { formatDistance } from 'date-fns';

const HistoryScreen = () => {
  const { auctionHistory, players } = useGameStore();

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  const getPlayerColor = (playerId: string) => {
    const player = players.find(p => p.id === playerId);
    return player?.color || '#6366f1';
  };

  const getItemTypeColor = (type: string) => {
    switch (type) {
      case 'advantage': return '#10B981';
      case 'immunity': return '#F59E0B';
      case 'penalty_avoid': return '#8B5CF6';
      case 'information': return '#3B82F6';
      default: return '#6B7280';
    }
  };

  const getItemTypeLabel = (type: string) => {
    switch (type) {
      case 'advantage': return 'Advantage';
      case 'immunity': return 'Immunity';
      case 'penalty_avoid': return 'Penalty Avoidance';
      case 'information': return 'Information';
      default: return 'Unknown';
    }
  };

  if (auctionHistory.length === 0) {
    return (
      <View className="flex-1 bg-gray-100">
        <View className="flex-1 justify-center items-center px-8">
          <Ionicons name="time-outline" size={64} color="#9CA3AF" />
          <Text className="text-xl font-bold text-gray-600 mt-4 text-center">
            No Auctions Yet
          </Text>
          <Text className="text-gray-500 mt-2 text-center">
            Start an auction to see the history here
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-100">
      <View className="p-4">
        {/* Header */}
        <View className="bg-white rounded-xl p-6 mb-4 shadow-sm">
          <Text className="text-2xl font-bold text-gray-800 mb-2">
            Auction History
          </Text>
          <Text className="text-gray-600">
            {auctionHistory.length} auction{auctionHistory.length !== 1 ? 's' : ''} completed
          </Text>
        </View>

        {/* History List */}
        {auctionHistory.map((entry, index) => (
          <View
            key={`${entry.item.id}-${entry.timestamp}`}
            className="bg-white rounded-xl p-6 mb-4 shadow-sm"
          >
            {/* Auction Number & Time */}
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-bold text-gray-800">
                Auction #{auctionHistory.length - index}
              </Text>
              <Text className="text-gray-500 text-sm">
                {formatDistance(new Date(entry.timestamp), new Date(), { addSuffix: true })}
              </Text>
            </View>

            {/* Item Info */}
            <View className="flex-row items-center mb-4">
              <View 
                className="p-3 rounded-full mr-4"
                style={{ backgroundColor: `${getItemTypeColor(entry.item.type)}20` }}
              >
                <Ionicons 
                  name={entry.item.icon as any} 
                  size={24} 
                  color={getItemTypeColor(entry.item.type)} 
                />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-semibold text-gray-800">
                  {entry.item.title}
                </Text>
                <Text className="text-gray-600 text-sm">
                  {entry.item.description}
                </Text>
                <View className="flex-row items-center mt-1">
                  <View 
                    className="px-2 py-1 rounded-md"
                    style={{ backgroundColor: `${getItemTypeColor(entry.item.type)}20` }}
                  >
                    <Text 
                      className="text-xs font-medium"
                      style={{ color: getItemTypeColor(entry.item.type) }}
                    >
                      {getItemTypeLabel(entry.item.type)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Winner Info */}
            <View className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View
                    className="w-6 h-6 rounded-full mr-3"
                    style={{ backgroundColor: getPlayerColor(entry.winner.id) }}
                  />
                  <View className="flex-1">
                    <Text className="font-bold text-green-800">
                      Winner: {entry.winner.name}
                    </Text>
                    <Text className="text-green-700 text-sm">
                      Won with bid of {formatTime(entry.winningBid)}
                    </Text>
                  </View>
                </View>
                <Ionicons name="trophy" size={24} color="#10B981" />
              </View>
            </View>
          </View>
        ))}

        {/* Summary Stats */}
        <View className="bg-white rounded-xl p-6 shadow-sm">
          <Text className="text-lg font-bold text-gray-800 mb-4">
            Summary Statistics
          </Text>
          
          {/* Total Time Spent */}
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-gray-600">Total Time Auctioned:</Text>
            <Text className="font-semibold text-red-600">
              {formatTime(auctionHistory.reduce((sum, entry) => sum + entry.winningBid, 0))}
            </Text>
          </View>

          {/* Most Active Players */}
          {(() => {
            const winCounts = auctionHistory.reduce((acc, entry) => {
              acc[entry.winner.name] = (acc[entry.winner.name] || 0) + 1;
              return acc;
            }, {} as Record<string, number>);

            const sortedWinners = Object.entries(winCounts)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 3);

            return sortedWinners.length > 0 && (
              <>
                <View className="mt-4 mb-2">
                  <Text className="font-semibold text-gray-700 mb-2">
                    Top Winners:
                  </Text>
                </View>
                {sortedWinners.map(([playerName, wins], index) => (
                  <View key={playerName} className="flex-row justify-between items-center mb-1">
                    <View className="flex-row items-center">
                      <Text className="text-gray-500 mr-2">#{index + 1}</Text>
                      <Text className="text-gray-700">{playerName}</Text>
                    </View>
                    <Text className="font-medium text-indigo-600">
                      {wins} win{wins !== 1 ? 's' : ''}
                    </Text>
                  </View>
                ))}
              </>
            );
          })()}

          {/* Item Types */}
          {(() => {
            const typeCounts = auctionHistory.reduce((acc, entry) => {
              acc[entry.item.type] = (acc[entry.item.type] || 0) + 1;
              return acc;
            }, {} as Record<string, number>);

            return Object.entries(typeCounts).length > 0 && (
              <>
                <View className="mt-4 mb-2">
                  <Text className="font-semibold text-gray-700 mb-2">
                    Items Auctioned:
                  </Text>
                </View>
                {Object.entries(typeCounts).map(([type, count]) => (
                  <View key={type} className="flex-row justify-between items-center mb-1">
                    <Text className="text-gray-700">
                      {getItemTypeLabel(type)}
                    </Text>
                    <Text className="font-medium" style={{ color: getItemTypeColor(type) }}>
                      {count}
                    </Text>
                  </View>
                ))}
              </>
            );
          })()}
        </View>
      </View>
    </ScrollView>
  );
};

export default HistoryScreen;