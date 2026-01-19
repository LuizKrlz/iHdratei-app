import { formatNumber } from "@/utils/formatting";
import { useI18n } from "@/contexts/i18n-context";
import { Text, View } from "react-native";

type THeaderGoalProps = {
  todayIntake: number;
  goal: number;
  unit: "ml" | "oz";
};

export function HeaderGoal({ todayIntake, goal, unit }: THeaderGoalProps) {
  const { t } = useI18n();
  return (
    <View className="text-center mb-8 z-10">
      <View className="flex-row items-baseline justify-center gap-1">
        <Text className="text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {formatNumber(todayIntake)}
        </Text>
        <Text className="text-xl font-medium text-slate-400">{unit}</Text>
      </View>
      <Text className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
        {t("home.goal")}: {formatNumber(goal)} {unit}
      </Text>
    </View>
  );
}
