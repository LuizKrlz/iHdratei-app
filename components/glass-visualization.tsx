import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

interface GlassVisualizationProps {
  percentage: number; // 0-100
  height?: number;
  width?: number;
}

export const GlassVisualization: React.FC<GlassVisualizationProps> = ({
  percentage,
  height = 288,
  width = 224,
}) => {
  const waterHeight = useSharedValue(0);

  useEffect(() => {
    waterHeight.value = withTiming(percentage, {
      duration: 700,
    });
  }, [percentage]);

  const animatedWaterStyle = useAnimatedStyle(() => {
    const heightValue = interpolate(waterHeight.value, [0, 100], [0, height]);
    return {
      height: heightValue,
    };
  });

  return (
    <View
      className="relative border-[6px] border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-800/30 overflow-hidden backdrop-blur-sm"
      style={{
        width,
        height,
        borderRadius: 12,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
      }}
    >
      {/* Water Liquid */}
      <Animated.View
        className="absolute bottom-0 left-0 right-0 bg-primary/90"
        style={animatedWaterStyle}
      >
        {/* Liquid Surface Highlight */}
        <View className="absolute top-0 w-full h-1.5 bg-white/30 backdrop-blur-md" />

        {/* Bubbles */}
        <View className="absolute bottom-4 left-8 w-2 h-2 rounded-full bg-white/20" />
        <View className="absolute bottom-12 left-20 w-3 h-3 rounded-full bg-white/10" />
        <View className="absolute bottom-8 right-10 w-1.5 h-1.5 rounded-full bg-white/20" />
      </Animated.View>

      {/* Reflection lines */}
      <View className="absolute top-4 left-4 w-1 h-32 rounded-full bg-white/20 z-10" />
      <View className="absolute top-4 right-4 w-0.5 h-12 rounded-full bg-white/10 z-10" />
    </View>
  );
};
