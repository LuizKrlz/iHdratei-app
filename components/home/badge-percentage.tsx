import { Text, useColorScheme, useWindowDimensions, View } from "react-native";

export function BadgePercentage({ percentage }: { percentage: number }) {
  const colorScheme = useColorScheme();
  const { height } = useWindowDimensions();
  const isDark = colorScheme === "dark";

  return (
    <View
      className={`absolute border border-primary/30 px-5 py-1 md:py-2 bg-white dark:bg-surface-blue rounded-full`}
      style={[
        {
          shadowColor: "#00D1FF",
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: isDark ? 0.4 : 0.2,
          shadowRadius: 15,
          elevation: 8,
          transform: [{ translateY: height > 700 ? 220 : 130 }],
        },
      ]}
    >
      <Text className="text-primary font-bold text-sm md:text-base">
        {percentage}%
      </Text>
    </View>
  );
}
