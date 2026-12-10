import { useI18n } from "@/contexts/i18n-context";
import "@/global.css";
import { colors } from "@/theme/constants";
import { MaterialIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { Platform, useColorScheme } from "react-native";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { t } = useI18n();
  const contentBackgroundColor =
    colorScheme === "dark" ? colors.backgroundDark : colors.backgroundLight;

  if (Platform.OS === "ios") {
    return (
      <NativeTabs
        tintColor={colors.activeTintColor}
        iconColor={{
          default: colors.inactiveTintColor,
          selected: colors.activeTintColor,
        }}
        labelStyle={{
          default: { color: colors.inactiveTintColor },
          selected: { color: colors.activeTintColor },
        }}
      >
        <NativeTabs.Trigger
          name="index"
          contentStyle={{ backgroundColor: contentBackgroundColor }}
        >
          <NativeTabs.Trigger.Label>
            {t("navigation.home")}
          </NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: "drop", selected: "drop.fill" }}
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger
          name="history"
          contentStyle={{ backgroundColor: contentBackgroundColor }}
        >
          <NativeTabs.Trigger.Label>
            {t("navigation.history")}
          </NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="clock.arrow.circlepath" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger
          name="settings"
          contentStyle={{ backgroundColor: contentBackgroundColor }}
        >
          <NativeTabs.Trigger.Label>
            {t("navigation.settings")}
          </NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: "gearshape", selected: "gearshape.fill" }}
          />
        </NativeTabs.Trigger>
      </NativeTabs>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.activeTintColor,
        tabBarInactiveTintColor: colors.inactiveTintColor,
        tabBarStyle: {
          backgroundColor: contentBackgroundColor,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("navigation.home"),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons
              name="water-drop"
              size={size}
              color={typeof color === "string" ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t("navigation.history"),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons
              name="history"
              size={size}
              color={typeof color === "string" ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t("navigation.settings"),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons
              name="settings"
              size={size}
              color={typeof color === "string" ? color : undefined}
            />
          ),
        }}
      />
    </Tabs>
  );
}
