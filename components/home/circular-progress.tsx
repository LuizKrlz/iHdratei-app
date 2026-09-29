import { formatNumber } from "@/utils/formatting";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import CircularProgressIndicator from "react-native-circular-progress-indicator";

interface CircularProgressProps {
  percentage: number; // 0-100
  todayIntake: number;
  goal: number;
  unit: "ml" | "oz";
}

export function CircularProgress({
  percentage,
  todayIntake,
  goal,
  unit,
}: CircularProgressProps) {
  const { width, height } = useWindowDimensions();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const sizeSvgProgress = Math.min(width, height) * (height < 700 ? 0.55 : 0.7);
  const radius = useMemo(() => sizeSvgProgress / 2, [sizeSvgProgress]);

  // Fixed width to match visual style or relative if preferred
  // Original was 5 units in 100 viewBox => 5%.
  // Let's keep it proportional if the original was dynamic, but here we can try a fixed meaningful width or calculated.
  // Original: viewBox="0 0 100 100", strokeWidth="5".
  // So stroke was 5% of the size.
  const calculatedStrokeWidth = useMemo(
    () => sizeSvgProgress * 0.05,
    [sizeSvgProgress],
  );

  return (
    <View className="relative flex items-center justify-center w-full h-full">
      {/* Progress Ring */}
      <View
        style={StyleSheet.absoluteFill}
        className="items-center justify-center relative"
      >
        {/* Radial gradient background effect */}
        {isDark && (
          <View
            className="absolute rounded-full -z-10"
            style={{
              width: sizeSvgProgress * 1.01, // Slight glow effect larger than circle
              height: sizeSvgProgress * 1.01,
              shadowRadius: 20,
              shadowColor: "#00D1FF",
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.5,
              // elevation: 10, // Removed to fix visual glitch on Android (octagon shape/overlay)
              backgroundColor: "rgba(0, 209, 255, 0.08)",
            }}
          />
        )}

        <CircularProgressIndicator
          value={percentage}
          maxValue={100}
          radius={radius}
          activeStrokeColor="#00D1FF"
          inActiveStrokeColor={
            isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
          }
          activeStrokeWidth={calculatedStrokeWidth}
          inActiveStrokeWidth={calculatedStrokeWidth}
          showProgressValue={false}
          duration={700}
          rotation={0} // Library usually starts from top by default or we can adjust
        />
      </View>

      {/* Center Content */}
      <View className="absolute  z-10 left-0 right-0 top-0 bottom-0 flex items-center justify-center">
        <View
          className="p-4 rounded-full mb-2 items-center justify-center"
          style={{
            backgroundColor: isDark
              ? "rgba(0, 209, 255, 0.05)"
              : "rgba(0, 209, 255, 0.1)",
          }}
        >
          <MaterialIcons
            name="water-drop"
            size={height > 700 ? 48 : 32}
            color="#00D1FF"
            style={{
              textShadowColor: isDark
                ? "rgba(0, 209, 255, 0.6)"
                : "transparent",
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 8,
            }}
          />
        </View>
        <Text
          className={`text-4xl md:text-6xl font-bold tracking-tighter text-slate-900 dark:text-white`}
          style={{
            textShadowColor: isDark ? "rgba(0, 209, 255, 0.6)" : "transparent",
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 8,
            textAlign: "center",
            width: "100%",
          }}
        >
          {formatNumber(todayIntake)}
        </Text>
        <Text
          className={`text-xs md:text-sm font-medium mt-1 uppercase tracking-widest text-slate-500 dark:text-white/40 text-center w-full`}
        >
          {unit} / {formatNumber(goal)}
          {unit}
        </Text>
      </View>
    </View>
  );
}
