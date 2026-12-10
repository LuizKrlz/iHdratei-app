import { colors } from "@/theme/constants";
import { MaterialIcons } from "@expo/vector-icons";
import { ReactNode, useEffect } from "react";
import {
  Platform,
  StyleSheet,
  useColorScheme,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  AnimatedStyle,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

type IconConfig = {
  name: keyof typeof MaterialIcons.glyphMap;
  size: number;
  color?: string;
  style?: AnimatedStyle<ViewStyle>;
};

interface AnimatedIconWithCirclesProps {
  icon: ReactNode | IconConfig;
  containerHeight?: number;
  iconSize?: number;
  mainContainerSize?: number;
  showDecorativeDots?: boolean;
  iconAnimation?: AnimatedStyle<ViewStyle>;
}

export function AnimatedIconWithCircles({
  icon,
  containerHeight = 280,
  iconSize = 75,
  mainContainerSize = 224,
  showDecorativeDots = false,
  iconAnimation,
}: AnimatedIconWithCirclesProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Animation values for each circle (scale and opacity)
  const backgroundGlowScale = useSharedValue(0.8);
  const backgroundGlowOpacity = useSharedValue(0);
  const ring1Scale = useSharedValue(0.8);
  const ring1Opacity = useSharedValue(0);
  const ring2Scale = useSharedValue(0.8);
  const ring2Opacity = useSharedValue(0);
  const mainContainerScale = useSharedValue(0.8);
  const mainContainerOpacity = useSharedValue(0);
  const outerGlowScale = useSharedValue(0.8);
  const outerGlowOpacity = useSharedValue(0);
  const innerContainerScale = useSharedValue(0.8);
  const innerContainerOpacity = useSharedValue(0);

  // Trigger sequential animations on mount
  useEffect(() => {
    const timingConfig = {
      duration: 600,
      easing: Easing.out(Easing.ease),
    };

    // Background glow - first (0ms delay)
    backgroundGlowScale.value = withDelay(0, withTiming(1, timingConfig));
    backgroundGlowOpacity.value = withDelay(0, withTiming(1, timingConfig));

    // Ring 1 - second (100ms delay)
    ring1Scale.value = withDelay(100, withTiming(1, timingConfig));
    ring1Opacity.value = withDelay(100, withTiming(1, timingConfig));

    // Ring 2 - third (200ms delay)
    ring2Scale.value = withDelay(200, withTiming(1, timingConfig));
    ring2Opacity.value = withDelay(200, withTiming(1, timingConfig));

    // Main container - fourth (300ms delay)
    mainContainerScale.value = withDelay(300, withTiming(1, timingConfig));
    mainContainerOpacity.value = withDelay(300, withTiming(1, timingConfig));

    // Outer glow - fifth (400ms delay)
    outerGlowScale.value = withDelay(400, withTiming(1, timingConfig));
    outerGlowOpacity.value = withDelay(400, withTiming(1, timingConfig));

    // Inner container - last (500ms delay)
    innerContainerScale.value = withDelay(500, withTiming(1, timingConfig));
    innerContainerOpacity.value = withDelay(500, withTiming(1, timingConfig));
  }, [
    backgroundGlowScale,
    backgroundGlowOpacity,
    ring1Scale,
    ring1Opacity,
    ring2Scale,
    ring2Opacity,
    mainContainerScale,
    mainContainerOpacity,
    outerGlowScale,
    outerGlowOpacity,
    innerContainerScale,
    innerContainerOpacity,
  ]);

  // Animated styles
  const backgroundGlowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: backgroundGlowScale.value }],
    opacity: backgroundGlowOpacity.value,
  }));

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));

  const mainContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: mainContainerScale.value }],
    opacity: mainContainerOpacity.value,
  }));

  const outerGlowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: outerGlowScale.value }],
    opacity: outerGlowOpacity.value,
  }));

  const innerContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: innerContainerScale.value }],
    opacity: innerContainerOpacity.value,
  }));

  // Render icon
  const renderIcon = () => {
    if (typeof icon === "object" && icon !== null && "name" in icon) {
      const iconConfig = icon as IconConfig;
      const iconElement = (
        <MaterialIcons
          name={iconConfig.name}
          size={iconConfig.size}
          color={iconConfig.color || colors.primary}
          style={(iconConfig.style as any) || styles.icon}
        />
      );
      return iconAnimation ? (
        <Animated.View
          style={[{ backgroundColor: "transparent" }, iconAnimation as any]}
        >
          {iconElement}
        </Animated.View>
      ) : (
        iconElement
      );
    }
    return iconAnimation ? (
      <Animated.View style={iconAnimation as any}>{icon}</Animated.View>
    ) : (
      icon
    );
  };

  // Calculate sizes
  const backgroundGlowSize = containerHeight + 40; // 320px for 280px container
  const ring1Size = 256;
  const ring2Size = 240;
  const outerGlowSize = 280;
  const innerPadding = 35;

  // Color values based on theme
  const getColor = (darkOpacity: string, lightOpacity: string) =>
    isDark
      ? `${colors.primary}${darkOpacity}`
      : `${colors.primary}${lightOpacity}`;

  return (
    <View
      className="w-full items-center justify-center mb-10 relative"
      style={{ height: containerHeight }}
    >
      {/* Background Glow Effect */}
      <Animated.View
        className="absolute rounded-full pointer-events-none"
        style={[
          styles.backgroundGlow,
          backgroundGlowStyle,
          {
            width: backgroundGlowSize,
            height: backgroundGlowSize,
            top: (containerHeight - backgroundGlowSize) / 2,
            alignSelf: "center",
            backgroundColor: getColor("1A", "08"), // 10% dark, 3% light
          },
        ]}
      />

      {/* Centered wrapper for all icon elements */}
      <View className="absolute top-0 left-0 right-0 bottom-0 items-center justify-center">
        {/* Outermost ring - 256px */}
        <Animated.View
          className="absolute rounded-full border"
          style={[
            styles.iconRing1,
            ring1Style,
            {
              width: ring1Size,
              height: ring1Size,
              borderColor: getColor("14", "08"), // 8% opacity
              backgroundColor: "transparent",
              top: (containerHeight - ring1Size) / 2,
              alignSelf: "center",
            },
          ]}
        />

        {/* Second ring - 240px */}
        <Animated.View
          className="absolute rounded-full border"
          style={[
            styles.iconRing2,
            ring2Style,
            {
              width: ring2Size,
              height: ring2Size,
              borderColor: getColor("1A", "0A"), // 10% opacity
              backgroundColor: getColor("0D", "05"), // 5% opacity
              top: (containerHeight - ring2Size) / 2,
              alignSelf: "center",
            },
          ]}
        />

        {/* Main container - 224px (or configurable) */}
        <Animated.View
          className="absolute items-center justify-center rounded-full border"
          style={[
            styles.iconContainer,
            mainContainerStyle,
            {
              width: mainContainerSize,
              height: mainContainerSize,
              borderColor: getColor("33", "1A"), // 20% opacity
              backgroundColor: getColor("0D", "05"), // 5% opacity
              top: (containerHeight - mainContainerSize) / 2,
              alignSelf: "center",
            },
          ]}
        >
          {/* Outer ring - 280px, centered within main container */}
          <Animated.View
            className="absolute rounded-full"
            style={[
              styles.iconOuterGlow,
              outerGlowStyle,
              {
                width: outerGlowSize,
                height: outerGlowSize,
                borderColor: getColor("1A", "0A"), // 10% opacity
                backgroundColor: getColor("0D", "05"), // 5% opacity
                top: (mainContainerSize - outerGlowSize) / 2,
                left: (mainContainerSize - outerGlowSize) / 2,
              },
            ]}
          />

          {/* Inner container with icon */}
          <Animated.View
            className="rounded-full border items-center justify-center"
            style={[
              styles.iconInnerContainer,
              innerContainerStyle,
              {
                borderColor: getColor("4D", "26"), // 30% opacity
                backgroundColor: getColor("1A", "0A"), // 10% opacity
                padding: innerPadding,
              },
            ]}
          >
            {renderIcon()}
          </Animated.View>
        </Animated.View>
      </View>

      {/* Decorative Dots (optional, for index.tsx style) */}
      {showDecorativeDots && (
        <>
          <View
            className="absolute bottom-12 right-12 w-3 h-3 rounded-full"
            style={styles.decorativeDot1}
          />
          <View
            className="absolute top-16 left-16 w-1.5 h-1.5 rounded-full"
            style={styles.decorativeDot2}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  backgroundGlow: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 100,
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
    }),
  },
  icon: {
    backgroundColor: "transparent",
    ...Platform.select({
      ios: {
        textShadowColor: `${colors.primary}CC`,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 12,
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
    }),
  },
  decorativeDot1: {
    backgroundColor: colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 15,
      },
      android: {
        elevation: 8,
      },
    }),
    opacity: 0.6,
  },
  decorativeDot2: {
    backgroundColor: colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 10,
      },
      android: {
        elevation: 5,
      },
    }),
    opacity: 0.4,
  },
});
