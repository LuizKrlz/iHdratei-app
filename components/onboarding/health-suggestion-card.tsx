import { colors } from "@/theme/constants";
import { useI18n } from "@/contexts/i18n-context";
import { MaterialIcons } from "@expo/vector-icons";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";

type HealthSuggestionCardProps = {
  recommendedValue: number; // em ml
  onApply?: () => void;
};

export function HealthSuggestionCard({
  recommendedValue,
  onApply,
}: HealthSuggestionCardProps) {
  const colorScheme = useColorScheme();
  const { t } = useI18n();

  return (
    <Pressable
      onPress={onApply}
      className={`mt-12 p-5 rounded-2xl flex items-center gap-5 flex-row border ${
        colorScheme === "dark"
          ? "bg-surface-blue border-white/10"
          : "bg-surface-light border-slate-200"
      }`}
      style={styles.card}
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
          className="text-slate-500 dark:text-white/40 text-[10px] uppercase tracking-[0.15em] font-bold mb-1"
          style={{ fontFamily: "Lexend-Bold" }}
        >
          {t("onboarding.goal.healthSuggestion")}
        </Text>
        <Text
          className="text-slate-900 dark:text-white text-lg font-semibold"
          style={{ fontFamily: "Lexend-SemiBold" }}
        >
          {recommendedValue.toLocaleString("en-US")} {t("onboarding.goal.mlPerDay")}
        </Text>
      </View>

      {/* Chevron */}
      <View>
        <MaterialIcons
          name="chevron-right"
          size={24}
          color={
            colorScheme === "dark"
              ? "rgba(255, 255, 255, 0.2)"
              : "rgba(0, 0, 0, 0.3)"
          }
        />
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
