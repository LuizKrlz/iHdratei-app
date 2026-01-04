import { SegmentedControl } from "@/components/SegmentedControl";
import {
  formatDate,
  formatDateKey,
  formatMonthName,
  formatNumber,
  getDaysAgo,
  getMonthCalendarGrid,
  getShortDayName,
  getTodayKey,
  getWeekDates,
} from "@/utils/formatting";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useWater } from "./context/WaterContext";

type Period = "Day" | "Week" | "Month";

export default function History() {
  const { intakeHistory, getTotalForDate, unit, getGoal } = useWater();
  const [period, setPeriod] = useState<Period>("Week");
  const [showViewAllModal, setShowViewAllModal] = useState(false);

  const todayKey = getTodayKey();
  const goal = getGoal();
  const today = useMemo(() => new Date(), []);

  // Calculate Day data (today)
  const dayData = useMemo(() => {
    const total = getTotalForDate(todayKey);
    const percentage = goal > 0 ? Math.min(100, (total / goal) * 100) : 0;
    const records = intakeHistory[todayKey] || [];
    return {
      date: today,
      key: todayKey,
      total,
      percentage,
      records: records.length,
    };
  }, [today, todayKey, getTotalForDate, goal, intakeHistory]);

  // Calculate weekly data
  const weekDates = useMemo(() => {
    return getWeekDates(new Date());
  }, []);

  const weekData = useMemo(() => {
    return weekDates.map((date) => {
      const key = formatDateKey(date);
      const total = getTotalForDate(key);
      const percentage = goal > 0 ? Math.min(100, (total / goal) * 100) : 0;
      return { date, key, total, percentage, dayName: getShortDayName(date) };
    });
  }, [weekDates, getTotalForDate, goal]);

  // Calculate weekly total
  const weeklyTotal = useMemo(() => {
    return weekData.reduce((sum, day) => sum + day.total, 0);
  }, [weekData]);

  // Calculate daily average
  const dailyAverage = useMemo(() => {
    const daysWithData = weekData.filter((d) => d.total > 0).length || 1;
    return Math.round(weeklyTotal / daysWithData);
  }, [weekData, weeklyTotal]);

  // Find best day
  const bestDay = useMemo(() => {
    const sorted = [...weekData].sort((a, b) => b.total - a.total);
    return sorted[0];
  }, [weekData]);

  // Calculate monthly data
  const monthCalendarGrid = useMemo(() => {
    return getMonthCalendarGrid(today);
  }, [today]);

  const monthData = useMemo(() => {
    return monthCalendarGrid.map((week) =>
      week.map((date) => {
        if (!date) return null;
        const key = formatDateKey(date);
        const total = getTotalForDate(key);
        const percentage = goal > 0 ? Math.min(100, (total / goal) * 100) : 0;
        return { date, key, total, percentage, day: date.getDate() };
      })
    );
  }, [monthCalendarGrid, getTotalForDate, goal]);

  // Calculate monthly total
  const monthlyTotal = useMemo(() => {
    return monthData
      .flat()
      .filter((day) => day !== null)
      .reduce((sum, day) => sum + (day?.total || 0), 0);
  }, [monthData]);

  // Calculate monthly average
  const monthlyAverage = useMemo(() => {
    const daysWithData =
      monthData.flat().filter((day) => day !== null && day.total > 0).length ||
      1;
    return Math.round(monthlyTotal / daysWithData);
  }, [monthData, monthlyTotal]);

  // Find best day in month
  const bestDayInMonth = useMemo(() => {
    const allDays = monthData.flat().filter((day) => day !== null) as {
      date: Date;
      key: string;
      total: number;
      percentage: number;
      day: number;
    }[];
    const sorted = [...allDays].sort((a, b) => b.total - a.total);
    return sorted[0];
  }, [monthData]);

  // Get recent logs
  const recentLogs = useMemo(() => {
    const logs = [];
    for (let i = 0; i < 7; i++) {
      const date = getDaysAgo(i);
      const key = formatDateKey(date);
      const total = getTotalForDate(key);
      const records = intakeHistory[key] || [];

      if (total > 0 || i === 0) {
        logs.push({
          date,
          key,
          total,
          records: records.length,
          percentage: goal > 0 ? Math.min(100, (total / goal) * 100) : 0,
        });
      }
    }
    return logs;
  }, [intakeHistory, getTotalForDate, goal]);

  // Get all logs for View All modal
  const allLogs = useMemo(() => {
    const logs: {
      date: Date;
      key: string;
      total: number;
      records: number;
      percentage: number;
    }[] = [];
    const allKeys = Object.keys(intakeHistory).sort().reverse();

    for (const key of allKeys) {
      const date = new Date(key + "T00:00:00");
      if (isNaN(date.getTime())) continue;

      const total = getTotalForDate(key);
      const records = intakeHistory[key] || [];

      logs.push({
        date,
        key,
        total,
        records: records.length,
        percentage: goal > 0 ? Math.min(100, (total / goal) * 100) : 0,
      });
    }

    return logs;
  }, [intakeHistory, getTotalForDate, goal]);

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return "bg-green-500";
    if (percentage >= 75) return "bg-primary";
    if (percentage >= 50) return "bg-yellow-500";
    return "bg-red-400";
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-8"
      >
        {/* Header */}
        <View className="flex-row items-center px-4 py-4 pt-6 justify-between sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95">
          <View className="w-10" />
          <Text className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
            History
          </Text>
          <View className="w-10" />
        </View>

        {/* Segmented Control */}
        <View className="px-4 py-2">
          <SegmentedControl
            options={[
              { label: "Day", value: "Day" },
              { label: "Week", value: "Week" },
              { label: "Month", value: "Month" },
            ]}
            value={period}
            onValueChange={(value) => setPeriod(value as Period)}
          />
        </View>

        {/* Charts Section - Conditional based on period */}
        {period === "Day" && (
          <View className="flex-col gap-4 px-4 py-6">
            <View className="flex-col gap-1">
              <Text className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">
                Today&apos;s Hydration
              </Text>
              <View className="flex-row items-baseline gap-3">
                <Text className="text-slate-900 dark:text-white text-[32px] font-bold leading-tight">
                  {formatNumber(dayData.total)} {unit}
                </Text>
              </View>
              <Text className="text-gray-400 dark:text-gray-500 text-xs">
                Goal: {formatNumber(goal)} {unit}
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
                    of goal
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Stats Cards for Day view */}
        {period === "Day" && (
          <View className="flex-row gap-4 px-4 pb-2">
            <View className="flex-1 flex-col gap-3 rounded-xl p-5 border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm">
              <View className="flex-row items-center justify-between">
                <View className="rounded-full bg-primary/20 p-2">
                  <MaterialIcons name="water-drop" size={20} color="#2badee" />
                </View>
              </View>
              <View>
                <Text className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
                  {formatNumber(dayData.total)}{" "}
                  <Text className="text-sm font-normal text-gray-500">
                    {unit}
                  </Text>
                </Text>
                <Text className="text-gray-500 dark:text-gray-400 text-xs font-medium mt-1">
                  Today&apos;s Intake
                </Text>
              </View>
            </View>

            <View className="flex-1 flex-col gap-3 rounded-xl p-5 border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm">
              <View className="flex-row items-center justify-between">
                <View
                  className={`rounded-full p-2 ${
                    dayData.percentage >= 100
                      ? "bg-green-500/20"
                      : dayData.percentage >= 75
                        ? "bg-primary/20"
                        : dayData.percentage >= 50
                          ? "bg-yellow-500/20"
                          : "bg-red-400/20"
                  }`}
                >
                  <MaterialIcons
                    name={
                      dayData.percentage >= 100 ? "check-circle" : "trending-up"
                    }
                    size={20}
                    color={
                      dayData.percentage >= 100
                        ? "#22c55e"
                        : dayData.percentage >= 75
                          ? "#2badee"
                          : dayData.percentage >= 50
                            ? "#eab308"
                            : "#f87171"
                    }
                  />
                </View>
              </View>
              <View>
                <Text className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
                  {dayData.percentage.toFixed(0)}%
                </Text>
                <Text className="text-gray-500 dark:text-gray-400 text-xs font-medium mt-1">
                  Goal Progress
                </Text>
              </View>
            </View>
          </View>
        )}

        {period === "Week" && (
          <View className="flex-col gap-4 px-4 py-6">
            <View className="flex-col gap-1">
              <Text className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">
                Weekly Hydration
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
                vs. last week
              </Text>
            </View>

            {/* Graph Container */}
            <View className="relative mt-4 h-[220px] w-full">
              {/* Goal Line */}
              <View className="absolute top-[30%] left-0 w-full border-t border-dashed border-gray-400/30 z-10 flex-row items-center">
                <Text className="absolute right-0 -top-3 bg-background-light dark:bg-background-dark px-2 py-0.5 rounded text-[10px] font-semibold text-gray-700 dark:text-gray-300 border border-gray-300/50 dark:border-gray-600/50 z-20">
                  GOAL
                </Text>
              </View>

              {/* Bar Chart */}
              <View className="flex-row h-full gap-3 items-end justify-around pb-6 z-0">
                {weekData.map((day, index) => {
                  const isToday = day.key === todayKey;
                  const isHighest =
                    day.total === bestDay.total && day.total > 0;

                  return (
                    <View
                      key={day.key}
                      className="flex-col items-center gap-2 h-full justify-end flex-1"
                    >
                      <View className="relative w-full max-w-[24px] bg-gray-200 dark:bg-white/5 rounded-full h-[80%] overflow-hidden flex items-end">
                        <View
                          className={`w-full ${
                            isHighest ? "bg-primary" : "bg-primary/40"
                          } transition-all duration-300 rounded-full ${
                            isHighest ? "shadow-lg" : ""
                          }`}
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
                })}
              </View>
            </View>
          </View>
        )}

        {period === "Month" && (
          <View className="flex-col gap-4 px-4 py-6">
            <View className="flex-col gap-1">
              <Text className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">
                {formatMonthName(today)} Hydration
              </Text>
              <View className="flex-row items-baseline gap-3">
                <Text className="text-slate-900 dark:text-white text-[32px] font-bold leading-tight">
                  {formatNumber(monthlyTotal)} {unit}
                </Text>
              </View>
              <Text className="text-gray-400 dark:text-gray-500 text-xs">
                Average: {formatNumber(monthlyAverage)} {unit} per day
              </Text>
            </View>

            {/* Calendar Grid */}
            <View className="mt-4 w-full">
              {/* Day headers */}
              <View className="flex-row mb-2">
                {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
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

                      return (
                        <View
                          key={dayIndex}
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
                    })}
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Stats Cards - Conditional based on period */}
        {period === "Week" && (
          <View className="flex-row gap-4 px-4 pb-2">
            <View className="flex-1 flex-col gap-3 rounded-xl p-5 border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm">
              <View className="flex-row items-center justify-between">
                <View className="rounded-full bg-primary/20 p-2">
                  <MaterialIcons name="water-drop" size={20} color="#2badee" />
                </View>
              </View>
              <View>
                <Text className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
                  {formatNumber(dailyAverage)}{" "}
                  <Text className="text-sm font-normal text-gray-500">
                    {unit}
                  </Text>
                </Text>
                <Text className="text-gray-500 dark:text-gray-400 text-xs font-medium mt-1">
                  Daily Average
                </Text>
              </View>
            </View>

            <View className="flex-1 flex-col gap-3 rounded-xl p-5 border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm">
              <View className="flex-row items-center justify-between">
                <View className="rounded-full bg-yellow-500/20 p-2">
                  <MaterialIcons
                    name="emoji-events"
                    size={20}
                    color="#eab308"
                  />
                </View>
              </View>
              <View>
                <Text className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
                  {bestDay ? formatDate(bestDay.date).split(",")[0] : "N/A"}
                </Text>
                <Text className="text-gray-500 dark:text-gray-400 text-xs font-medium mt-1">
                  Best Day
                </Text>
              </View>
            </View>
          </View>
        )}

        {period === "Month" && (
          <View className="flex-row gap-4 px-4 pb-2">
            <View className="flex-1 flex-col gap-3 rounded-xl p-5 border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm">
              <View className="flex-row items-center justify-between">
                <View className="rounded-full bg-primary/20 p-2">
                  <MaterialIcons name="water-drop" size={20} color="#2badee" />
                </View>
              </View>
              <View>
                <Text className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
                  {formatNumber(monthlyAverage)}{" "}
                  <Text className="text-sm font-normal text-gray-500">
                    {unit}
                  </Text>
                </Text>
                <Text className="text-gray-500 dark:text-gray-400 text-xs font-medium mt-1">
                  Daily Average
                </Text>
              </View>
            </View>

            <View className="flex-1 flex-col gap-3 rounded-xl p-5 border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm">
              <View className="flex-row items-center justify-between">
                <View className="rounded-full bg-yellow-500/20 p-2">
                  <MaterialIcons
                    name="emoji-events"
                    size={20}
                    color="#eab308"
                  />
                </View>
              </View>
              <View>
                <Text className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
                  {bestDayInMonth ? `${bestDayInMonth.date.getDate()}` : "N/A"}
                </Text>
                <Text className="text-gray-500 dark:text-gray-400 text-xs font-medium mt-1">
                  Best Day
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Detailed Logs Header */}
        <View className="px-4 pb-2 pt-4 flex-row justify-between items-end">
          <Text className="text-slate-900 dark:text-white text-lg font-bold leading-tight">
            Detailed Logs
          </Text>
          <Pressable onPress={() => setShowViewAllModal(true)}>
            <Text className="text-primary text-sm font-medium">View All</Text>
          </Pressable>
        </View>

        {/* Logs List */}
        <View className="flex-col gap-3 px-4 pb-8">
          {recentLogs.map((log) => {
            const isToday = log.key === todayKey;
            const dateLabel = isToday
              ? "Today"
              : log.key === formatDateKey(getDaysAgo(1))
                ? "Yesterday"
                : formatDate(log.date);

            return (
              <View
                key={log.key}
                className="flex-row items-center justify-between p-4 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/5"
              >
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
                      {log.records} record{log.records !== 1 ? "s" : ""}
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
          })}
        </View>
      </ScrollView>

      {/* View All Modal */}
      <Modal
        visible={showViewAllModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowViewAllModal(false)}
      >
        <View className="flex-1">
          <Pressable
            className="absolute inset-0 bg-black/50"
            onPress={() => setShowViewAllModal(false)}
          />
          <View
            className="absolute bottom-0 left-0 right-0 bg-background-light dark:bg-background-dark rounded-t-3xl"
            style={{ maxHeight: "90%" }}
          >
            <SafeAreaView edges={["bottom"]} className="flex-1">
              {/* Modal Header */}
              <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-white/10">
                <Text className="text-slate-900 dark:text-white text-lg font-bold">
                  All Logs
                </Text>
                <Pressable onPress={() => setShowViewAllModal(false)}>
                  <MaterialIcons name="close" size={24} color="#64748b" />
                </Pressable>
              </View>

              {/* Modal Content */}
              <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerClassName="pb-4"
              >
                {allLogs.length === 0 ? (
                  <View className="items-center justify-center py-12 px-4">
                    <MaterialIcons
                      name="water-drop"
                      size={48}
                      color="#94a3b8"
                    />
                    <Text className="text-gray-500 dark:text-gray-400 text-sm mt-4">
                      No logs available
                    </Text>
                  </View>
                ) : (
                  <View className="flex-col gap-3 px-4 pt-4">
                    {allLogs.map((log) => {
                      const isToday = log.key === todayKey;
                      const dateLabel = isToday
                        ? "Today"
                        : log.key === formatDateKey(getDaysAgo(1))
                          ? "Yesterday"
                          : formatDate(log.date);

                      return (
                        <View
                          key={log.key}
                          className="flex-row items-center justify-between p-4 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/5"
                        >
                          <View className="flex-row items-center gap-4">
                            <View
                              className={`flex h-10 w-10 items-center justify-center rounded-full ${
                                isToday
                                  ? "bg-primary/10"
                                  : "bg-gray-100 dark:bg-white/5"
                              }`}
                            >
                              <MaterialIcons
                                name={
                                  isToday ? "local-drink" : "calendar-month"
                                }
                                size={20}
                                color={isToday ? "#2badee" : "#94a3b8"}
                              />
                            </View>
                            <View className="flex-col">
                              <Text className="text-slate-900 dark:text-white font-medium">
                                {dateLabel}
                              </Text>
                              <Text className="text-gray-500 dark:text-gray-400 text-xs">
                                {log.records} record
                                {log.records !== 1 ? "s" : ""}
                              </Text>
                            </View>
                          </View>
                          <View className="flex-col items-end gap-1">
                            <Text className="text-slate-900 dark:text-white font-bold">
                              {formatNumber(log.total)} {unit}
                            </Text>
                            <View className="h-1.5 w-16 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                              <View
                                className={`h-full ${getProgressColor(
                                  log.percentage
                                )} rounded-full`}
                                style={{
                                  width: `${Math.min(100, log.percentage)}%`,
                                }}
                              />
                            </View>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )}
              </ScrollView>
            </SafeAreaView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
