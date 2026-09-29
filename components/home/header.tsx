import { useI18n } from "@/contexts/i18n-context";
import { Text, useColorScheme, View } from "react-native";

export function HomeHeader() {
  const colorScheme = useColorScheme();
  const { t } = useI18n();
  const isDark = colorScheme === "dark";

  return (
    <View className="flex flex-col items-center px-6 py-6">
      <Text
        className={`text-3xl md:text-5xl font-bold tracking-tight text-white dark:text-slate-900`}
        style={{
          color: isDark ? "#ffffff" : "#00D1FF",
        }}
      >
        iHdratei
      </Text>
      <Text
        className={`text-xs md:text-sm uppercase tracking-[0.2em] text-slate-500 dark:text-white/40 mt-1`}
      >
        {t("home.dailyGoal")}
      </Text>
    </View>
  );
}
