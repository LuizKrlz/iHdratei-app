import { Container } from "@/components/container";
import { DayView } from "@/components/history/DayView";
import { DetailedLogs } from "@/components/history/DetailedLogs";
import { MonthView } from "@/components/history/MonthView";
import { WeekView } from "@/components/history/WeekView";
import { SegmentedControl } from "@/components/segmented-control";
import { useI18n } from "@/contexts/i18n-context";
import { useGetAggregatedLogsByDate } from "@/hooks/use-get-aggregated-logs-by-date";
import { useGetSettings } from "@/hooks/use-get-settings";
import {
  formatDateKey,
  getDaysAgo,
  getMonthCalendarGrid,
  getMonthEnd,
  getMonthStart,
  getTodayKey,
  getWeekDates,
  getWeekStart,
  mlToOz,
} from "@/utils/formatting";
import { getShortDayNameLocalized } from "@/utils/i18n-formatting";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, ScrollView, Text, View } from "react-native";

type Period = "Day" | "Week" | "Month";

export default function History() {
  const router = useRouter();
  const { goal: goalMl, unit } = useGetSettings();
  const { t } = useI18n();
  const [period, setPeriod] = useState<Period>("Week");

  const todayKey = getTodayKey();
  const today = useMemo(() => new Date(), []);
  // Current goal converted to selected unit (for components that need it)
  const currentGoal = unit === "oz" ? mlToOz(goalMl) : goalMl;

  // Get today's logs
  const { logs: todayLogs } = useGetAggregatedLogsByDate(today, today);

  const dayData = useMemo(() => {
    const todayLog = todayLogs.find((log) => log.key === todayKey);
    const totalMl = todayLog?.total || 0;
    const total = unit === "oz" ? mlToOz(totalMl) : totalMl;
    // For today, use current goal from settings
    const dayGoalMl = goalMl;
    const dayGoal = unit === "oz" ? mlToOz(dayGoalMl) : dayGoalMl;
    const percentage = dayGoal > 0 ? Math.min(100, (total / dayGoal) * 100) : 0;
    const records = todayLog?.records || 0;

    return {
      date: today,
      key: todayKey,
      total,
      percentage,
      records,
    };
  }, [today, todayKey, todayLogs, goalMl, unit]);

  // Calculate weekly data
  const weekDates = useMemo(() => {
    return getWeekDates(today);
  }, [today]);

  const weekStart = useMemo(() => getWeekStart(today), [today]);
  const weekEnd = useMemo(() => {
    const end = new Date(weekStart);
    end.setDate(end.getDate() + 6);
    return end;
  }, [weekStart]);

  const { logs: weekLogs } = useGetAggregatedLogsByDate(weekStart, weekEnd);

  const weekData = useMemo(() => {
    return weekDates.map((date) => {
      const key = formatDateKey(date);
      const dayLog = weekLogs.find((log) => log.key === key);
      const totalMl = dayLog?.total || 0;
      const total = unit === "oz" ? mlToOz(totalMl) : totalMl;
      // Use saved goal_ml for past days, current goal for today (fallback to current if null)
      const isToday = key === todayKey;
      const dayGoalMl = isToday ? goalMl : (dayLog?.goal_ml ?? goalMl);
      const dayGoal = unit === "oz" ? mlToOz(dayGoalMl) : dayGoalMl;
      const percentage =
        dayGoal > 0 ? Math.min(100, (total / dayGoal) * 100) : 0;
      return {
        date,
        key,
        total,
        percentage,
        dayName: getShortDayNameLocalized(date),
      };
    });
  }, [weekDates, weekLogs, goalMl, unit, todayKey]);

  // Calculate weekly total
  const weeklyTotal = useMemo(() => {
    const totalMl = weekLogs.reduce((sum, log) => sum + log.total, 0);
    return unit === "oz" ? mlToOz(totalMl) : totalMl;
  }, [weekLogs, unit]);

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

  const monthStart = useMemo(() => getMonthStart(today), [today]);
  const monthEnd = useMemo(() => getMonthEnd(today), [today]);

  const { logs: monthLogs } = useGetAggregatedLogsByDate(monthStart, monthEnd);

  const monthData = useMemo(() => {
    return monthCalendarGrid.map((week) =>
      week.map((date) => {
        if (!date) return null;
        const key = formatDateKey(date);
        const dayLog = monthLogs.find((log) => log.key === key);
        const totalMl = dayLog?.total || 0;
        const total = unit === "oz" ? mlToOz(totalMl) : totalMl;
        // Use saved goal_ml for past days, current goal for today (fallback to current if null)
        const isToday = key === todayKey;
        const dayGoalMl = isToday ? goalMl : (dayLog?.goal_ml ?? goalMl);
        const dayGoal = unit === "oz" ? mlToOz(dayGoalMl) : dayGoalMl;
        const percentage =
          dayGoal > 0 ? Math.min(100, (total / dayGoal) * 100) : 0;
        return { date, key, total, percentage, day: date.getDate() };
      }),
    );
  }, [monthCalendarGrid, monthLogs, goalMl, unit, todayKey]);

  // Calculate monthly total
  const monthlyTotal = useMemo(() => {
    const totalMl = monthLogs.reduce((sum, log) => sum + log.total, 0);
    return unit === "oz" ? mlToOz(totalMl) : totalMl;
  }, [monthLogs, unit]);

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

  // Get recent logs (last 7 days)
  const recentLogsStartDate = useMemo(() => getDaysAgo(6), []);
  const { logs: recentLogsData } = useGetAggregatedLogsByDate(
    recentLogsStartDate,
    today,
  );

  const recentLogs = useMemo(() => {
    const logs = [];
    for (let i = 0; i < 7; i++) {
      const date = getDaysAgo(i);
      const key = formatDateKey(date);
      const dayLog = recentLogsData.find((log) => log.key === key);
      const totalMl = dayLog?.total || 0;
      const total = unit === "oz" ? mlToOz(totalMl) : totalMl;
      const records = dayLog?.records || 0;
      // Use saved goal_ml for past days, current goal for today (fallback to current if null)
      const isToday = key === todayKey;
      const dayGoalMl = isToday ? goalMl : (dayLog?.goal_ml ?? goalMl);
      const dayGoal = unit === "oz" ? mlToOz(dayGoalMl) : dayGoalMl;
      const percentage =
        dayGoal > 0 ? Math.min(100, (total / dayGoal) * 100) : 0;

      if (total > 0 || i === 0) {
        logs.push({
          date,
          key,
          total,
          records,
          percentage,
        });
      }
    }
    return logs;
  }, [recentLogsData, goalMl, unit, todayKey]);

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return "bg-green-500";
    if (percentage >= 75) return "bg-primary";
    if (percentage >= 50) return "bg-yellow-500";
    return "bg-red-400";
  };

  const handleDayPress = (dateKey: string) => {
    router.push(`/history/${dateKey}`);
  };

  return (
    <Container>
      <ScrollView
        className="flex-1 bg-background-light dark:bg-background-dark"
        contentContainerClassName={
          Platform.OS === "ios" ? "pb-safe-offset-16" : undefined
        }
        showsVerticalScrollIndicator={false}
      >
        <View className="flex items-center px-4 py-4 pt-6 justify-center sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95">
          <Text className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
            {t("history.title")}
          </Text>
        </View>

        <View className="px-4 py-2">
          <SegmentedControl
            options={[
              { label: t("history.day"), value: "Day" },
              { label: t("history.week"), value: "Week" },
              { label: t("history.month"), value: "Month" },
            ]}
            value={period}
            onValueChange={(value) => setPeriod(value as Period)}
          />
        </View>

        {period === "Day" && (
          <DayView dayData={dayData} goal={currentGoal} unit={unit} />
        )}

        {period === "Week" && (
          <WeekView
            weekData={weekData}
            weeklyTotal={weeklyTotal}
            dailyAverage={dailyAverage}
            bestDay={bestDay}
            goal={currentGoal}
            unit={unit}
            todayKey={todayKey}
            onDayPress={handleDayPress}
          />
        )}

        {period === "Month" && (
          <MonthView
            monthData={monthData}
            monthlyTotal={monthlyTotal}
            monthlyAverage={monthlyAverage}
            bestDayInMonth={bestDayInMonth}
            goal={currentGoal}
            unit={unit}
            todayKey={todayKey}
            today={today}
            onDayPress={handleDayPress}
          />
        )}

        <DetailedLogs
          recentLogs={recentLogs}
          todayKey={todayKey}
          unit={unit}
          getProgressColor={getProgressColor}
          onItemPress={handleDayPress}
        />
      </ScrollView>
    </Container>
  );
}
