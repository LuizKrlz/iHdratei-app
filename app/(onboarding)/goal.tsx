import { AnimatedLightLeakCircle } from "@/components/onboarding/animated-light-leak-circle";
import { GoalWheelPicker } from "@/components/onboarding/goal-wheel-picker";
import { HealthSuggestionCard } from "@/components/onboarding/health-suggestion-card";
import { ProgressIndicators } from "@/components/onboarding/progress-indicators";
import { useI18n } from "@/contexts/i18n-context";
import { useGetSettings } from "@/hooks/use-get-settings";
import { useUpdateSettings } from "@/hooks/use-update-settings";
import { colors } from "@/theme/constants";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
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
  withTiming,
} from "react-native-reanimated";
const RECOMMENDED_GOAL = 2700; // ml
const DEFAULT_GOAL = 2500; // ml
const GOAL_MIN = 500;
const GOAL_MAX = 5000;
const GOAL_STEP = 50;

function snapGoal(value: number) {
  const snapped = Math.round(value / GOAL_STEP) * GOAL_STEP;
  return Math.min(GOAL_MAX, Math.max(GOAL_MIN, snapped));
}

export default function OnboardingGoal() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const {
    goal: currentGoal,
    isLoading: isSettingsLoading,
    isPlaceholderData,
  } = useGetSettings();
  const { updateSettings, isPending } = useUpdateSettings();
  const { t } = useI18n();
  const [goalValue, setGoalValue] = useState<number | null>(null);
  const [pickerLaidOut, setPickerLaidOut] = useState(false);

  // Animation values for title and description
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(20);
  const descriptionOpacity = useSharedValue(0);
  const descriptionTranslateY = useSharedValue(20);

  // Animated styles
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

  // Monta o seletor só com a meta já lida do banco. Se o valor chegar
  // depois, o wheel usa o offset inicial errado e o item some do centro.
  useEffect(() => {
    if (goalValue != null || isSettingsLoading || isPlaceholderData) return;
    setGoalValue(snapGoal(currentGoal > 0 ? currentGoal : DEFAULT_GOAL));
  }, [currentGoal, goalValue, isSettingsLoading, isPlaceholderData]);

  // Trigger animations on mount
  useEffect(() => {
    const timingConfig = {
      duration: 600,
      easing: Easing.out(Easing.ease),
    };

    // Title appears first after bottom circle finishes (around 1000ms)
    titleOpacity.value = withDelay(1000, withTiming(1, timingConfig));
    titleTranslateY.value = withDelay(1000, withTiming(0, timingConfig));

    // Description appears slightly after title
    descriptionOpacity.value = withDelay(1200, withTiming(1, timingConfig));
    descriptionTranslateY.value = withDelay(1200, withTiming(0, timingConfig));
  }, [
    titleOpacity,
    titleTranslateY,
    descriptionOpacity,
    descriptionTranslateY,
  ]);

  const handleBack = () => {
    router.back();
  };

  const handleApplyRecommendation = () => {
    setGoalValue(RECOMMENDED_GOAL);
  };

  const handleWheelValueChange = (newValue: number) => {
    setGoalValue(newValue);
  };

  const handleContinue = async () => {
    if (goalValue == null) return;
    try {
      await updateSettings({
        goal: goalValue,
        unit: "ml",
      });
      router.push("/(onboarding)/reminders");
    } catch (error) {
      console.error("Error saving goal:", error);
    }
  };

  const handleDecideLater = async () => {
    try {
      await updateSettings({
        goal: DEFAULT_GOAL,
        unit: "ml",
      });
      router.push("/(onboarding)/reminders");
    } catch (error) {
      console.error("Error saving default goal:", error);
    }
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
        className={`relative flex-1 w-full flex-col overflow-hidden pt-safe ${
          colorScheme === "dark" ? "bg-deep-blue" : "bg-background-light"
        }`}
      >
        {/* Light Leak Effects - Top Left */}
        <View className="absolute top-0 left-0 w-96 h-96" pointerEvents="none">
          <AnimatedLightLeakCircle
            size="w-3/4 h-3/4 md:w-full md:h-full"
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
            size="w-2/4 h-2/4 md:w-3/4 md:h-3/4"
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
          <View className="flex items-center px-4 pb-2 justify-between flex-row">
            <Pressable
              onPress={handleBack}
              className="flex size-12 shrink-0 items-center justify-center"
            >
              <MaterialIcons
                name="arrow-back-ios"
                size={25}
                color={
                  colorScheme === "dark"
                    ? "rgba(255, 255, 255, 0.8)"
                    : "rgba(0, 0, 0, 0.6)"
                }
              />
            </Pressable>
            <Text
              className="text-slate-600 dark:text-white/40 text-sm font-medium tracking-wide"
              style={{ fontFamily: "Lexend-Medium" }}
            >
              {t("onboarding.goal.step")}
            </Text>
            <View className="size-12" />
          </View>

          {/* Progress Indicators */}
          <ProgressIndicators currentStep={2} totalSteps={3} />
        </View>

        {/* Content Section */}
        <View className="flex-1 flex flex-col px-8 relative z-10">
          {/* Title and Description */}
          <View className="pt-4 md:pt-6 pb-4">
            <Animated.View style={titleAnimatedStyle}>
              <Text
                className="text-slate-900 dark:text-white tracking-tight text-2xl md:text-[32px] font-bold leading-tight text-center"
                style={styles.title}
              >
                {t("onboarding.goal.title")}
              </Text>
            </Animated.View>
            <Animated.View style={descriptionAnimatedStyle}>
              <Text
                className="text-slate-600 dark:text-white/50 text-center mt-3 text-base leading-relaxed"
                style={{ fontFamily: "Lexend-Regular" }}
              >
                {t("onboarding.goal.description")}
              </Text>
            </Animated.View>
          </View>

          {/* Wheel Picker - Main View */}
          <View
            className="flex-1 flex flex-col items-center justify-center py-8 relative"
            onLayout={() => setPickerLaidOut(true)}
          >
            {goalValue != null && pickerLaidOut ? (
              <GoalWheelPicker
                value={goalValue}
                onValueChange={handleWheelValueChange}
                min={GOAL_MIN}
                max={GOAL_MAX}
                step={GOAL_STEP}
              />
            ) : (
              <View style={{ height: 220 }} />
            )}
          </View>

          {/* Health Suggestion Card */}
          <HealthSuggestionCard
            recommendedValue={RECOMMENDED_GOAL}
            onApply={handleApplyRecommendation}
          />
        </View>

        {/* Footer Section */}
        <View className="relative z-10 p-8 pb-12 flex flex-col gap-4">
          {/* Continue Button */}
          <Pressable
            onPress={handleContinue}
            disabled={isPending || goalValue == null}
            className="w-full bg-primary rounded-2xl flex items-center justify-center h-12 md:h-16 active:scale-95 flex-row gap-2"
            style={styles.continueButton}
          >
            <Text
              className="text-deep-blue font-bold text-lg"
              style={{ fontFamily: "Lexend-Bold" }}
            >
              {t("onboarding.goal.continue")}
            </Text>
            <MaterialIcons
              name="arrow-forward"
              size={24}
              color={colors.deepBlue}
            />
          </Pressable>

          {/* Decide Later Button */}
          <Pressable
            onPress={handleDecideLater}
            disabled={isPending}
            className="w-full py-2"
          >
            <Text
              className="text-slate-600 dark:text-white/40 font-medium text-xs md:text-sm tracking-wide text-center"
              style={{ fontFamily: "Lexend-Medium" }}
            >
              {t("onboarding.goal.decideLater")}
            </Text>
          </Pressable>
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
  backgroundGlow: {
    backgroundColor: `${colors.primary}1A`, // 10% opacity
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 80,
      },
      android: {
        elevation: 20,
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
  continueButton: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 30,
      },
      android: {
        elevation: 12,
      },
    }),
  },
});
