import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../state/gameStore';
import { cn } from '../utils/cn';
import ResultsModal from '../components/ResultsModal';

const AuctionScreen = () => {
  const {
    players,
    currentAuction,
    auctionTimeLeft,
    isAuctionActive,
    bids,
    highestBid,
    placeBid,
    endAuction,
    startAuction,
    setGamePhase,
    gamePhase
  } = useGameStore();

  const [selectedPlayer, setSelectedPlayer] = useState<string>('');
  const [bidAmount, setBidAmount] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState(auctionTimeLeft);
  const [showResults, setShowResults] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (isAuctionActive && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            endAuction();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isAuctionActive, timeLeft, endAuction]);

  // Show results modal when auction ends
  useEffect(() => {
    if (gamePhase === 'results') {
      setShowResults(true);
    }
  }, [gamePhase]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlaceBid = () => {
    if (!selectedPlayer || bidAmount <= 0) {
      Alert.alert('Error', 'Please select a player and enter a valid bid amount');
      return;
    }

    const player = players.find(p => p.id === selectedPlayer);
    if (!player) return;

    if (bidAmount > player.remainingTime) {
      Alert.alert('Error', `${player.name} only has ${formatTime(player.remainingTime)} remaining`);
      return;
    }

    if (highestBid && bidAmount <= highestBid.timeAmount) {
      Alert.alert('Error', `Bid must be higher than current highest bid of ${formatTime(highestBid.timeAmount)}`);
      return;
    }

    placeBid(selectedPlayer, bidAmount);
    setBidAmount(0);
  };

  const handleStartNewAuction = () => {
    startAuction();
    setTimeLeft(60);
    setShowResults(false);
  };

  const handleCloseResults = () => {
    setShowResults(false);
    setGamePhase('setup');
  };

  const getBidPresets = (playerTime: number) => {
    return [
      Math.min(30, Math.floor(playerTime * 0.1)),  // 10% or 30 seconds
      Math.min(60, Math.floor(playerTime * 0.2)),  // 20% or 1 minute
      Math.min(120, Math.floor(playerTime * 0.3)), // 30% or 2 minutes
      Math.min(300, Math.floor(playerTime * 0.5))  // 50% or 5 minutes
    ].filter(time => time > 0);
  };

  if (!currentAuction && !isAuctionActive) {
    return (
      <View className="flex-1 bg-gray-100 px-4 py-6">
        <View className="flex-1 justify-center items-center">
          <Ionicons name="trophy" size={64} color="#6366f1" />
          <Text className="text-2xl font-bold text-gray-800 mt-4 text-center">
            Time Auction
          </Text>
          <Text className="text-gray-600 mt-2 text-center">
            Ready to start an auction?
          </Text>
          <Pressable
            onPress={handleStartNewAuction}
            className="bg-indigo-600 px-8 py-3 rounded-lg mt-6"
          >
            <Text className="text-white font-semibold text-lg">Start Auction</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-100">
      {/* Auction Item Display */}
      {currentAuction && (
        <View className="bg-white m-4 rounded-xl p-6 shadow-sm">
          <View className="flex-row items-center mb-4">
            <View className="bg-indigo-100 p-3 rounded-full mr-4">
              <Ionicons 
                name={currentAuction.icon as any} 
                size={24} 
                color="#6366f1" 
              />
            </View>
            <View className="flex-1">
              <Text className="text-xl font-bold text-gray-800">
                {currentAuction.title}
              </Text>
              <Text className="text-gray-600 mt-1">
                {currentAuction.description}
              </Text>
            </View>
          </View>
          
          {/* Timer */}
          <View className="bg-red-50 p-4 rounded-lg">
            <Text className="text-center text-2xl font-bold text-red-600">
              {formatTime(timeLeft)}
            </Text>
            <Text className="text-center text-red-500 mt-1">
              Time Remaining
            </Text>
          </View>
        </View>
      )}

      {/* Highest Bid Display */}
      {highestBid && (
        <View className="bg-yellow-50 mx-4 mb-4 p-4 rounded-lg border border-yellow-200">
          <Text className="text-center font-semibold text-yellow-800">
            Highest Bid: {formatTime(highestBid.timeAmount)}
          </Text>
          <Text className="text-center text-yellow-600">
            by {highestBid.playerName}
          </Text>
        </View>
      )}

      {/* Player Selection & Bidding */}
      {isAuctionActive && (
        <View className="bg-white mx-4 mb-4 rounded-xl p-6 shadow-sm">
          <Text className="text-lg font-bold text-gray-800 mb-4">
            Place Your Bid
          </Text>
          
          {/* Player Selection */}
          <Text className="text-gray-700 font-medium mb-2">Select Player:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            {players.filter(p => p.isActive && p.remainingTime > 0).map((player) => (
              <Pressable
                key={player.id}
                onPress={() => setSelectedPlayer(player.id)}
                className={cn(
                  "mr-3 p-3 rounded-lg border-2",
                  selectedPlayer === player.id 
                    ? "border-indigo-500 bg-indigo-50" 
                    : "border-gray-200 bg-white"
                )}
              >
                <View className="items-center">
                  <View 
                    className="w-4 h-4 rounded-full mb-1"
                    style={{ backgroundColor: player.color }}
                  />
                  <Text className={cn(
                    "font-medium",
                    selectedPlayer === player.id ? "text-indigo-700" : "text-gray-700"
                  )}>
                    {player.name}
                  </Text>
                  <Text className="text-xs text-gray-500">
                    {formatTime(player.remainingTime)}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>

          {/* Bid Amount Presets */}
          {selectedPlayer && (
            <>
              <Text className="text-gray-700 font-medium mb-2">Quick Bid:</Text>
              <View className="flex-row flex-wrap mb-4">
                {getBidPresets(players.find(p => p.id === selectedPlayer)?.remainingTime || 0)
                  .map((preset) => (
                  <Pressable
                    key={preset}
                    onPress={() => setBidAmount(preset)}
                    className={cn(
                      "mr-2 mb-2 px-4 py-2 rounded-lg border",
                      bidAmount === preset
                        ? "bg-indigo-600 border-indigo-600"
                        : "bg-white border-gray-300"
                    )}
                  >
                    <Text className={cn(
                      "font-medium",
                      bidAmount === preset ? "text-white" : "text-gray-700"
                    )}>
                      {formatTime(preset)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Custom Bid Input */}
              <Text className="text-gray-700 font-medium mb-2">
                Custom Bid (seconds):
              </Text>
              <View className="flex-row mb-4">
                <Pressable
                  onPress={() => setBidAmount(Math.max(0, bidAmount - 10))}
                  className="bg-gray-200 px-4 py-2 rounded-l-lg"
                >
                  <Text className="font-bold text-gray-700">-</Text>
                </Pressable>
                <View className="bg-gray-50 px-4 py-2 flex-1 items-center border-t border-b border-gray-200">
                  <Text className="font-medium text-gray-800">
                    {formatTime(bidAmount)}
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    const player = players.find(p => p.id === selectedPlayer);
                    if (player) {
                      setBidAmount(Math.min(player.remainingTime, bidAmount + 10));
                    }
                  }}
                  className="bg-gray-200 px-4 py-2 rounded-r-lg"
                >
                  <Text className="font-bold text-gray-700">+</Text>
                </Pressable>
              </View>

              {/* Place Bid Button */}
              <Pressable
                onPress={handlePlaceBid}
                className="bg-indigo-600 py-3 rounded-lg"
                disabled={bidAmount <= 0}
              >
                <Text className="text-white font-semibold text-center text-lg">
                  Place Bid
                </Text>
              </Pressable>
            </>
          )}
        </View>
      )}

      {/* Recent Bids */}
      {bids.length > 0 && (
        <View className="bg-white mx-4 mb-4 rounded-xl p-6 shadow-sm">
          <Text className="text-lg font-bold text-gray-800 mb-4">
            Recent Bids
          </Text>
          {bids.slice(-5).reverse().map((bid, index) => (
            <View key={`${bid.playerId}-${bid.timestamp}`} className="flex-row justify-between items-center py-2">
              <Text className="text-gray-700">{bid.playerName}</Text>
              <Text className="font-semibold text-indigo-600">
                {formatTime(bid.timeAmount)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* End Auction Button */}
      {isAuctionActive && (
        <View className="mx-4 mb-6">
          <Pressable
            onPress={endAuction}
            className="bg-red-600 py-3 rounded-lg"
          >
            <Text className="text-white font-semibold text-center text-lg">
              End Auction Now
            </Text>
          </Pressable>
        </View>
      )}

      {/* Results Modal */}
      <ResultsModal
        visible={showResults}
        onClose={handleCloseResults}
        onStartNext={handleStartNewAuction}
      />
    </ScrollView>
  );
};

export default AuctionScreen;