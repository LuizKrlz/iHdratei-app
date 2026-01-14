import { colors } from "@/theme/constants";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function Onboarding() {
  const router = useRouter();

  const handleGetStarted = () => {
    router.push("/onboarding/goal");
  };

  return (
    <View className="flex-1 bg-background-light dark:bg-deep-blue">
      <StatusBar barStyle="light-content" />
      <View className="relative flex-1 w-full flex-col overflow-hidden bg-deep-blue">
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
          <View
            className="absolute top-0 left-0 w-1/2 h-1/2 rounded-full"
            style={styles.lightLeakTopLeft3}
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
          <View
            className="absolute bottom-0 right-0 w-3/4 h-3/4 rounded-full"
            style={styles.lightLeakBottomRight2}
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
          <View className="px-8 mt-10">
            <Text
              className="text-white tracking-tight text-[36px] font-bold leading-tight text-center"
              style={styles.neonText}
            >
              Welcome to iHdratei
            </Text>
          </View>

          {/* Description Text */}
          <View className="px-10 mt-5">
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
          </View>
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
          <View className="mt-8 h-1 w-32 bg-white/20 rounded-full" />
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
  lightLeakTopLeft3: {
    backgroundColor: `${colors.primary}19`, // 10% opacity
    transform: [{ translateX: -50 }, { translateY: -50 }],
  },
  lightLeakBottomRight1: {
    backgroundColor: `${colors.primary}1A`, // 10% opacity
    transform: [{ translateX: 80 }, { translateY: 80 }],
  },
  lightLeakBottomRight2: {
    backgroundColor: `${colors.primary}14`, // 8% opacity
    transform: [{ translateX: 60 }, { translateY: 60 }],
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
