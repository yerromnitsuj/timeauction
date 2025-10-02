import React from 'react';
import { View, Text, Pressable, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Updated: Removed CPU personality descriptions for mystery gameplay

interface CPUSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectCPU: (personality: string) => void;
  availableNames: string[];
}

const CPU_PERSONALITIES = [
  {
    type: 'aggressive',
    name: 'Aggressive',
    icon: 'flash',
    color: '#DC2626',
    examples: ['Alex', 'Riley']
  },
  {
    type: 'conservative',
    name: 'Conservative', 
    icon: 'shield',
    color: '#059669',
    examples: ['Jordan', 'Morgan', 'Avery']
  },
  {
    type: 'adaptive',
    name: 'Adaptive',
    icon: 'bulb',
    color: '#2563EB',
    examples: ['Casey', 'Taylor', 'Quinn']
  },
  {
    type: 'unpredictable',
    name: 'Unpredictable',
    icon: 'shuffle',
    color: '#7C3AED',
    examples: ['Cameron', 'Sage']
  }
];

const CPUSelectionModal: React.FC<CPUSelectionModalProps> = ({ 
  visible, 
  onClose, 
  onSelectCPU,
  availableNames
}) => {
  const insets = useSafeAreaInsets();

  const getAvailablePersonality = (personalityType: string) => {
    const personality = CPU_PERSONALITIES.find(p => p.type === personalityType);
    if (!personality) return null;
    
    const availableName = personality.examples.find(name => availableNames.includes(name));
    return availableName ? { ...personality, availableName } : null;
  };

  const getRandomAvailableName = () => {
    if (availableNames.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * availableNames.length);
    return availableNames[randomIndex];
  };

  console.log("🤖 CPUSelectionModal render - visible:", visible);
  
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center p-4" style={{ zIndex: 1000 }}>
        <View 
          className="bg-white rounded-2xl w-full max-w-lg flex-1 max-h-4/5"
          style={{ 
            marginTop: Math.max(insets.top, 20),
            marginBottom: Math.max(insets.bottom, 20)
          }}
        >
          <View className="flex-row items-center justify-between p-6 pb-4">
            <Text className="text-2xl font-bold text-gray-800">
              Add CPU Player
            </Text>
            <Pressable onPress={onClose} className="p-2">
              <Ionicons name="close" size={24} color="#6B7280" />
            </Pressable>
          </View>

          <ScrollView 
            showsVerticalScrollIndicator={false}
            className="flex-1 px-6"
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            <Text className="text-gray-600 mb-4 text-center">
              Choose a CPU player personality:
            </Text>

            <View className="space-y-3">
              {/* Random CPU Button */}
              <Pressable
                onPress={() => {
                  const randomName = getRandomAvailableName();
                  console.log("🎲 Random CPU selected:", randomName);
                  if (randomName) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onSelectCPU(randomName);
                    onClose();
                  }
                }}
                disabled={availableNames.length === 0}
                className={`p-4 rounded-lg border-2 ${
                  availableNames.length === 0
                    ? 'bg-gray-100 border-gray-200' 
                    : 'bg-gradient-to-r from-purple-500 to-pink-500 border-purple-400 active:border-purple-600'
                }`}
                style={{ minHeight: 80, backgroundColor: availableNames.length > 0 ? '#A855F7' : undefined }}
              >
                <View className="flex-row items-center mb-2">
                  <View 
                    className="w-10 h-10 rounded-full justify-center items-center mr-3"
                    style={{ backgroundColor: availableNames.length === 0 ? '#9CA3AF' : '#FDF4FF' }}
                  >
                    <Ionicons 
                      name="dice" 
                      size={20} 
                      color={availableNames.length === 0 ? '#9CA3AF' : '#A855F7'} 
                    />
                  </View>
                  <View className="flex-1">
                    <Text className={`text-lg font-bold ${availableNames.length === 0 ? 'text-gray-400' : 'text-white'}`}>
                      Random
                    </Text>
                  </View>
                  {availableNames.length === 0 && (
                    <Text className="text-gray-400 text-sm">
                      Unavailable
                    </Text>
                  )}
                </View>
              </Pressable>

              {/* Existing personality options */}
              {CPU_PERSONALITIES.map((personality) => {
                const available = getAvailablePersonality(personality.type);
                const isDisabled = !available;
                
                return (
                  <Pressable
                    key={personality.type}
                    onPress={() => {
                      console.log("🤖 CPU personality selected:", personality.type, available?.availableName);
                      if (available) {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        onSelectCPU(available.availableName);
                        onClose();
                      }
                    }}
                    disabled={isDisabled}
                    className={`p-4 rounded-lg border-2 ${
                      isDisabled 
                        ? 'bg-gray-100 border-gray-200' 
                        : 'bg-white border-gray-200 active:border-indigo-300'
                    }`}
                    style={{ minHeight: 80 }}
                  >
                    <View className="flex-row items-center mb-2">
                      <View 
                        className="w-10 h-10 rounded-full justify-center items-center mr-3"
                        style={{ backgroundColor: isDisabled ? '#9CA3AF' : personality.color + '20' }}
                      >
                        <Ionicons 
                          name={personality.icon as any} 
                          size={20} 
                          color={isDisabled ? '#9CA3AF' : personality.color} 
                        />
                      </View>
                      <View className="flex-1">
                        <Text className={`text-lg font-bold ${isDisabled ? 'text-gray-400' : 'text-gray-800'}`}>
                          {personality.name}
                          {available && (
                            <Text className="text-sm font-normal text-indigo-600">
                              {' '}({available.availableName})
                            </Text>
                          )}
                        </Text>
                      </View>
                      {isDisabled && (
                        <Text className="text-gray-400 text-sm">
                          Unavailable
                        </Text>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View className="mt-6 p-4 bg-blue-50 rounded-lg">
              <Text className="text-blue-800 font-medium mb-2">
                💡 Pro Tip
              </Text>
              <Text className="text-blue-700 text-sm">
                Not sure which to pick? Try Random! Each personality type plays differently - mix them up to discover unique strategies.
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default CPUSelectionModal;