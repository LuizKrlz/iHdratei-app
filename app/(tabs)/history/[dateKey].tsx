import { Container } from "@/components/container";
import { useI18n } from "@/contexts/i18n-context";
import { useDeleteRegister } from "@/hooks/use-delete-register";
import { useGetRegisterLogsByDate } from "@/hooks/use-get-register-logs-by-date";
import { useGetSettings } from "@/hooks/use-get-settings";
import {
  formatDateKey,
  formatNumber,
  getDaysAgo,
  getTodayKey,
  mlToOz,
  parseDateKey,
} from "@/utils/formatting";
import { formatDateLocalized } from "@/utils/i18n-formatting";
import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

export default function DayDetails() {
  const router = useRouter();
  const { t } = useI18n();
  const { dateKey } = useLocalSearchParams<{ dateKey: string }>();

  const date = useMemo(() => {
    if (!dateKey) return new Date();
    return parseDateKey(dateKey);
  }, [dateKey]);

  const { logs, totalMl, isLoading } = useGetRegisterLogsByDate(date);
  const { goal: goalMl, unit } = useGetSettings();
  const { deleteRegister, isPending: isDeleting } = useDeleteRegister();
  const todayKey = getTodayKey();

  // Use saved goal_ml for past days, current goal for today (fallback to current if null)
  const dayGoalMl = useMemo(() => {
    if (dateKey === todayKey) {
      return goalMl; // Use current goal for today
    }
    // For past days, use goal_ml from first log, fallback to current goal if null
    const firstLog = logs[0];
    return firstLog?.goal_ml ?? goalMl;
  }, [dateKey, todayKey, logs, goalMl]);

  const goal = unit === "oz" ? mlToOz(dayGoalMl) : dayGoalMl;
  const total = unit === "oz" ? mlToOz(totalMl) : totalMl;
  const percentage = goal > 0 ? Math.min(100, (total / goal) * 100) : 0;

  const isToday = dateKey === todayKey;
  const dateLabel = isToday
    ? t("history.today")
    : dateKey === formatDateKey(getDaysAgo(1))
      ? t("history.yesterday")
      : formatDateLocalized(date);

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return "bg-green-500";
    if (percentage >= 75) return "bg-primary";
    if (percentage >= 50) return "bg-yellow-500";
    return "bg-red-400";
  };

  // Sort logs by time (most recent first)
  const sortedLogs = useMemo(() => {
    return [...logs].sort((a, b) => {
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });
  }, [logs]);

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    return `${String(displayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
  };

  const handleDelete = (registerId: number) => {
    Alert.alert(t("history.deleteEntry"), t("history.deleteEntryConfirm"), [
      {
        text: t("common.cancel"),
        style: "cancel",
      },
      {
        text: t("history.delete"),
        style: "destructive",
        onPress: async () => {
          try {
            await deleteRegister(registerId);
          } catch {
            Alert.alert(t("settings.error"), t("settings.failedToSave"));
          }
        },
      },
    ]);
  };

  return (
    <Container>
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-4 pt-6">
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center gap-2"
        >
          <MaterialIcons name="arrow-back" size={24} color="#64748b" />
          <Text className="text-slate-900 dark:text-white text-lg font-bold">
            {dateLabel}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName={
          Platform.OS === "ios" ? "pb-safe-offset-16" : "pb-8"
        }
      >
        {/* Summary Card */}
        <View className="px-4 pt-4 pb-6">
          <View className="bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 p-6">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-col">
                <Text className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">
                  {t("history.totalIntake")}
                </Text>
                <Text className="text-slate-900 dark:text-white text-3xl font-bold mt-1">
                  {formatNumber(total)} {unit}
                </Text>
              </View>
              <View
                className={`h-16 w-16 rounded-full items-center justify-center ${
                  isToday ? "bg-primary/10" : "bg-gray-100 dark:bg-white/5"
                }`}
              >
                <MaterialIcons
                  name={isToday ? "local-drink" : "calendar-month"}
                  size={32}
                  color={isToday ? "#2badee" : "#94a3b8"}
                />
              </View>
            </View>

            <View className="mt-4">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-gray-500 dark:text-gray-400 text-sm">
                  Goal: {formatNumber(goal)} {unit}
                </Text>
                <Text className="text-slate-900 dark:text-white font-semibold">
                  {percentage.toFixed(0)}%
                </Text>
              </View>
              <View className="h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                <View
                  className={`h-full ${getProgressColor(percentage)} rounded-full`}
                  style={{ width: `${Math.min(100, percentage)}%` }}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Logs List */}
        <View className="px-4">
          <Text className="text-slate-900 dark:text-white text-lg font-bold mb-4">
            {t("history.allEntries")} ({sortedLogs.length})
          </Text>

          {isLoading ? (
            <View className="items-center justify-center py-12">
              <ActivityIndicator size="large" color="#2badee" />
            </View>
          ) : sortedLogs.length === 0 ? (
            <View className="items-center justify-center py-12 px-4">
              <MaterialIcons name="water-drop" size={48} color="#94a3b8" />
              <Text className="text-gray-500 dark:text-gray-400 text-sm mt-4">
                {t("history.noEntries")}
              </Text>
            </View>
          ) : (
            <View className="flex-col gap-3">
              {sortedLogs.map((log, index) => {
                const amount =
                  unit === "oz" ? mlToOz(log.amount_ml) : log.amount_ml;
                return (
                  <View
                    key={`${log.register_id}-${index}`}
                    className="flex-row items-center justify-between p-4 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10"
                  >
                    <View className="flex-row items-center gap-4">
                      <View className="h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <MaterialIcons
                          name="water-drop"
                          size={20}
                          color="#2badee"
                        />
                      </View>
                      <View className="flex-col">
                        <Text className="text-slate-900 dark:text-white font-medium">
                          {formatTime(log.created_at)}
                        </Text>
                        <Text className="text-gray-500 dark:text-gray-400 text-xs">
                          {t("history.entry")} #{index + 1}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-row items-center gap-3">
                      <Text className="text-slate-900 dark:text-white font-bold text-lg">
                        {formatNumber(amount)} {unit}
                      </Text>
                      <Pressable
                        onPress={() => handleDelete(log.register_id)}
                        disabled={isDeleting}
                        className="p-2"
                      >
                        <MaterialIcons
                          name="delete-outline"
                          size={20}
                          color={isDeleting ? "#94a3b8" : "#ef4444"}
                        />
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </Container>
  );
}
