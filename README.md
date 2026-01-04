# iHdratei 💧

A water intake tracking app built with React Native and Expo. Track your daily hydration goals with an intuitive interface and visual progress indicators.

## Features

- **Daily Tracking**: Log water intake with quick-add buttons or custom amounts
- **Visual Progress**: Glass visualization showing your hydration progress
- **Goal Setting**: Set and customize your daily water intake goal
- **Unit Support**: Switch between milliliters (ml) and ounces (oz)
- **History**: View your hydration history over time
- **Reminders**: Configure customizable water intake reminders
- **Dark Mode**: Full dark mode support

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npx expo start
   ```

3. Run on your preferred platform:
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your device

## Tech Stack

- **Framework**: Expo ~54.0
- **UI**: React Native with NativeWind (Tailwind CSS)
- **Navigation**: Expo Router (file-based routing)
- **Storage**: AsyncStorage
- **Language**: TypeScript

## Project Structure

```
app/
  ├── index.tsx          # Main daily tracker screen
  ├── history.tsx        # History view
  ├── settings.tsx       # Settings screen
  └── context/
      └── WaterContext.tsx  # Global water tracking state

components/
  ├── GlassVisualization.tsx
  ├── SegmentedControl.tsx
  ├── TimePicker.tsx
  └── ToggleSwitch.tsx

utils/
  ├── formatting.ts      # Date and number formatting
  └── storage.ts         # AsyncStorage utilities
```

## Development

- `npm start` - Start Expo development server
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm run web` - Run on web
- `npm run lint` - Run ESLint
