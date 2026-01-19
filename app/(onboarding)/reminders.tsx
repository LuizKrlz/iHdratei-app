import { AnimatedIconWithCircles } from "@/components/onboarding/animated-icon-with-circles";
import { AnimatedLightLeakCircle } from "@/components/onboarding/animated-light-leak-circle";
import { ProgressIndicators } from "@/components/onboarding/progress-indicators";
import { ToggleSwitch } from "@/components/toggle-switch";
import { useI18n } from "@/contexts/i18n-context";
import { useOnboarding } from "@/contexts/onboarding-context";
import { useReminderSettings } from "@/hooks/use-reminder-settings";
import { colors } from "@/theme/constants";
import {
  requestNotificationPermission,
  setChannelNotification,
} from "@/utils/notifications";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const DEFAULT_FREQUENCY = 60; // minutes
const DEFAULT_WAKE_UP_TIME = "08:00";
const DEFAULT_BED_TIME = "22:00";

export default function OnboardingReminders() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const { saveSettings } = useReminderSettings();
  const { completeOnboarding } = useOnboarding();
  const { t } = useI18n();
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Animation values for bell shake
  const bellRotation = useSharedValue(0);

  // Animation values for title and description
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(20);
  const descriptionOpacity = useSharedValue(0);
  const descriptionTranslateY = useSharedValue(20);

  // Animated style for bell shake
  const bellAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${bellRotation.value}deg` }],
    };
  });

  // Animated styles for title and description
  const titleAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: titleOpacity.value,
      transform: [{ translateY: titleTranslateY.value }],
    };
  });

  const descriptionAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: descriptionOpacity.value,
      transform: [{ translateY: descriptionTranslateY.value }],
    };
  });

  // Trigger animations on mount
  useEffect(() => {
    const timingConfig = {
      duration: 600,
      easing: Easing.out(Easing.ease),
    };

    // Title appears after bottom circle finishes
    titleOpacity.value = withDelay(1000, withTiming(1, timingConfig));
    titleTranslateY.value = withDelay(1000, withTiming(0, timingConfig));

    // Description appears slightly after title
    descriptionOpacity.value = withDelay(1200, withTiming(1, timingConfig));
    descriptionTranslateY.value = withDelay(1200, withTiming(0, timingConfig));

    // Bell shake animation starts after other animations
    bellRotation.value = withDelay(
      1500,
      withRepeat(
        withSequence(
          withTiming(-8, { duration: 80 }),
          withTiming(8, { duration: 80 }),
          withTiming(-6, { duration: 60 }),
          withTiming(6, { duration: 60 }),
          withTiming(0, { duration: 100 }),
          withTiming(0, { duration: 2000 }) // Pause before repeating
        ),
        -1, // Infinite repeat
        false
      )
    );
  }, [
    bellRotation,
    titleOpacity,
    titleTranslateY,
    descriptionOpacity,
    descriptionTranslateY,
  ]);

  const handleBack = () => {
    router.back();
  };

  const handleToggle = async (newValue: boolean) => {
    setRemindersEnabled(newValue);

    if (newValue) {
      const hasPermission = await requestNotificationPermission();
      if (!hasPermission) {
        Alert.alert(
          t("notifications.permissionRequired"),
          t("notifications.enableNotificationsMessage"),
          [{ text: t("common.ok") }]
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
      await setChannelNotification();
    } catch (error) {
      console.error("Error saving reminder settings:", error);
      Alert.alert(
        t("settings.error"),
        t("notifications.failedToSaveReminders")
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
    // Mark onboarding as complete before navigating
    try {
      await completeOnboarding();
    } catch (error) {
      console.error("Error completing onboarding:", error);
    }
    // Navigate to main app
    router.replace("/(tabs)");
  };

  const isAndroid = Platform.OS === "android";

  return (
    <View className="flex-1 bg-background-light dark:bg-deep-blue">
      <StatusBar
        barStyle={
          isAndroid
            ? colorScheme === "dark"
              ? "light-content"
              : "dark-content"
            : "default"
        }
      />

      <View
        className={`relative flex-1 w-full flex-col overflow-hidden ${
          colorScheme === "dark" ? "bg-deep-blue" : "bg-background-light"
        }`}
      >
        <SafeAreaView edges={["top"]} />
        {/* Light Leak Effects - Top Left */}
        <View className="absolute top-0 left-0 w-96 h-96" pointerEvents="none">
          <AnimatedLightLeakCircle
            size="w-full h-full"
            finalTranslateX={-100}
            finalTranslateY={-100}
            backgroundColor={
              colorScheme === "dark"
                ? `${colors.primary}26`
                : `${colors.primary}0D`
            }
            delay={0}
          />
          <AnimatedLightLeakCircle
            size="w-3/4 h-3/4"
            finalTranslateX={-75}
            finalTranslateY={-75}
            backgroundColor={
              colorScheme === "dark"
                ? `${colors.primary}1F`
                : `${colors.primary}0A`
            }
            delay={100}
          />
        </View>

        {/* Light Leak Effects - Bottom Right */}
        <View
          className="absolute bottom-0 right-0 w-80 h-80"
          pointerEvents="none"
        >
          <AnimatedLightLeakCircle
            size="w-full h-full"
            finalTranslateX={80}
            finalTranslateY={80}
            backgroundColor={
              colorScheme === "dark"
                ? `${colors.primary}1A`
                : `${colors.primary}0A`
            }
            delay={850}
            position="bottom-right"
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
                color={
                  colorScheme === "dark"
                    ? "rgba(255, 255, 255, 0.6)"
                    : "rgba(0, 0, 0, 0.6)"
                }
              />
            </Pressable>
            <Text
              className="text-slate-900 dark:text-white text-lg font-semibold tracking-tight"
              style={{ fontFamily: "Lexend-SemiBold" }}
            >
              iHdratei
            </Text>
            <View className="size-10" />
          </View>

          {/* Progress Indicators */}
          <ProgressIndicators currentStep={3} totalSteps={3} />
        </View>

        {/* Main Content */}
        <View className="flex-1 flex flex-col items-center justify-center px-8 relative z-10">
          {/* Notification Icon Section */}
          <AnimatedIconWithCircles
            icon={{
              name: "notifications-active",
              size: 75,
              color: colors.primary,
            }}
            containerHeight={280}
            iconSize={75}
            mainContainerSize={224}
            iconAnimation={bellAnimatedStyle}
          />

          {/* Title */}
          <Animated.View style={titleAnimatedStyle}>
            <Text
              className="text-slate-900 dark:text-white tracking-tight text-[32px] font-bold leading-tight text-center pb-4"
              style={styles.title}
            >
              {t("onboarding.reminders.title")}
            </Text>
          </Animated.View>

          {/* Description */}
          <Animated.View style={descriptionAnimatedStyle}>
            <Text
              className="text-slate-600 dark:text-white/60 text-[17px] font-normal leading-relaxed text-center px-2 mb-12"
              style={{ fontFamily: "Lexend-Regular" }}
            >
              {t("onboarding.reminders.description")}
            </Text>
          </Animated.View>

          {/* Smart Reminders Toggle Card */}
          <View className="w-full">
            <View
              className={`w-full rounded-[24px] p-6 border ${
                colorScheme === "dark"
                  ? "bg-surface-blue border-primary/30"
                  : "bg-surface-light border-slate-200"
              }`}
              style={styles.toggleCard}
            >
              <View className="flex flex-row items-start">
                <View
                  className="p-3 rounded-2xl border"
                  style={[
                    styles.iconBox,
                    {
                      borderColor:
                        colorScheme === "dark"
                          ? `${colors.primary}4D`
                          : `${colors.primary}26`, // 30% opacity
                      backgroundColor:
                        colorScheme === "dark"
                          ? `${colors.primary}33`
                          : `${colors.primary}14`, // 20% opacity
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
                      className="text-slate-900 dark:text-white font-semibold text-[18px]"
                      style={{ fontFamily: "Lexend-SemiBold" }}
                    >
                      {t("onboarding.reminders.smartReminders")}
                    </Text>
                    <ToggleSwitch
                      value={remindersEnabled}
                      onValueChange={handleToggle}
                      disabled={isSaving}
                    />
                  </View>
                  <Text
                    className="text-slate-600 dark:text-white/40 text-[14px] mt-1"
                    style={{ fontFamily: "Lexend-Regular" }}
                  >
                    {t("onboarding.reminders.basedOnActivity")}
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
              {t("onboarding.reminders.enableNotifications")}
            </Text>
          </Pressable>

          <Text
            className="text-center text-slate-500 dark:text-white/30 text-xs mt-6 px-8 leading-normal"
            style={{ fontFamily: "Lexend-Regular" }}
          >
            {t("onboarding.reminders.personalizeLater")}
          </Text>

          {/* Bottom Divider */}
          <View className="flex justify-center pt-2">
            <View className="w-32 h-1.5 bg-slate-300 dark:bg-white/20 rounded-full" />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lightLeakTopLeft1: {
    // Transform and backgroundColor are now handled by AnimatedLightLeakCircle component
  },
  lightLeakTopLeft2: {
    // Transform and backgroundColor are now handled by AnimatedLightLeakCircle component
  },
  lightLeakBottomRight1: {
    // Transform and backgroundColor are now handled by AnimatedLightLeakCircle component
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
  toggleCard: {
    borderWidth: 1,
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
