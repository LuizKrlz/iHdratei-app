import { GoalWheelPicker } from "@/components/onboarding/goal-wheel-picker";
import { HealthSuggestionCard } from "@/components/onboarding/health-suggestion-card";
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
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const RECOMMENDED_GOAL = 2700; // ml
const DEFAULT_GOAL = 2500; // ml

export default function OnboardingGoal() {
  const router = useRouter();
  const { goal: currentGoal } = useGetSettings();
  const { updateSettings, isPending } = useUpdateSettings();
  const [goalValue, setGoalValue] = useState(DEFAULT_GOAL);

  // Carregar valor existente ou usar default
  useEffect(() => {
    if (currentGoal && currentGoal > 0) {
      setGoalValue(currentGoal);
    }
  }, [currentGoal]);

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
    try {
      await updateSettings({
        goal: goalValue,
        unit: "ml",
      });
      router.push("/onboarding/reminders");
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
      router.push("/onboarding/reminders");
    } catch (error) {
      console.error("Error saving default goal:", error);
    }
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
          <View className="flex items-center px-4 pb-2 justify-between flex-row">
            <Pressable
              onPress={handleBack}
              className="flex size-12 shrink-0 items-center justify-center"
            >
              <MaterialIcons
                name="arrow-back-ios"
                size={28}
                color="rgba(255, 255, 255, 0.8)"
              />
            </Pressable>
            <Text
              className="text-white/40 text-sm font-medium tracking-wide"
              style={{ fontFamily: "Lexend-Medium" }}
            >
              Step 2 of 4
            </Text>
            <View className="size-12" />
          </View>

          {/* Progress Indicators */}
          <View className="flex w-full flex-row items-center justify-center gap-2 py-4">
            <View className="h-1.5 w-1.5 rounded-full bg-white/20" />
            <View className="h-1.5 w-8 rounded-full" style={styles.activeDot} />
            <View className="h-1.5 w-1.5 rounded-full bg-white/20" />
            <View className="h-1.5 w-1.5 rounded-full bg-white/20" />
          </View>
        </View>

        {/* Content Section */}
        <View className="flex-1 flex flex-col px-8 relative z-10">
          {/* Title and Description */}
          <View className="pt-6 pb-4">
            <Text
              className="text-white tracking-tight text-[32px] font-bold leading-tight text-center"
              style={styles.title}
            >
              What is your daily goal?
            </Text>
            <Text
              className="text-white/50 text-center mt-3 text-base leading-relaxed"
              style={{ fontFamily: "Lexend-Regular" }}
            >
              Personalize your journey. You can change this anytime.
            </Text>
          </View>

          {/* Wheel Picker - Main View */}
          <View className="flex-1 flex flex-col items-center justify-center py-8 relative">
            <GoalWheelPicker
              value={goalValue}
              onValueChange={handleWheelValueChange}
              min={500}
              max={5000}
              step={50}
            />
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
            disabled={isPending}
            className="w-full bg-primary rounded-2xl flex items-center justify-center h-16 active:scale-95 flex-row gap-2"
            style={styles.continueButton}
          >
            <Text
              className="text-deep-blue font-bold text-lg"
              style={{ fontFamily: "Lexend-Bold" }}
            >
              Continue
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
              className="text-white/40 font-medium text-sm tracking-wide text-center"
              style={{ fontFamily: "Lexend-Medium" }}
            >
              I&apos;ll decide later
            </Text>
          </Pressable>

          {/* Bottom Divider */}
          <View className="flex justify-center pt-2">
            <View className="h-1.5 w-32 rounded-full bg-white/20" />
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
  activeDot: {
    backgroundColor: colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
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
