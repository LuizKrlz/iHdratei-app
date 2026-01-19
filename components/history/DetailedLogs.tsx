import { Text, View } from "react-native";
import { useI18n } from "@/contexts/i18n-context";
import { LogItem } from "./LogItem";

interface LogData {
  date: Date;
  key: string;
  total: number;
  records: number;
  percentage: number;
}

interface DetailedLogsProps {
  recentLogs: LogData[];
  todayKey: string;
  unit: string;
  getProgressColor: (percentage: number) => string;
  onItemPress?: (dateKey: string) => void;
}

export function DetailedLogs({
  recentLogs,
  todayKey,
  unit,
  getProgressColor,
  onItemPress,
}: DetailedLogsProps) {
  const { t } = useI18n();
  return (
    <>
      {/* Detailed Logs Header */}
      <View className="px-4 pb-2 pt-4">
        <Text className="text-slate-900 dark:text-white text-lg font-bold leading-tight">
          {t("history.detailedLogs")}
        </Text>
      </View>

      {/* Logs List */}
      <View className="flex-col gap-3 px-4 pb-8">
        {recentLogs.map((log) => (
          <LogItem
            key={log.key}
            log={log}
            todayKey={todayKey}
            unit={unit}
            getProgressColor={getProgressColor}
            onPress={onItemPress ? () => onItemPress(log.key) : undefined}
          />
        ))}
      </View>
    </>
  );
}

