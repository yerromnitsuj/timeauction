import React, { useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTimeGameStore } from '../state/timeGameStore';
import LobbyScreen from '../screens/LobbyScreen';
import GameScreen from '../screens/GameScreen';

const Tab = createBottomTabNavigator();

const AppNavigator = () => {
  const { gamePhase, gameId } = useTimeGameStore();

  // Show game screen if in active game phases
  const showGameScreen = gameId && (
    gamePhase === 'waiting_for_all_holding' || 
    gamePhase === 'round_active' || 
    gamePhase === 'round_ended' || 
    gamePhase === 'game_finished'
  );

  if (showGameScreen) {
    return <GameScreen />;
  }

  // Show lobby for joining/creating games
  return <LobbyScreen onGameStart={() => {}} />;
};

export default AppNavigator;