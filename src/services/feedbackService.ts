import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { Platform } from 'react-native';

class FeedbackService {
  private bellSound: Audio.Sound | null = null;
  private isAudioLoaded = false;
  private isInitialized = false;

  // Initialize the feedback service
  async initialize() {
    if (this.isInitialized) return;

    try {
      // Set audio mode for better mobile experience
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        playsInSilentModeIOS: true, // Play sound even when device is on silent
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      // Preload the bell sound
      await this.loadBellSound();
      
      this.isInitialized = true;
      console.log('🔊 Feedback service initialized successfully');
    } catch (error) {
      console.warn('⚠️ Failed to initialize feedback service:', error);
      // Continue without audio - haptics will still work
    }
  }

  // Load the bell sound file
  private async loadBellSound() {
    try {
      // Skip loading audio - using placeholder file
      console.log('🔇 Bell sound file is a placeholder, using haptics only');
      this.isAudioLoaded = false;
      return;
      
      /* Disabled until actual sound file is added
      if (this.bellSound) {
        await this.bellSound.unloadAsync();
      }

      // Try to load the bell sound file
      let soundAsset;
      try {
        soundAsset = require('../../assets/sounds/round-end-bell.mp3');
      } catch (requireError) {
        console.log('📁 Bell sound file not found, skipping audio feedback');
        this.isAudioLoaded = false;
        return;
      }

      const { sound } = await Audio.Sound.createAsync(
        soundAsset,
        {
          shouldPlay: false,
          isLooping: false,
          volume: 0.8, // 80% volume
        }
      );

      this.bellSound = sound;
      this.isAudioLoaded = true;
      console.log('🔔 Bell sound loaded successfully');
      */
    } catch (error) {
      console.warn('⚠️ Could not load bell sound:', error);
      // Gracefully handle missing audio file
      this.isAudioLoaded = false;
    }
  }

  // Play the bell sound
  private async playBellSound() {
    if (!this.isAudioLoaded || !this.bellSound) {
      console.log('🔇 Bell sound not available, skipping audio feedback');
      return;
    }

    try {
      // Reset sound to beginning and play
      await this.bellSound.setPositionAsync(0);
      await this.bellSound.playAsync();
      console.log('🔔 Bell sound played');
    } catch (error) {
      console.warn('⚠️ Failed to play bell sound:', error);
    }
  }

  // Trigger strong vibration
  private async triggerStrongVibration() {
    try {
      // Use the strongest available haptic feedback
      if (Platform.OS === 'ios') {
        // iOS supports different impact styles
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        console.log('📳 Strong vibration triggered (iOS Heavy)');
      } else if (Platform.OS === 'android') {
        // Android - try heavy first, fallback to medium
        try {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          console.log('📳 Strong vibration triggered (Android Heavy)');
        } catch (error) {
          // Fallback to medium if heavy is not supported
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          console.log('📳 Medium vibration triggered (Android fallback)');
        }
      } else {
        // Web or other platforms - use basic notification
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        console.log('📳 Notification haptic triggered (Web/Other)');
      }
    } catch (error) {
      console.warn('⚠️ Haptic feedback not available:', error);
      // Device doesn't support haptics - that's okay
    }
  }

  // Main function: Play round end feedback (vibration + sound)
  async playRoundEndFeedback() {
    console.log('🎉 Playing round end feedback...');

    // Initialize if not already done
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Trigger both feedback types simultaneously for immediate response
    const feedbackPromises = [
      this.triggerStrongVibration(),
      this.playBellSound(),
    ];

    try {
      // Use Promise.allSettled to ensure both attempts are made even if one fails
      const results = await Promise.allSettled(feedbackPromises);
      
      const vibrationResult = results[0];
      const soundResult = results[1];
      
      if (vibrationResult.status === 'fulfilled' && soundResult.status === 'fulfilled') {
        console.log('✅ Round end feedback completed successfully');
      } else {
        console.log('⚠️ Round end feedback partially completed:', {
          vibration: vibrationResult.status,
          sound: soundResult.status
        });
      }
    } catch (error) {
      console.warn('⚠️ Round end feedback failed:', error);
      // Don't throw - we want the game to continue regardless
    }
  }

  // Additional feedback for other game events
  async playButtonPressFeedback() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // Silently fail - not critical
    }
  }

  async playButtonReleaseFeedback() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      // Silently fail - not critical
    }
  }

  async playGameStartFeedback() {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      // Silently fail - not critical
    }
  }

  async playErrorFeedback() {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch (error) {
      // Silently fail - not critical
    }
  }

  // Cleanup resources
  async cleanup() {
    try {
      if (this.bellSound) {
        await this.bellSound.unloadAsync();
        this.bellSound = null;
      }
      this.isAudioLoaded = false;
      this.isInitialized = false;
      console.log('🧹 Feedback service cleaned up');
    } catch (error) {
      console.warn('⚠️ Error during feedback service cleanup:', error);
    }
  }

  // Check if feedback is available
  get isAvailable() {
    return this.isInitialized;
  }

  get hasAudio() {
    return this.isAudioLoaded;
  }

  // Test function for debugging
  async testFeedback() {
    console.log('🧪 Testing feedback service...');
    console.log('📊 Service status:', {
      initialized: this.isInitialized,
      hasAudio: this.isAudioLoaded,
      platform: Platform.OS
    });
    
    await this.playRoundEndFeedback();
  }
}

// Export singleton instance
export const feedbackService = new FeedbackService();

// Initialize on import (non-blocking)
feedbackService.initialize().catch(error => {
  console.warn('⚠️ Failed to auto-initialize feedback service:', error);
});