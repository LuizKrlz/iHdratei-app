import { Text, View } from "react-native";
import { formatNumber } from "@/utils/formatting";
import { useI18n } from "@/contexts/i18n-context";
import { StatsCard } from "./StatsCard";

interface DayData {
  date: Date;
  key: string;
  total: number;
  percentage: number;
  records: number;
}

interface DayViewProps {
  dayData: DayData;
  goal: number;
  unit: string;
}

export function DayView({ dayData, goal, unit }: DayViewProps) {
  const { t } = useI18n();
  const getProgressIcon = () => {
    if (dayData.percentage >= 100) {
      return {
        name: "check-circle" as const,
        color: "#22c55e",
        bgColor: "bg-green-500/20",
      };
    }
    if (dayData.percentage >= 75) {
      return {
        name: "trending-up" as const,
        color: "#2badee",
        bgColor: "bg-primary/20",
      };
    }
    if (dayData.percentage >= 50) {
      return {
        name: "trending-up" as const,
        color: "#eab308",
        bgColor: "bg-yellow-500/20",
      };
    }
    return {
      name: "trending-up" as const,
      color: "#f87171",
      bgColor: "bg-red-400/20",
    };
  };

  const progressIcon = getProgressIcon();

  return (
    <>
      <View className="flex-col gap-4 px-4 py-6">
        <View className="flex-col gap-1">
          <Text className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">
            {t("history.todayHydration")}
          </Text>
          <View className="flex-row items-baseline gap-3">
            <Text className="text-slate-900 dark:text-white text-[32px] font-bold leading-tight">
              {formatNumber(dayData.total)} {unit}
            </Text>
          </View>
          <Text className="text-gray-400 dark:text-gray-500 text-xs">
            {t("history.goal")}: {formatNumber(goal)} {unit}
          </Text>
        </View>

        {/* Progress Circle/Bar */}
        <View className="mt-4 h-[200px] w-full items-center justify-center">
          <View className="relative w-48 h-48 items-center justify-center">
            <View className="absolute w-full h-full rounded-full border-8 border-gray-200 dark:border-white/10" />
            <View
              className="absolute w-full h-full rounded-full border-8 border-primary"
              style={{
                borderTopColor:
                  dayData.percentage >= 25 ? "#2badee" : "transparent",
                borderRightColor:
                  dayData.percentage >= 50 ? "#2badee" : "transparent",
                borderBottomColor:
                  dayData.percentage >= 75 ? "#2badee" : "transparent",
                borderLeftColor:
                  dayData.percentage >= 100 ? "#2badee" : "transparent",
                transform: [{ rotate: "-90deg" }],
              }}
            />
            <View className="items-center">
              <Text className="text-slate-900 dark:text-white text-4xl font-bold">
                {dayData.percentage.toFixed(0)}%
              </Text>
              <Text className="text-gray-500 dark:text-gray-400 text-sm">
                {t("history.ofGoal")}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Stats Cards for Day view */}
      <View className="flex-row gap-4 px-4 pb-2">
        <StatsCard
          icon="water-drop"
          iconColor="#2badee"
          iconBgColor="bg-primary/20"
          value={dayData.total}
          label={t("history.todayIntake")}
          unit={unit}
        />

        <StatsCard
          icon={progressIcon.name}
          iconColor={progressIcon.color}
          iconBgColor={progressIcon.bgColor}
          value={`${dayData.percentage.toFixed(0)}%`}
          label={t("history.goalProgress")}
        />
      </View>
    </>
  );
}

