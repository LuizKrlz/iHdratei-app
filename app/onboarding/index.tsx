import { AnimatedLightLeakCircle } from "@/components/onboarding/animated-light-leak-circle";
import { colors } from "@/theme/constants";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import {
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Onboarding() {
  const router = useRouter();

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

  // Trigger animations on mount
  useEffect(() => {
    const timingConfig = {
      duration: 600,
      easing: Easing.out(Easing.ease),
    };

    // Title appears first after bottom circles finish (around 1000ms)
    titleOpacity.value = withDelay(1000, withTiming(1, timingConfig));
    titleTranslateY.value = withDelay(1000, withTiming(0, timingConfig));

    // Description appears slightly after title
    descriptionOpacity.value = withDelay(1200, withTiming(1, timingConfig));
    descriptionTranslateY.value = withDelay(1200, withTiming(0, timingConfig));
  }, [titleOpacity, titleTranslateY, descriptionOpacity, descriptionTranslateY]);

  const handleGetStarted = () => {
    router.push("/onboarding/goal");
  };

  return (
    <View className="flex-1 bg-background-light dark:bg-deep-blue">
      <StatusBar barStyle="light-content" />
      <View className="relative flex-1 w-full flex-col overflow-hidden bg-deep-blue">
        {/* Light Leak Effects - Top Left */}
        <View className="absolute top-0 left-0 w-96 h-96" pointerEvents="none">
          <AnimatedLightLeakCircle
            size="w-full h-full"
            finalTranslateX={-100}
            finalTranslateY={-100}
            backgroundColor={`${colors.primary}26`}
            delay={0}
          />
          <AnimatedLightLeakCircle
            size="w-3/4 h-3/4"
            finalTranslateX={-75}
            finalTranslateY={-75}
            backgroundColor={`${colors.primary}1F`}
            delay={100}
          />
          <AnimatedLightLeakCircle
            size="w-1/2 h-1/2"
            finalTranslateX={-50}
            finalTranslateY={-50}
            backgroundColor={`${colors.primary}19`}
            delay={200}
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
            backgroundColor={`${colors.primary}1A`}
            delay={850}
            position="bottom-right"
          />
          <AnimatedLightLeakCircle
            size="w-3/4 h-3/4"
            finalTranslateX={60}
            finalTranslateY={60}
            backgroundColor={`${colors.primary}14`}
            delay={950}
            position="bottom-right"
          />
        </View>

        {/* Main Content */}
        <View className="flex-1 flex flex-col justify-center relative z-10 px-6">
          {/* Water Drop Icon Section */}
          <View
            className="relative w-full flex items-center justify-center mb-10"
            style={{ height: 300 }}
          >
            {/* Background Glow Layers */}
            <View
              className="absolute w-72 h-72 rounded-full"
              style={styles.glowLayer1}
            />
            <View
              className="absolute w-48 h-48 rounded-full"
              style={styles.glowLayer2}
            />

            {/* Water Drop Container */}
            <View
              className="relative z-10 flex items-center justify-center w-52 h-52 rounded-full border"
              style={[
                styles.waterDropContainer,
                {
                  borderColor: `${colors.primary}4D`, // 30% opacity
                  backgroundColor: `${colors.primary}1A`, // 10% opacity
                },
              ]}
            >
              <MaterialIcons
                name="water-drop"
                size={130}
                color={colors.primary}
                style={styles.waterDropIcon}
              />
            </View>

            {/* Decorative Dots */}
            <View
              className="absolute bottom-12 right-12 w-3 h-3 rounded-full"
              style={styles.decorativeDot1}
            />
            <View
              className="absolute top-16 left-16 w-1.5 h-1.5 rounded-full"
              style={styles.decorativeDot2}
            />
          </View>

          {/* Welcome Text */}
          <Animated.View className="px-8 mt-10" style={titleAnimatedStyle}>
            <Text
              className="text-white tracking-tight text-[36px] font-bold leading-tight text-center"
              style={styles.neonText}
            >
              Welcome to iHdratei
            </Text>
          </Animated.View>

          {/* Description Text */}
          <Animated.View className="px-10 mt-5" style={descriptionAnimatedStyle}>
            <Text
              className="text-lg leading-relaxed text-center"
              style={{
                color: `${colors.primary}B3`, // 70% opacity
                fontFamily: "Lexend-Light",
              }}
            >
              Step into a world of vibrant health. Your journey to perfect
              hydration starts here.
            </Text>
          </Animated.View>
        </View>

        {/* Bottom Section */}
        <View className="relative z-10 px-8 pb-10 flex flex-col items-center">
          {/* Progress Indicators */}
          <View className="flex w-full flex-row items-center justify-center gap-3 py-10">
            <View
              className="h-1.5 w-10 rounded-full"
              style={styles.activeDot}
            />
            <View className="h-1.5 w-1.5 rounded-full bg-white/20" />
            <View className="h-1.5 w-1.5 rounded-full bg-white/20" />
          </View>

          {/* Get Started Button */}
          <Pressable
            onPress={handleGetStarted}
            className="w-full bg-primary rounded-2xl flex items-center justify-center h-16 active:scale-[0.97]"
            style={styles.getStartedButton}
          >
            <Text
              className="text-deep-blue font-bold text-lg"
              style={{ fontFamily: "Lexend-Bold" }}
            >
              Get Started
            </Text>
          </Pressable>

          {/* Bottom Divider */}
          <SafeAreaView edges={["bottom"]} />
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
  lightLeakTopLeft3: {
    // Transform and backgroundColor are now handled by AnimatedLightLeakCircle component
  },
  lightLeakBottomRight1: {
    // Transform and backgroundColor are now handled by AnimatedLightLeakCircle component
  },
  lightLeakBottomRight2: {
    // Transform and backgroundColor are now handled by AnimatedLightLeakCircle component
  },
  glowLayer1: {
    backgroundColor: `${colors.primary}1A`, // 10% opacity
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 60,
      },
      android: {
        elevation: 20,
      },
    }),
  },
  glowLayer2: {
    backgroundColor: `${colors.primary}33`, // 20% opacity
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 40,
      },
      android: {
        elevation: 15,
      },
    }),
  },
  waterDropContainer: {
    top: 0,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 30,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  waterDropIcon: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
      },
      android: {
        elevation: 5,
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
  neonText: {
    fontFamily: "Lexend-Bold",
    ...Platform.select({
      ios: {
        textShadowColor: `${colors.primary}66`, // 40% opacity
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
      },
      // Android doesn't support text shadow well, so we'll rely on color
    }),
  },
  activeDot: {
    backgroundColor: colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  getStartedButton: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 25,
      },
      android: {
        elevation: 12,
      },
    }),
  },
});
