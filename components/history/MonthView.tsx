import { Pressable, Text, View } from "react-native";
import { formatNumber } from "@/utils/formatting";
import { formatMonthNameLocalized, getWeekDayHeaders } from "@/utils/i18n-formatting";
import { useI18n } from "@/contexts/i18n-context";
import { StatsCard } from "./StatsCard";

interface MonthDayData {
  date: Date;
  key: string;
  total: number;
  percentage: number;
  day: number;
}

type MonthData = (MonthDayData | null)[][];

interface MonthViewProps {
  monthData: MonthData;
  monthlyTotal: number;
  monthlyAverage: number;
  bestDayInMonth: MonthDayData | null;
  goal: number;
  unit: string;
  todayKey: string;
  today: Date;
  onDayPress?: (dateKey: string) => void;
}

export function MonthView({
  monthData,
  monthlyTotal,
  monthlyAverage,
  bestDayInMonth,
  unit,
  todayKey,
  today,
  onDayPress,
}: MonthViewProps) {
  const { t } = useI18n();
  const weekDayHeaders = getWeekDayHeaders();
  return (
    <>
      <View className="flex-col gap-4 px-4 py-6">
        <View className="flex-col gap-1">
          <Text className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">
            {formatMonthNameLocalized(today)} {t("history.monthHydration")}
          </Text>
          <View className="flex-row items-baseline gap-3">
            <Text className="text-slate-900 dark:text-white text-[32px] font-bold leading-tight">
              {formatNumber(monthlyTotal)} {unit}
            </Text>
          </View>
          <Text className="text-gray-400 dark:text-gray-500 text-xs">
            {t("history.averagePerDay")} {formatNumber(monthlyAverage)} {unit} {t("history.perDay")}
          </Text>
        </View>

        {/* Calendar Grid */}
        <View className="mt-4 w-full">
          {/* Day headers */}
          <View className="flex-row mb-2">
            {weekDayHeaders.map((day, index) => (
              <View key={index} className="flex-1 items-center">
                <Text className="text-gray-500 dark:text-gray-400 text-xs font-medium">
                  {day}
                </Text>
              </View>
            ))}
          </View>

          {/* Calendar grid */}
          <View className="flex-col gap-1">
            {monthData.map((week, weekIndex) => (
              <View key={weekIndex} className="flex-row gap-1">
                {week.map((day, dayIndex) => {
                  if (!day) {
                    return (
                      <View
                        key={dayIndex}
                        className="flex-1 aspect-square"
                      />
                    );
                  }
                  const isToday = day.key === todayKey;
                  const isCurrentMonth =
                    day.date.getMonth() === today.getMonth();
                  const intensity = Math.min(100, day.percentage);

                  const dayContent = (
                    <View
                      className={`flex-1 aspect-square rounded-lg border ${
                        isToday
                          ? "border-primary border-2"
                          : "border-gray-200 dark:border-white/10"
                      } ${
                        isCurrentMonth
                          ? "bg-white dark:bg-white/5"
                          : "bg-gray-50 dark:bg-white/2"
                      } items-center justify-center p-1`}
                    >
                      <Text
                        className={`text-xs font-medium ${
                          isToday
                            ? "text-primary"
                            : isCurrentMonth
                              ? "text-slate-900 dark:text-white"
                              : "text-gray-400 dark:text-gray-600"
                        }`}
                      >
                        {day.day}
                      </Text>
                      {day.total > 0 && (
                        <View
                          className={`absolute bottom-1 left-1 right-1 h-1 rounded-full ${
                            intensity >= 100
                              ? "bg-green-500"
                              : intensity >= 75
                                ? "bg-primary"
                                : intensity >= 50
                                  ? "bg-yellow-500"
                                  : "bg-red-400"
                          }`}
                          style={{
                            opacity: Math.max(0.3, intensity / 100),
                          }}
                        />
                      )}
                    </View>
                  );

                  if (onDayPress) {
                    return (
                      <Pressable
                        key={dayIndex}
                        onPress={() => onDayPress(day.key)}
                        className="flex-1 active:opacity-70"
                      >
                        {dayContent}
                      </Pressable>
                    );
                  }

                  return (
                    <View key={dayIndex}>
                      {dayContent}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Stats Cards for Month view */}
      <View className="flex-row gap-4 px-4 pb-2">
        <StatsCard
          icon="water-drop"
          iconColor="#2badee"
          iconBgColor="bg-primary/20"
          value={monthlyAverage}
          label={t("history.dailyAverage")}
          unit={unit}
        />

        <StatsCard
          icon="emoji-events"
          iconColor="#eab308"
          iconBgColor="bg-yellow-500/20"
          value={bestDayInMonth ? `${bestDayInMonth.date.getDate()}` : "N/A"}
          label={t("history.bestDay")}
        />
      </View>
    </>
  );
}

