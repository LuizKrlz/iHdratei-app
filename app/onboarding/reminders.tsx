import { ToggleSwitch } from "@/components/toggle-switch";
import { useReminderSettings } from "@/hooks/use-reminder-settings";
import { colors } from "@/theme/constants";
import { requestNotificationPermission } from "@/utils/notifications";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DEFAULT_FREQUENCY = 60; // minutes
const DEFAULT_WAKE_UP_TIME = "08:00";
const DEFAULT_BED_TIME = "22:00";

export default function OnboardingReminders() {
  const router = useRouter();
  const { saveSettings } = useReminderSettings();
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const handleBack = () => {
    router.back();
  };

  const handleToggle = async (newValue: boolean) => {
    setRemindersEnabled(newValue);

    if (newValue) {
      const hasPermission = await requestNotificationPermission();
      if (!hasPermission) {
        Alert.alert(
          "Permission Required",
          "Please enable notifications in your device settings to receive reminders.",
          [{ text: "OK" }]
        );
        setRemindersEnabled(false);
        return;
      }
    }

    // Save settings with default values
    setIsSaving(true);
    try {
      await saveSettings(
        newValue,
        DEFAULT_FREQUENCY,
        DEFAULT_WAKE_UP_TIME,
        DEFAULT_BED_TIME
      );
    } catch (error) {
      console.error("Error saving reminder settings:", error);
      Alert.alert(
        "Error",
        "Failed to save reminder settings. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleGetStarted = async () => {
    // Ensure settings are saved before navigating
    if (remindersEnabled) {
      setIsSaving(true);
      try {
        await saveSettings(
          remindersEnabled,
          DEFAULT_FREQUENCY,
          DEFAULT_WAKE_UP_TIME,
          DEFAULT_BED_TIME
        );
      } catch (error) {
        console.error("Error saving reminder settings:", error);
      } finally {
        setIsSaving(false);
      }
    }
    // Navigate to main app
    router.replace("/(tabs)");
  };

  return (
    <View className="flex-1 bg-background-light dark:bg-deep-blue">
      <StatusBar barStyle="light-content" />

      <View className="relative flex-1 w-full flex-col overflow-hidden bg-deep-blue">
        <SafeAreaView edges={["top"]} />
        {/* Light Leak Effects - Top Left */}
        <View className="absolute top-0 left-0 w-96 h-96" pointerEvents="none">
          <View
            className="absolute top-0 left-0 w-full h-full rounded-full"
            style={styles.lightLeakTopLeft1}
          />
          <View
            className="absolute top-0 left-0 w-3/4 h-3/4 rounded-full"
            style={styles.lightLeakTopLeft2}
          />
        </View>

        {/* Light Leak Effects - Bottom Right */}
        <View
          className="absolute bottom-0 right-0 w-80 h-80"
          pointerEvents="none"
        >
          <View
            className="absolute bottom-0 right-0 w-full h-full rounded-full"
            style={styles.lightLeakBottomRight1}
          />
        </View>

        {/* Header Section */}
        <View className="relative z-10">
          <View className="flex items-center px-4 py-2 justify-between flex-row">
            <Pressable
              onPress={handleBack}
              className="flex size-10 items-center justify-start active:opacity-50"
            >
              <MaterialIcons
                name="arrow-back-ios"
                size={24}
                color="rgba(255, 255, 255, 0.6)"
              />
            </Pressable>
            <Text
              className="text-white text-lg font-semibold tracking-tight"
              style={{ fontFamily: "Lexend-SemiBold" }}
            >
              iHdratei
            </Text>
            <View className="size-10" />
          </View>

          {/* Progress Indicators */}
          <View className="flex w-full flex-row items-center justify-center gap-2.5 py-6">
            <View className="h-1.5 w-1.5 rounded-full bg-white/20" />
            <View className="h-1.5 w-1.5 rounded-full bg-white/20" />
            <View className="h-1.5 w-8 rounded-full" style={styles.activeDot} />
          </View>
        </View>

        {/* Main Content */}
        <View className="flex-1 flex flex-col items-center justify-center px-8 relative z-10">
          {/* Notification Icon Section */}
          <View
            className="w-full items-center justify-center mb-10 relative"
            style={{ height: 280 }}
          >
            {/* Background Glow Effect - Perfectly centered behind icon */}
            <View
              className="absolute rounded-full pointer-events-none"
              style={[
                styles.backgroundGlow,
                {
                  width: 320,
                  height: 320,
                  top: (280 - 320) / 2,
                  alignSelf: "center",
                },
              ]}
            />

            {/* Centered wrapper for all icon elements */}
            <View className="absolute top-0 left-0 right-0 bottom-0 items-center justify-center">
              {/* Outermost very subtle ring - 256px */}
              <View
                className="absolute rounded-full border"
                style={[
                  styles.iconRing1,
                  {
                    width: 256,
                    height: 256,
                    borderColor: `${colors.primary}14`, // 8% opacity
                    backgroundColor: "transparent",
                    top: (280 - 256) / 2,
                    alignSelf: "center",
                  },
                ]}
              />

              {/* Second subtle ring - 240px */}
              <View
                className="absolute rounded-full border"
                style={[
                  styles.iconRing2,
                  {
                    width: 240,
                    height: 240,
                    borderColor: `${colors.primary}1A`, // 10% opacity
                    backgroundColor: `${colors.primary}0D`, // 5% opacity
                    top: (280 - 240) / 2,
                    alignSelf: "center",
                  },
                ]}
              />

              {/* Main container - matches HTML w-56 h-56 (224px) */}
              <View
                className="absolute items-center justify-center rounded-full border"
                style={[
                  styles.iconContainer,
                  {
                    width: 224,
                    height: 224,
                    borderColor: `${colors.primary}33`, // 20% opacity
                    backgroundColor: `${colors.primary}0D`, // 5% opacity
                    top: (280 - 224) / 2,

                    alignSelf: "center",
                  },
                ]}
              >
                {/* Outer ring - scale-125 effect (280px), centered within main container */}
                <View
                  className="absolute rounded-full"
                  style={[
                    styles.iconOuterGlow,
                    {
                      width: 280,
                      height: 280,
                      borderColor: `${colors.primary}1A`, // 10% opacity
                      backgroundColor: `${colors.primary}0D`, // 5% opacity
                      top: (224 - 280) / 2,
                      left: (224 - 280) / 2,
                    },
                  ]}
                />
                {/* Inner container - matches HTML p-10 (40px padding) */}
                <View
                  className="rounded-full border items-center justify-center"
                  style={[
                    styles.iconInnerContainer,
                    {
                      // width: 144,
                      // height: 144,
                      borderColor: `${colors.primary}4D`, // 30% opacity
                      backgroundColor: `${colors.primary}1A`, // 10% opacity
                      padding: 35,
                    },
                  ]}
                >
                  <MaterialIcons
                    name="notifications-active"
                    size={75}
                    color={colors.primary}
                    style={styles.notificationIcon}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Title */}
          <Text
            className="text-white tracking-tight text-[32px] font-bold leading-tight text-center pb-4"
            style={styles.title}
          >
            Don&apos;t forget to drink!
          </Text>

          {/* Description */}
          <Text
            className="text-white/60 text-[17px] font-normal leading-relaxed text-center px-2 mb-12"
            style={{ fontFamily: "Lexend-Regular" }}
          >
            Enable smart reminders to stay hydrated. We&apos;ll nudge you only
            when your body needs water most.
          </Text>

          {/* Smart Reminders Toggle Card */}
          <View className="w-full">
            <View
              className="w-full rounded-[24px] p-6"
              style={styles.toggleCard}
            >
              <View className="flex flex-row items-start">
                <View
                  className="p-3 rounded-2xl border"
                  style={[
                    styles.iconBox,
                    {
                      borderColor: `${colors.primary}4D`, // 30% opacity
                      backgroundColor: `${colors.primary}33`, // 20% opacity
                    },
                  ]}
                >
                  <MaterialIcons
                    name="water-drop"
                    size={32}
                    color={colors.primary}
                    style={styles.waterDropIcon}
                  />
                </View>
                <View className="flex flex-col flex-1 ml-4">
                  <View className="flex flex-row items-center justify-between">
                    <Text
                      className="text-white font-semibold text-[18px]"
                      style={{ fontFamily: "Lexend-SemiBold" }}
                    >
                      Smart Reminders
                    </Text>
                    <ToggleSwitch
                      value={remindersEnabled}
                      onValueChange={handleToggle}
                      disabled={isSaving}
                    />
                  </View>
                  <Text
                    className="text-white/40 text-[14px] mt-1"
                    style={{ fontFamily: "Lexend-Regular" }}
                  >
                    Based on your activity
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Footer Section */}
        <View className="relative z-10 px-8 pb-12 pt-6">
          <Pressable
            onPress={handleGetStarted}
            disabled={isSaving}
            className="w-full bg-primary rounded-2xl flex items-center justify-center h-16 active:scale-[0.98]"
            style={styles.getStartedButton}
          >
            <Text
              className="text-deep-blue font-bold text-[19px]"
              style={{ fontFamily: "Lexend-Bold" }}
            >
              Get Started
            </Text>
          </Pressable>

          <Text
            className="text-center text-white/30 text-xs mt-6 px-8 leading-normal"
            style={{ fontFamily: "Lexend-Regular" }}
          >
            You can personalize your reminder schedule later in settings.
          </Text>

          {/* Bottom Divider */}
          <View className="flex justify-center pt-2">
            <View className="w-32 h-1.5 bg-white/20 rounded-full" />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lightLeakTopLeft1: {
    backgroundColor: `${colors.primary}26`, // 15% opacity
    transform: [{ translateX: -100 }, { translateY: -100 }],
  },
  lightLeakTopLeft2: {
    backgroundColor: `${colors.primary}1F`, // 12% opacity
    transform: [{ translateX: -75 }, { translateY: -75 }],
  },
  lightLeakBottomRight1: {
    backgroundColor: `${colors.primary}1A`, // 10% opacity
    transform: [{ translateX: 80 }, { translateY: 80 }],
  },
  backgroundGlow: {
    backgroundColor: `${colors.primary}1A`, // 10% opacity
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 100,
      },
      android: {
        elevation: 20,
      },
    }),
  },
  iconContainer: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 30,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  iconOuterGlow: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
      },
    }),
  },
  iconInnerContainer: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 25,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  notificationIcon: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 15,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  title: {
    fontFamily: "Lexend-Bold",
    ...Platform.select({
      ios: {
        textShadowColor: `${colors.primary}66`, // 40% opacity
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
      },
    }),
  },
  iconRing1: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  iconRing2: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  toggleCard: {
    backgroundColor: colors.surfaceBlue,
    borderWidth: 1,
    borderColor: `${colors.primary}4D`, // 30% opacity
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  iconBox: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  waterDropIcon: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  activeDot: {
    backgroundColor: colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  getStartedButton: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 30,
      },
      android: {
        elevation: 12,
      },
    }),
  },
});
