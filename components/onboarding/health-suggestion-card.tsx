import { colors } from "@/theme/constants";
import { MaterialIcons } from "@expo/vector-icons";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

type HealthSuggestionCardProps = {
  recommendedValue: number; // em ml
  onApply?: () => void;
};

export function HealthSuggestionCard({
  recommendedValue,
  onApply,
}: HealthSuggestionCardProps) {
  return (
    <Pressable
      onPress={onApply}
      className="mt-12 p-5 rounded-2xl flex items-center gap-5 flex-row"
      style={[
        {
          backgroundColor: colors.surfaceBlue,
          borderWidth: 1,
          borderColor: "rgba(255, 255, 255, 0.1)",
        },
        styles.card,
      ]}
    >
      {/* Icon */}
      <View
        className="size-12 rounded-2xl flex items-center justify-center"
        style={{ backgroundColor: `${colors.primary}1A` }} // 10% opacity
      >
        <MaterialIcons
          name="verified"
          size={28}
          color={colors.primary}
          style={{ fontVariationSettings: "'FILL' 0" }}
        />
      </View>

      {/* Content */}
      <View className="flex-1">
        <Text
          className="text-white/40 text-[10px] uppercase tracking-[0.15em] font-bold mb-1"
          style={{ fontFamily: "Lexend-Bold" }}
        >
          Health Suggestion
        </Text>
        <Text
          className="text-white text-lg font-semibold"
          style={{ fontFamily: "Lexend-SemiBold" }}
        >
          {recommendedValue.toLocaleString("en-US")} ml per day
        </Text>
      </View>

      {/* Chevron */}
      <View className="text-white/20">
        <MaterialIcons name="chevron-right" size={24} color="rgba(255, 255, 255, 0.2)" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 30,
      },
      android: {
        elevation: 8,
      },
    }),
  },
});
