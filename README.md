# ASCII Arcade

A cross-platform mobile game built with React Native + Expo featuring 4 addictive ASCII-based mini-games with local high score tracking.

## Games

### 1. Stack Tower
Tap to drop blocks and build the tallest tower possible.
- **Controls**: Tap anywhere to drop the moving block
- **Scoring**: Points based on block width + perfect stack bonuses
- **Difficulty**: Speed increases as you stack higher

### 2. Snake
Classic snake game with swipe controls.
- **Controls**: Swipe in any direction to change the snake's direction
- **Scoring**: 10 points per food eaten
- **Difficulty**: Snake speeds up as it grows longer

### 3. Endless Runner
Dodge obstacles and collect items in this infinite runner.
- **Controls**: Swipe left/right to change lanes
- **Scoring**: Distance traveled + 50 points per collectible
- **Difficulty**: Speed increases over time, more obstacles spawn

### 4. Falling Blocks
Tetris-style puzzle game with touch controls.
- **Controls**:
  - Tap to rotate piece
  - Swipe left/right to move piece
  - Swipe down for hard drop
- **Scoring**: 100 points per line cleared, 2x bonus for 4 lines (Tetris)
- **Difficulty**: Pieces fall faster as you level up

## Tech Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **Navigation**: expo-router (file-based routing)
- **Storage**: @react-native-async-storage/async-storage
- **Haptics**: expo-haptics
- **Gestures**: react-native-gesture-handler

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo Go app on your mobile device (for testing)

### Installation

```bash
# Navigate to project directory
cd ascii-arcade

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Running the App

After starting the dev server:

- **Physical Device**: Scan the QR code with Expo Go (Android) or Camera app (iOS)
- **iOS Simulator**: Press `i` in the terminal
- **Android Emulator**: Press `a` in the terminal
- **Web Browser**: Press `w` in the terminal

## Project Structure

```
ascii-arcade/
├── app/                    # Expo Router pages
│   ├── _layout.tsx         # Root layout with theme
│   ├── index.tsx           # Home menu screen
│   ├── stack-tower.tsx     # Stack Tower game
│   ├── endless-runner.tsx  # Endless Runner game
│   ├── snake.tsx           # Snake game
│   └── falling-blocks.tsx  # Tetris-style game
├── components/
│   ├── ASCIIText.tsx       # Styled monospace text
│   ├── GameEngine.tsx      # Game loop utilities
│   ├── ScoreBoard.tsx      # In-game score display
│   ├── GameOver.tsx        # Game over modal
│   └── HighScores.tsx      # High scores list
├── games/
│   ├── stack-tower/        # Game logic & rendering
│   ├── endless-runner/
│   ├── snake/
│   └── falling-blocks/
├── utils/
│   ├── storage.ts          # AsyncStorage helpers
│   ├── sounds.ts           # Haptic feedback
│   └── constants.ts        # Game constants & colors
├── hooks/
│   └── useHighScores.ts    # High score management
└── app.json                # Expo config
```

## Visual Design

The game features a retro ASCII aesthetic with:

- **Background**: Deep black (#0a0a0a)
- **Primary**: Matrix green (#00ff41)
- **Secondary**: Neon pink (#ff0080)
- **Accent**: Cyan (#00d4ff)
- **Glow effects** on active elements
- **Monospace font** throughout

## Building for Production

### Using EAS Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure the project
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

### Requirements for App Store Submission

- **iOS**: Apple Developer Account ($99/year)
- **Android**: Google Play Developer Account ($25 one-time)

## Features

- Local high score persistence
- Haptic feedback for game events
- Smooth 60fps animations
- Dark mode optimized
- Works on iOS and Android

## License

MIT
