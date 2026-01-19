import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useI18n } from "@/contexts/i18n-context";
import { formatDateKey, formatNumber, getDaysAgo } from "@/utils/formatting";
import { formatDateLocalized } from "@/utils/i18n-formatting";

interface LogItemData {
  date: Date;
  key: string;
  total: number;
  records: number;
  percentage: number;
}

interface LogItemProps {
  log: LogItemData;
  todayKey: string;
  unit: string;
  getProgressColor: (percentage: number) => string;
  onPress?: () => void;
}

export function LogItem({ log, todayKey, unit, getProgressColor, onPress }: LogItemProps) {
  const { t } = useI18n();
  const isToday = log.key === todayKey;
  const dateLabel = isToday
    ? t("history.today")
    : log.key === formatDateKey(getDaysAgo(1))
      ? t("history.yesterday")
      : formatDateLocalized(log.date);

  const content = (
    <View className="flex-row items-center justify-between p-4 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/5">
      <View className="flex-row items-center gap-4">
        <View
          className={`flex h-10 w-10 items-center justify-center rounded-full ${
            isToday ? "bg-primary/10" : "bg-gray-100 dark:bg-white/5"
          }`}
        >
          <MaterialIcons
            name={isToday ? "local-drink" : "calendar-month"}
            size={20}
            color={isToday ? "#2badee" : "#94a3b8"}
          />
        </View>
        <View className="flex-col">
          <Text className="text-slate-900 dark:text-white font-medium">
            {dateLabel}
          </Text>
          <Text className="text-gray-500 dark:text-gray-400 text-xs">
            {log.records} {log.records !== 1 ? t("history.records") : t("history.record")}
          </Text>
        </View>
      </View>
      <View className="flex-col items-end gap-1">
        <Text className="text-slate-900 dark:text-white font-bold">
          {formatNumber(log.total)} {unit}
        </Text>
        <View className="h-1.5 w-16 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
          <View
            className={`h-full ${getProgressColor(log.percentage)} rounded-full`}
            style={{ width: `${Math.min(100, log.percentage)}%` }}
          />
        </View>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} className="active:opacity-70">
        {content}
      </Pressable>
    );
  }

  return content;
}

