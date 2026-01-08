# iHdratei 💧

A water intake tracking app built with React Native and Expo. Track your daily hydration goals with an intuitive interface and visual progress indicators.

## Features

- **Daily Tracking**: Log water intake with quick-add buttons or custom amounts
- **Visual Progress**: Glass visualization showing your hydration progress
- **Goal Setting**: Set and customize your daily water intake goal
- **Unit Support**: Switch between milliliters (ml) and ounces (oz)
- **History Views**: View your hydration history with Day, Week, and Month views
- **Detailed Statistics**: Track your progress with aggregated data and statistics
- **Reminders**: Configure customizable water intake reminders with notifications
- **Dark Mode**: Full dark mode support with automatic system theme detection
- **Persistent Storage**: SQLite database for reliable data persistence

## Getting Started

### Screenshot
![App demo GIF: @ihdratei_video](https://github.com/LuizKrlz/iHdratei-app/blob/main/ihdratei_video.gif)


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
   npm start
   ```

3. Run on your preferred platform:
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your device

## Tech Stack

- **Framework**: Expo ~54.0 with React Native New Architecture enabled
- **UI**: React Native with NativeWind (Tailwind CSS)
- **Navigation**: Expo Router (file-based routing with typed routes)
- **Database**: Drizzle ORM with SQLite (expo-sqlite)
- **State Management**: TanStack Query (React Query) for server state
- **Forms**: React Hook Form with Zod validation
- **Notifications**: Expo Notifications
- **Language**: TypeScript
- **Fonts**: Lexend font family

## Project Structure

```
app/
  ├── _layout.tsx           # Root layout with providers and tabs
  ├── index.tsx             # Main daily tracker screen
  ├── settings.tsx          # Settings screen
  └── history/
      ├── _layout.tsx       # History layout
      ├── index.tsx         # History view with Day/Week/Month tabs
      └── [dateKey].tsx     # Detailed date view

components/
  ├── container.tsx         # Layout container component
  ├── glass-visualization.tsx
  ├── segmented-control.tsx
  ├── time-picker.tsx
  ├── toggle-switch.tsx
  ├── notification-initializer.tsx
  ├── home/
  │   ├── add-water-modal.tsx
  │   ├── badge-percentage.tsx
  │   ├── header.tsx
  │   ├── header-goal.tsx
  │   ├── primary-action-button.tsx
  │   └── quick-action-chips.tsx
  ├── history/
  │   ├── DayView.tsx
  │   ├── WeekView.tsx
  │   ├── MonthView.tsx
  │   ├── DetailedLogs.tsx
  │   ├── LogItem.tsx
  │   ├── StatsCard.tsx
  │   └── ViewAllModal.tsx
  └── settings/
      └── reminders-section.tsx

hooks/
  ├── use-add-register-in-day.ts
  ├── use-delete-register.ts
  ├── use-get-aggregated-logs-by-date.ts
  ├── use-get-register-logs-by-date-range.ts
  ├── use-get-register-logs-by-date.ts
  ├── use-get-settings.ts
  ├── use-get-today-register-logs.ts
  ├── use-notifications.ts
  ├── use-reminder-settings.ts
  └── use-update-settings.ts

db/
  └── schema.ts             # Drizzle ORM schema definitions

drizzle/
  └── migrations/           # Database migration files

utils/
  ├── formatting.ts         # Date and number formatting utilities
  ├── notifications.ts      # Notification utilities
  └── storage.ts            # Storage utilities

theme/
  └── constants.ts          # Theme constants and colors
```

## Development

- `npm start` - Start Expo development server
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm run web` - Run on web
- `npm run lint` - Run ESLint

## Building

The project is configured with EAS Build for production builds:

- Development builds: `eas build --profile development`
- Preview builds: `eas build --profile preview`
- Production builds: `eas build --profile production`

See `eas.json` for build configuration details.
