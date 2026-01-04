import React from 'react';
import { View, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolateColor,
} from 'react-native-reanimated';

interface ToggleSwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ value, onValueChange }) => {
  const translateX = useSharedValue(value ? 1 : 0);

  React.useEffect(() => {
    translateX.value = withSpring(value ? 1 : 0, {
      damping: 15,
      stiffness: 150,
    });
  }, [value]);

  const animatedTrackStyle = useAnimatedStyle(() => {
    // For dark mode, use different colors
    const offColor = '#334155'; // slate-700
    const onColor = '#2badee'; // primary
    const backgroundColor = interpolateColor(
      translateX.value,
      [0, 1],
      [offColor, onColor]
    );
    return { backgroundColor };
  });

  const animatedThumbStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value * 20 }], // 20px is the width difference
    };
  });

  return (
    <Pressable onPress={() => onValueChange(!value)}>
      <Animated.View
        className="w-11 h-6 rounded-full relative"
        style={animatedTrackStyle}
      >
        <Animated.View
          className="absolute top-[2px] left-[2px] w-5 h-5 bg-white rounded-full border border-slate-300 dark:border-slate-600"
          style={animatedThumbStyle}
        />
      </Animated.View>
    </Pressable>
  );
};

