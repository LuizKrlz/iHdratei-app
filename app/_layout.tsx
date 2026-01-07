import "@/global.css";
import { colors } from "@/theme/constants";
import { MaterialIcons } from "@expo/vector-icons";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { Tabs } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { openDatabaseSync, SQLiteProvider } from "expo-sqlite";
import { Suspense, useEffect, useMemo } from "react";
import { ActivityIndicator, useColorScheme } from "react-native";

import { NotificationInitializer } from "@/components/notification-initializer";
import migrations from "@/drizzle/migrations";

export const DATABASE_NAME = "ihdratei";
const STALE_TIME_ONE_MIN = 1000 * 60;
const GC_TIME_5_MIN = 1000 * 60 * 5;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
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

  const colorScheme = useColorScheme();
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

  if (!loaded && !error) {
    return null;
  }

  return (
    <Suspense fallback={<ActivityIndicator size="large" />}>
      <QueryClientProvider client={queryClient}>
        <SQLiteProvider
          databaseName={DATABASE_NAME}
          options={{ enableChangeListener: true }}
          useSuspense
        >
          <NotificationInitializer />
          <Tabs
            screenOptions={{
              headerShown: false,
              tabBarActiveTintColor: colors.activeTintColor,
              tabBarInactiveTintColor: colors.inactiveTintColor,
              tabBarStyle: {
                backgroundColor:
                  colorScheme === "dark"
                    ? colors.backgroundDark
                    : colors.backgroundLight,
              },
            }}
          >
            <Tabs.Screen
              name="index"
              options={{
                title: "Home",
                tabBarIcon: ({ color, size }) => (
                  <MaterialIcons name="water-drop" size={size} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="history"
              options={{
                title: "History",
                tabBarIcon: ({ color, size }) => (
                  <MaterialIcons name="history" size={size} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="settings"
              options={{
                title: "Settings",
                tabBarIcon: ({ color, size }) => (
                  <MaterialIcons name="settings" size={size} color={color} />
                ),
              }}
            />
          </Tabs>
        </SQLiteProvider>
      </QueryClientProvider>
    </Suspense>
  );
}
