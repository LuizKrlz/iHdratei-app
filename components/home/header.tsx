import { Text, useColorScheme, View } from "react-native";
import { useI18n } from "@/contexts/i18n-context";

export function HomeHeader() {
  const colorScheme = useColorScheme();
  const { t } = useI18n();
  const isDark = colorScheme === "dark";

  return (
    <View className="flex flex-col items-center px-6 py-6">
      <Text
        className={`text-5xl font-bold tracking-tight ${
          isDark ? "text-white" : "text-slate-900"
        }`}
        style={{
          textShadowColor: isDark ? "rgba(0, 209, 255, 0.6)" : "transparent",
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 8,
          color: isDark ? "#ffffff" : "#00D1FF",
        }}
      >
        iHdratei
      </Text>
      <Text
        className={`text-sm uppercase tracking-[0.2em] mt-1 ${
          isDark ? "text-white/40" : "text-slate-500"
        }`}
      >
        {t("home.dailyGoal")}
      </Text>
    </View>
  );
}
