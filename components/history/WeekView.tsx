import { formatNumber } from "@/utils/formatting";
import { formatDateLocalized, getShortDayNameLocalized } from "@/utils/i18n-formatting";
import { useI18n } from "@/contexts/i18n-context";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { StatsCard } from "./StatsCard";

interface WeekDayData {
  date: Date;
  key: string;
  total: number;
  percentage: number;
  dayName: string;
}

interface WeekViewProps {
  weekData: WeekDayData[];
  weeklyTotal: number;
  dailyAverage: number;
  bestDay: WeekDayData | null;
  goal: number;
  unit: string;
  todayKey: string;
  onDayPress?: (dateKey: string) => void;
}

export function WeekView({
  weekData,
  weeklyTotal,
  dailyAverage,
  bestDay,
  unit,
  todayKey,
  onDayPress,
}: WeekViewProps) {
  const { t } = useI18n();
  return (
    <>
      <View className="flex-col gap-4 px-4 py-6">
        <View className="flex-col gap-1">
          <Text className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">
            {t("history.weeklyHydration")}
          </Text>
          <View className="flex-row items-baseline gap-3">
            <Text className="text-slate-900 dark:text-white text-[32px] font-bold leading-tight">
              {formatNumber(weeklyTotal)} {unit}
            </Text>
            <View className="flex-row items-center gap-1 bg-green-500/10 px-2 py-0.5 rounded">
              <MaterialIcons name="trending-up" size={16} color="#22c55e" />
              <Text className="text-green-600 dark:text-green-400 text-sm font-medium">
                +5%
              </Text>
            </View>
          </View>
          <Text className="text-gray-400 dark:text-gray-500 text-xs">
            {t("history.vsLastWeek")}
          </Text>
        </View>

        {/* Graph Container */}
        <View className="relative mt-4 h-[220px] w-full">
          {/* Goal Line */}
          <View className="absolute top-[30%] left-0 w-full border-t border-dashed border-gray-400/30 z-10 flex-row items-center">
            <Text className="absolute right-0 -top-3 bg-background-light dark:bg-background-dark px-2 py-0.5 rounded text-[10px] font-semibold text-gray-700 dark:text-gray-300 border border-gray-300/50 dark:border-gray-600/50 z-20">
              {t("history.goalLabel")}
            </Text>
          </View>

          {/* Bar Chart */}
          <View className="flex-row h-full gap-3 items-end justify-around pb-6 z-0">
            {weekData.map((day) => {
              const isToday = day.key === todayKey;
              const isHighest =
                bestDay && day.total === bestDay.total && day.total > 0;

              const dayContent = (
                <View
                  className="flex-col items-center gap-2 h-full justify-end flex-1"
                >
                  <View className="relative w-full max-w-[24px] bg-gray-200 dark:bg-white/5 rounded-full h-[80%] overflow-hidden">
                    <View
                      className={`w-full absolute bottom-0 ${
                        isHighest ? "bg-primary" : "bg-primary/40"
                      } transition-all duration-300 rounded-full`}
                      style={{
                        height: `${day.percentage}%`,
                        shadowColor: isHighest ? "#2badee" : "transparent",
                        shadowOpacity: isHighest ? 0.3 : 0,
                      }}
                    />
                  </View>
                  <Text
                    className={`${
                      isToday
                        ? "text-slate-900 dark:text-white font-bold"
                        : "text-gray-500 dark:text-gray-400"
                    } text-[12px]`}
                  >
                    {day.dayName}
                  </Text>
                </View>
              );

              if (onDayPress) {
                return (
                  <Pressable
                    key={day.key}
                    onPress={() => onDayPress(day.key)}
                    className="active:opacity-70 flex-1"
                  >
                    {dayContent}
                  </Pressable>
                );
              }

              return (
                <View key={day.key}>
                  {dayContent}
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Stats Cards for Week view */}
      <View className="flex-row gap-4 px-4 pb-2">
        <StatsCard
          icon="water-drop"
          iconColor="#2badee"
          iconBgColor="bg-primary/20"
          value={dailyAverage}
          label={t("history.dailyAverage")}
          unit={unit}
        />

        <StatsCard
          icon="emoji-events"
          iconColor="#eab308"
          iconBgColor="bg-yellow-500/20"
          value={bestDay ? formatDateLocalized(bestDay.date).split(",")[0] : "N/A"}
          label={t("history.bestDay")}
        />
      </View>
    </>
  );
}
