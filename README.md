# SUP Paddler - Stand Up Paddle Tracking App

A React Native mobile app for Stand Up Paddle (SUP) enthusiasts to track their paddling routes with GPS, voice controls, and social sharing features.

## Features

✅ **Implemented Features:**
- **GPS Route Tracking**: Real-time location tracking with route visualization
- **Live Metrics**: Speed, distance, and duration tracking during sessions
- **Voice Control**: Basic voice commands for hands-free operation
- **Auto-Pause**: Automatic pause/resume based on speed thresholds
- **Route Storage**: Local storage of paddling sessions with AsyncStorage
- **Route Sharing**: Share route summaries via device sharing options
- **Settings Management**: Customizable voice control and auto-pause settings
- **Clean UI**: Modern interface matching the provided design mockups

## Core Screens

1. **Home Screen**: Start new routes and view recent activities
2. **Live Tracking Screen**: Real-time GPS tracking with map and metrics
3. **Route Summary Screen**: Post-session statistics and sharing options
4. **Settings Screen**: Configure voice control, auto-pause, and preferences

## Tech Stack

- **React Native** with **Expo SDK 54**
- **React Navigation** for screen navigation
- **expo-location** for GPS tracking
- **react-native-maps** for map visualization
- **AsyncStorage** for local data persistence
- **React Native Share API** for route sharing

## Installation & Setup

1. **Prerequisites:**
   ```bash
   npm install -g @expo/cli
   ```

2. **Install Dependencies:**
   ```bash
   cd SupPaddler
   npm install
   ```

3. **Start Development Server:**
   ```bash
   npx expo start
   ```

4. **Run on Device/Simulator:**
   - Scan QR code with Expo Go app (mobile)
   - Press 'i' for iOS simulator
   - Press 'a' for Android emulator
   - Press 'w' for web version

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.js
│   ├── ActivityCard.js
│   └── index.js
├── screens/            # Main app screens
│   ├── HomeScreen.js
│   ├── LiveTrackingScreen.js
│   ├── RouteSummaryScreen.js
│   └── SettingsScreen.js
├── navigation/         # Navigation configuration
│   └── AppNavigator.js
├── services/          # Business logic services
│   ├── LocationService.js
│   ├── StorageService.js
│   ├── VoiceControlService.js
│   └── index.js
├── constants/         # App constants and theme
│   └── theme.js
└── utils/             # Utility functions
```

## Key Services

### LocationService
- Manages GPS permissions and location tracking
- Calculates route statistics (distance, speed, duration)
- Handles background tracking capabilities
- Implements auto-pause functionality

### StorageService
- Manages local data persistence with AsyncStorage
- Handles route saving and retrieval
- Manages app settings and user preferences
- Provides data export/import functionality

### VoiceControlService
- Implements basic voice command recognition
- Supports commands: start, pause, resume, end, status
- Configurable sensitivity settings
- Wake word: "Hey Paddle"

## Development Notes

### Recent Updates
- Home feed now refreshes from the shared `StorageService`, keeping saved activity cards in sync.
- Live tracking honors auto-pause settings, supports seamless resume without dropping GPS points, and resets state after ending a session.
- Route summaries use the native Share sheet for broader platform support while persisting through the storage layer.

### Voice Control
Currently implements a simulation layer for voice commands. In production, you would integrate with:
- iOS: Speech framework or SpeechRecognition API
- Android: Google Speech-to-Text API
- Cross-platform: External libraries like react-native-voice

### Maps & Location
- Requires real device for GPS testing
- Location permissions must be granted
- Background location requires additional setup for production

### Auto-Pause Algorithm
- Monitors speed threshold (default: 1.0 km/h)
- Uses hysteresis to prevent false triggers
- Configurable sensitivity settings

## Future Enhancements

- **Cloud Sync**: Route backup to cloud storage
- **Social Features**: Friends, challenges, and leaderboards
- **Advanced Analytics**: Performance trends and insights
- **Offline Maps**: Download maps for offline use
- **Workout Integration**: Apple Health/Google Fit integration
- **Advanced Voice Control**: Full speech recognition implementation
- **Route Planning**: Pre-planned route navigation

## Build for Production

```bash
# Build for iOS
npx expo build:ios

# Build for Android
npx expo build:android

# Or use EAS Build
npx eas build --platform all
```

## License

MIT License - See LICENSE file for details

---

Built with ❤️ for the SUP community 🏄‍♀️
