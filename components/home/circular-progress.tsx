import { formatNumber } from "@/utils/formatting";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { StyleSheet, Text, useColorScheme, View } from "react-native";
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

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
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = useSharedValue(circumference);

  useEffect(() => {
    const offset = circumference * (1 - percentage / 100);
    strokeDashoffset.value = withTiming(offset, { duration: 700 });
  }, [percentage, circumference]);

  const animatedProps = useAnimatedProps(() => {
    return {
      strokeDashoffset: strokeDashoffset.value,
    };
  });

  return (
    <View className="relative flex items-center justify-center w-80 h-80">
      {/* Radial gradient background effect - using View with opacity */}
      {isDark && (
        <View
          className="absolute top-1/2 left-1/2 w-[108%] h-[108%] rounded-full"
          style={[
            {
              backgroundColor: "rgba(0, 209, 255, 0.08)",
              transform: [{ translateX: -151 }, { translateY: -117 }],
            },
          ]}
        />
      )}

      {/* SVG Progress Ring */}
      <Svg
        width={320}
        height={320}
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [
              { rotate: "-90deg" },
              { translateY: -20 },
              { translateX: -15 },
            ],
          },
        ]}
        viewBox="0 0 100 100"
      >
        <Defs>
          <RadialGradient id="progressGlow" cx="50%" cy="50%">
            <Stop
              offset="0%"
              stopColor="rgba(0, 209, 255, 0.8)"
              stopOpacity="1"
            />
            <Stop
              offset="100%"
              stopColor="rgba(0, 209, 255, 0)"
              stopOpacity="0"
            />
          </RadialGradient>
        </Defs>
        {/* Background circle */}
        <Circle
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          stroke={isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}
          strokeWidth="5"
        />
        {/* Progress circle */}
        <AnimatedCircle
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          stroke="#00D1FF"
          strokeDasharray={circumference}
          strokeLinecap="round"
          strokeWidth="5"
          animatedProps={animatedProps}
        />
      </Svg>

      {/* Center Content */}
      <View className="flex flex-col items-center justify-center z-10 w-full">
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
            size={48}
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
          className={`text-6xl font-bold tracking-tighter ${
            isDark ? "text-white" : "text-slate-900"
          }`}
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
          className={`text-sm font-medium mt-1 uppercase tracking-widest ${
            isDark ? "text-white/40" : "text-slate-500"
          }`}
          style={{
            textAlign: "center",
            width: "100%",
          }}
        >
          {unit} / {formatNumber(goal)}
          {unit}
        </Text>
      </View>
    </View>
  );
}
