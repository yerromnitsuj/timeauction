import React from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface LeaveGameModalProps {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isInGame?: boolean;
}

const LeaveGameModal: React.FC<LeaveGameModalProps> = ({ 
  visible, 
  onConfirm, 
  onCancel, 
  isInGame = false 
}) => {
  const insets = useSafeAreaInsets();

  console.log("🚪 LeaveGameModal render - visible:", visible);
  
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View className="flex-1 bg-black/50 justify-center items-center p-4" style={{ zIndex: 1000 }}>
        <View 
          className="bg-white rounded-2xl w-full max-w-sm"
          style={{ 
            marginTop: Math.max(insets.top, 20),
            marginBottom: Math.max(insets.bottom, 20)
          }}
        >
          <View className="p-6">
            {/* Warning Icon */}
            <View className="items-center mb-4">
              <View className="w-16 h-16 bg-red-100 rounded-full justify-center items-center mb-3">
                <Ionicons name="warning" size={32} color="#DC2626" />
              </View>
              <Text className="text-xl font-bold text-gray-800 text-center">
                Leave Game?
              </Text>
            </View>

            {/* Warning Message */}
            <View className="mb-6">
              <Text className="text-gray-700 text-center leading-6">
                {isInGame 
                  ? "Are you sure you want to leave this game? You'll lose your current progress and points."
                  : "Are you sure you want to leave this game?"
                }
              </Text>
              {isInGame && (
                <Text className="text-red-600 text-center text-sm mt-2 font-medium">
                  This action cannot be undone.
                </Text>
              )}
            </View>

            {/* Action Buttons */}
            <View className="space-y-3">
              <Pressable
                onPress={() => {
                  console.log("🚪 Leave Game confirmed");
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                  onConfirm();
                }}
                className="bg-red-600 py-3 rounded-lg active:bg-red-700"
                style={{ minHeight: 44 }}
              >
                <Text className="text-white font-semibold text-center text-lg">
                  Leave Game
                </Text>
              </Pressable>
              
              <Pressable
                onPress={() => {
                  console.log("🚪 Leave Game cancelled");
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onCancel();
                }}
                className="bg-gray-200 py-3 rounded-lg active:bg-gray-300"
                style={{ minHeight: 44 }}
              >
                <Text className="text-gray-800 font-semibold text-center text-lg">
                  Stay in Game
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default LeaveGameModal;