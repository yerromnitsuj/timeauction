import React from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../state/gameStore';

interface ResultsModalProps {
  visible: boolean;
  onClose: () => void;
  onStartNext: () => void;
}

const ResultsModal: React.FC<ResultsModalProps> = ({ visible, onClose, onStartNext }) => {
  const { auctionHistory, players } = useGameStore();
  
  const lastAuction = auctionHistory[auctionHistory.length - 1];
  
  if (!lastAuction) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const winnerPlayer = players.find(p => p.id === lastAuction.winner.id);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center p-4">
        <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
          {/* Celebration Header */}
          <View className="items-center mb-6">
            <View className="bg-yellow-100 p-4 rounded-full mb-3">
              <Ionicons name="trophy" size={32} color="#F59E0B" />
            </View>
            <Text className="text-2xl font-bold text-gray-800">
              Auction Won!
            </Text>
          </View>

          {/* Winner Info */}
          <View className="items-center mb-6">
            <View
              className="w-16 h-16 rounded-full mb-3"
              style={{ backgroundColor: winnerPlayer?.color || '#6366f1' }}
            />
            <Text className="text-xl font-bold text-gray-800">
              {lastAuction.winner.name}
            </Text>
            <Text className="text-gray-600">
              won with {formatTime(lastAuction.winningBid)}
            </Text>
          </View>

          {/* Item Won */}
          <View className="bg-gray-50 rounded-lg p-4 mb-6">
            <View className="flex-row items-center">
              <View className="bg-indigo-100 p-2 rounded-lg mr-3">
                <Ionicons 
                  name={lastAuction.item.icon as any} 
                  size={20} 
                  color="#6366f1" 
                />
              </View>
              <View className="flex-1">
                <Text className="font-bold text-gray-800">
                  {lastAuction.item.title}
                </Text>
                <Text className="text-gray-600 text-sm">
                  {lastAuction.item.description}
                </Text>
              </View>
            </View>
          </View>

          {/* Remaining Time */}
          {winnerPlayer && (
            <View className="bg-red-50 rounded-lg p-4 mb-6">
              <Text className="text-center text-red-700 font-medium">
                {lastAuction.winner.name} has {formatTime(winnerPlayer.remainingTime)} remaining
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View className="space-y-3">
            <Pressable
              onPress={onStartNext}
              className="bg-indigo-600 py-3 rounded-lg"
            >
              <Text className="text-white font-semibold text-center">
                Start Next Auction
              </Text>
            </Pressable>
            
            <Pressable
              onPress={onClose}
              className="bg-gray-200 py-3 rounded-lg"
            >
              <Text className="text-gray-700 font-semibold text-center">
                View Results
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ResultsModal;