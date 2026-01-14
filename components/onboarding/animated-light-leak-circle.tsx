import { colors } from "@/theme/constants";
import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

interface AnimatedLightLeakCircleProps {
  size: string; // Tailwind className for size (e.g., "w-full h-full", "w-3/4 h-3/4")
  finalTranslateX: number;
  finalTranslateY: number;
  backgroundColor: string; // Hex color with opacity
  delay?: number; // Delay in milliseconds for staggered animation
  position?: "top-left" | "bottom-right"; // Anchor position
}

export function AnimatedLightLeakCircle({
  size,
  finalTranslateX,
  finalTranslateY,
  backgroundColor,
  delay = 0,
  position = "top-left",
}: AnimatedLightLeakCircleProps) {
  // Start position: further off-screen than final position
  const startOffset = 100;
  // For top-left, start further left/up (negative). For bottom-right, start further right/down (positive)
  const offsetX = position === "top-left" ? -startOffset : startOffset;
  const offsetY = position === "top-left" ? -startOffset : startOffset;
  const circleX = useSharedValue(finalTranslateX + offsetX);
  const circleY = useSharedValue(finalTranslateY + offsetY);
  const circleOpacity = useSharedValue(0);

  // Animated style for the circle
  const circleAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: circleX.value },
        { translateY: circleY.value },
      ],
      opacity: circleOpacity.value,
      backgroundColor,
    };
  });

  // Trigger animation on mount
  useEffect(() => {
    const timingConfig = {
      duration: 600,
      easing: Easing.out(Easing.ease),
    };

    if (delay > 0) {
      circleX.value = withDelay(
        delay,
        withTiming(finalTranslateX, timingConfig)
      );
      circleY.value = withDelay(
        delay,
        withTiming(finalTranslateY, timingConfig)
      );
      circleOpacity.value = withDelay(
        delay,
        withTiming(1, timingConfig)
      );
    } else {
      circleX.value = withTiming(finalTranslateX, timingConfig);
      circleY.value = withTiming(finalTranslateY, timingConfig);
      circleOpacity.value = withTiming(1, timingConfig);
    }
  }, [circleX, circleY, circleOpacity, finalTranslateX, finalTranslateY, delay]);

  const positionClass =
    position === "top-left" ? "top-0 left-0" : "bottom-0 right-0";

  return (
    <Animated.View
      className={`absolute ${positionClass} ${size} rounded-full`}
      style={circleAnimatedStyle}
    />
  );
}
