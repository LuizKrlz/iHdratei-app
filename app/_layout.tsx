import migrations from "@/drizzle/migrations";
import "@/global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { openDatabaseSync, SQLiteProvider } from "expo-sqlite";
import { Suspense, useEffect, useMemo } from "react";
import { ActivityIndicator, NativeModules } from "react-native";
import { SafeAreaListener } from "react-native-safe-area-context";
import { Uniwind } from "uniwind";

import { NotificationInitializer } from "@/components/notification-initializer";
import { I18nProvider } from "@/contexts/i18n-context";
import {
  OnboardingProvider,
  useOnboarding,
} from "@/contexts/onboarding-context";
import { ensureDeviceId } from "@/utils/device-id";
import { storage } from "@/utils/storage";

type VexoModule = {
  vexo: (apiKey: string) => void;
  identifyDevice: (deviceId: string) => void;
};

function loadVexo(): VexoModule | null {
  if (!NativeModules.RNVexo) return null;
  return require("vexo-analytics") as VexoModule;
}

if (process.env.EXPO_PUBLIC_VEXO_API && !__DEV__) {
  loadVexo()?.vexo(process.env.EXPO_PUBLIC_VEXO_API);
}

export const DATABASE_NAME = "ihdratei";
const STALE_TIME_ONE_MIN = 1000 * 60;
const GC_TIME_5_MIN = 1000 * 60 * 5;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function RootLayout() {
  const expoDb = openDatabaseSync(DATABASE_NAME);
  const db = drizzle(expoDb);
  const { success } = useMigrations(db, migrations);

  const [loaded, error] = useFonts({
    "Lexend-Light": require("../assets/fonts/Lexend-Light.ttf"),
    "Lexend-Regular": require("../assets/fonts/Lexend-Regular.ttf"),
    "Lexend-Medium": require("../assets/fonts/Lexend-Medium.ttf"),
    "Lexend-SemiBold": require("../assets/fonts/Lexend-SemiBold.ttf"),
    "Lexend-Bold": require("../assets/fonts/Lexend-Bold.ttf"),
  });

  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: STALE_TIME_ONE_MIN,
            gcTime: GC_TIME_5_MIN,
          },
        },
      }),
    []
  );

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();

      if (success) {
        console.log("success");
      }
    }
  }, [loaded, error, success]);

  // Initialize device ID on app startup
  useEffect(() => {
    const initializeDeviceId = async () => {
      try {
        const deviceId = await ensureDeviceId();

        // Pass device ID to Vexo if available
        // Vexo may use this for user identification
        if (process.env.EXPO_PUBLIC_VEXO_API && deviceId) {
          loadVexo()?.identifyDevice(deviceId);
        }

        // Initialize first launch date if not already set
        await storage.getFirstLaunchDate();
      } catch (error) {
        console.error("Error initializing app:", error);
      }
    };

    initializeDeviceId();
  }, []);

  if (!loaded && !error) {
    return null;
  }

  return (
    <SafeAreaListener
      onChange={({ insets }) => {
        Uniwind.updateInsets(insets);
      }}
    >
      <Suspense fallback={<ActivityIndicator size="large" />}>
        <QueryClientProvider client={queryClient}>
          <SQLiteProvider
            databaseName={DATABASE_NAME}
            options={{ enableChangeListener: true }}
            useSuspense
          >
            <I18nProvider>
              <OnboardingProvider>
                <NotificationInitializer />
                <RootLayoutNav />
              </OnboardingProvider>
            </I18nProvider>
          </SQLiteProvider>
        </QueryClientProvider>
      </Suspense>
    </SafeAreaListener>
  );
}

function RootLayoutNav() {
  const { onboardingComplete, isLoading } = useOnboarding();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Wait for onboarding status to load before making navigation decisions
    if (isLoading) return;

    const isOnboardingGroup = segments.at(0) === "(onboarding)";

    // If onboarding is not complete and user is not in onboarding group, redirect to onboarding
    if (!onboardingComplete && !isOnboardingGroup) {
      router.replace("/(onboarding)");
    }
    // If onboarding is complete and user is in onboarding group, redirect to tabs
    else if (onboardingComplete && isOnboardingGroup) {
      router.replace("/(tabs)");
    }
    // Otherwise, let the user navigate normally
  }, [onboardingComplete, isLoading, segments, router]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="(onboarding)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
