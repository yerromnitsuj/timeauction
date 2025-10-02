# Time Auction

A React Native mobile application built with Expo that implements an auction-based time management game.

## Features

- **Auction System**: Bid on time slots in a competitive auction format
- **AI Integration**: Multiple AI providers (OpenAI, Anthropic, Grok) for enhanced gameplay
- **Multiplayer Support**: Real-time multiplayer functionality with demo players
- **Game History**: Track and review past auction sessions
- **Modern UI**: Built with React Native, NativeWind (Tailwind CSS), and modern navigation

## Tech Stack

- **Framework**: React Native with Expo
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **State Management**: Zustand
- **Navigation**: React Navigation
- **AI Services**: OpenAI, Anthropic, Grok APIs
- **Audio**: Expo AV for sound effects
- **Storage**: AsyncStorage and MMKV

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development) or Android Studio (for Android development)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yerromnitsuj/timeauction.git
   cd timeauction
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Run on your preferred platform:
   - iOS: `npm run ios`
   - Android: `npm run android`
   - Web: `npm run web`

## Project Structure

```
src/
├── api/           # API integrations (OpenAI, Anthropic, Grok)
├── components/    # Reusable UI components
├── navigation/    # App navigation configuration
├── screens/       # Main app screens
├── services/      # Business logic services
├── state/         # Zustand store configurations
├── types/         # TypeScript type definitions
└── utils/         # Utility functions
```

## Environment Setup

Create a `.env` file in the root directory with your API keys:

```
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
GROK_API_KEY=your_grok_key
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built with Expo and React Native
- UI components styled with NativeWind
- AI integrations with OpenAI, Anthropic, and Grok APIs