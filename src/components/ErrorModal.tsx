import React from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ErrorModalProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

const ErrorModal: React.FC<ErrorModalProps> = ({ 
  visible, 
  title, 
  message, 
  onClose 
}) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center p-4">
        <View 
          className="bg-white rounded-2xl w-full max-w-sm"
          style={{ 
            marginTop: Math.max(insets.top, 20),
            marginBottom: Math.max(insets.bottom, 20)
          }}
        >
          <View className="p-6">
            {/* Error Icon */}
            <View className="items-center mb-4">
              <View className="w-16 h-16 bg-red-100 rounded-full justify-center items-center mb-3">
                <Ionicons name="alert-circle" size={32} color="#DC2626" />
              </View>
              <Text className="text-xl font-bold text-gray-800 text-center">
                {title}
              </Text>
            </View>

            {/* Error Message */}
            <View className="mb-6">
              <Text className="text-gray-700 text-center leading-6">
                {message}
              </Text>
            </View>

            {/* OK Button */}
            <Pressable
              onPress={onClose}
              className="bg-indigo-600 py-3 rounded-lg"
            >
              <Text className="text-white font-semibold text-center text-lg">
                OK
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ErrorModal;