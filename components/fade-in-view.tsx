import { useEffect } from "react";
import { Dimensions } from "react-native";
import Animated, {
  measure,
  useAnimatedRef,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnUI } from "react-native-worklets";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

type Props = {
  children: React.ReactNode;
  duration?: number;
};

export function FadeInView({ children, duration = 500 }: Props) {
  const viewRef = useAnimatedRef<Animated.View>();
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(16);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  useEffect(() => {
    const animation = () => {
      "worklet";
      const measured = measure(viewRef);

      if (measured) {
        opacity.value = withTiming(1, { duration });
        translateY.value = withTiming(0, { duration });
      }
    };

    scheduleOnUI(animation);
  }, [duration, opacity, translateY, viewRef]);

  return (
    <Animated.View ref={viewRef} style={animatedStyle}>
      {children}
    </Animated.View>
  );
}
