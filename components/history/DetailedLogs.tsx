import { Pressable, Text, View } from "react-native";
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
  onViewAllPress: () => void;
}

export function DetailedLogs({
  recentLogs,
  todayKey,
  unit,
  getProgressColor,
  onViewAllPress,
}: DetailedLogsProps) {
  return (
    <>
      {/* Detailed Logs Header */}
      <View className="px-4 pb-2 pt-4 flex-row justify-between items-end">
        <Text className="text-slate-900 dark:text-white text-lg font-bold leading-tight">
          Detailed Logs
        </Text>
        <Pressable onPress={onViewAllPress}>
          <Text className="text-primary text-sm font-medium">View All</Text>
        </Pressable>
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
          />
        ))}
      </View>
    </>
  );
}

