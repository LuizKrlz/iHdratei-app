import { StyleSheet, Text, useColorScheme, View } from "react-native";

export function BadgePercentage({ percentage }: { percentage: number }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View
      className={`absolute -bottom-2 border border-primary/30 px-5 py-2 rounded-full ${
        isDark ? "bg-surface-blue" : "bg-white"
      }`}
      style={[
        styles.neonGlow,
        {
          shadowColor: "#00D1FF",
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: isDark ? 0.4 : 0.2,
          shadowRadius: 15,
          elevation: 8,
        },
      ]}
    >
      <Text className="text-primary font-bold text-base">{percentage}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  neonGlow: {
    // Additional glow effect
  },
});
