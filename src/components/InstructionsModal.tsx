import React from 'react';
import { View, Text, Pressable, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface InstructionsModalProps {
  visible: boolean;
  onClose: () => void;
}

const InstructionsModal: React.FC<InstructionsModalProps> = ({ visible, onClose }) => {
  const insets = useSafeAreaInsets();
  
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center p-4">
        <View 
          className="bg-white rounded-2xl w-full max-w-lg flex-1 max-h-4/5"
          style={{ 
            marginTop: Math.max(insets.top, 20),
            marginBottom: Math.max(insets.bottom, 20)
          }}
        >
          <View className="flex-row items-center justify-between p-6 pb-4">
            <Text className="text-2xl font-bold text-gray-800">
              How to Play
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
            <View className="space-y-3">
              {/* Game Overview */}
              <View>
                <Text className="text-lg font-bold text-gray-800 mb-1">
                  🎯 Goal
                </Text>
                <Text className="text-gray-700 leading-5">
                  Be the last player standing with the most points when all others run out of time!
                </Text>
              </View>

              {/* Setup */}
              <View>
                <Text className="text-lg font-bold text-gray-800 mb-1">
                  🚀 Setup
                </Text>
                <Text className="text-gray-700 leading-5">
                  • Each player gets a time limit (5-20 minutes){"\n"}
                  • 2-8 players join using the same game code{"\n"}
                  • Each player uses their own phone
                </Text>
              </View>

              {/* Gameplay */}
              <View>
                <Text className="text-lg font-bold text-gray-800 mb-1">
                  🎮 How Each Round Works
                </Text>
                <View className="bg-blue-50 p-3 rounded-lg">
                  <Text className="text-blue-800 font-semibold mb-1">Step 1: Get Ready</Text>
                  <Text className="text-blue-700 mb-2 text-sm">
                    All players tap "Ready" to start the round
                  </Text>
                  
                  <Text className="text-blue-800 font-semibold mb-1">Step 2: Hold the Button</Text>
                  <Text className="text-blue-700 mb-2 text-sm">
                    • Press and hold the big button{"\n"}
                    • Your time decreases while holding{"\n"}
                    • No one can see what others are doing
                  </Text>
                  
                  <Text className="text-blue-800 font-semibold mb-1">Step 3: Strategic Release</Text>
                  <Text className="text-blue-700 text-sm">
                    • Let go when you think you should{"\n"}
                    • The LAST player to let go wins the round{"\n"}
                    • Winner gets +1 point
                  </Text>
                </View>
              </View>

              {/* Strategy */}
              <View>
                <Text className="text-lg font-bold text-gray-800 mb-1">
                  🧠 Strategy Tips
                </Text>
                <Text className="text-gray-700 leading-5 text-sm">
                  • Hold longer to increase your chances of winning{"\n"}
                  • But don't waste all your time early!{"\n"}
                  • Balance risk vs. reward each round{"\n"}
                  • Watch your remaining time carefully
                </Text>
              </View>

              {/* Winning */}
              <View>
                <Text className="text-lg font-bold text-gray-800 mb-1">
                  🏆 How to Win
                </Text>
                <View className="bg-green-50 p-3 rounded-lg">
                  <Text className="text-green-700 leading-5 text-sm">
                    • Players who run out of time can't play rounds, but keep their points{"\n"}
                    • Game ends when all but one player runs out of time{"\n"}
                    • The player with the most points wins!
                  </Text>
                </View>
              </View>

              {/* Example */}
              <View>
                <Text className="text-lg font-bold text-gray-800 mb-1">
                  💡 Example Round
                </Text>
                <View className="bg-gray-50 p-3 rounded-lg">
                  <Text className="text-gray-700 leading-5 text-sm">
                    Round starts → Alice holds 10s → Bob holds 15s → Alice lets go → Charlie holds 20s → Bob lets go → Charlie wins +1 point!
                  </Text>
                </View>
              </View>
            </View>
            {/* Button inside ScrollView for better accessibility */}
            <Pressable
              onPress={onClose}
              className="bg-indigo-600 py-3 rounded-lg mt-4"
            >
              <Text className="text-white font-semibold text-center text-lg">
                Got It!
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default InstructionsModal;