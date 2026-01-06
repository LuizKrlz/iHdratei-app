import { Container } from "@/components/container";
import { DayView } from "@/components/history/DayView";
import { DetailedLogs } from "@/components/history/DetailedLogs";
import { MonthView } from "@/components/history/MonthView";
import { ViewAllModal } from "@/components/history/ViewAllModal";
import { WeekView } from "@/components/history/WeekView";
import { SegmentedControl } from "@/components/segmented-control";
import { useGetAggregatedLogsByDate } from "@/hooks/use-get-aggregated-logs-by-date";
import { useGetSettings } from "@/hooks/use-get-settings";
import {
  formatDateKey,
  getDaysAgo,
  getMonthCalendarGrid,
  getMonthEnd,
  getMonthStart,
  getShortDayName,
  getTodayKey,
  getWeekDates,
  getWeekStart,
  mlToOz,
} from "@/utils/formatting";
import { useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";

type Period = "Day" | "Week" | "Month";

export default function History() {
  const { goal: goalMl, unit } = useGetSettings();
  const [period, setPeriod] = useState<Period>("Week");
  const [showViewAllModal, setShowViewAllModal] = useState(false);

  const todayKey = getTodayKey();
  const today = useMemo(() => new Date(), []);
  const goal = unit === "oz" ? mlToOz(goalMl) : goalMl;

  // Get today's logs
  const { logs: todayLogs } = useGetAggregatedLogsByDate(today, today);

  const dayData = useMemo(() => {
    const todayLog = todayLogs.find((log) => log.key === todayKey);
    const totalMl = todayLog?.total || 0;
    const total = unit === "oz" ? mlToOz(totalMl) : totalMl;
    const percentage = goal > 0 ? Math.min(100, (total / goal) * 100) : 0;
    const records = todayLog?.records || 0;

    return {
      date: today,
      key: todayKey,
      total,
      percentage,
      records,
    };
  }, [today, todayKey, todayLogs, goal, unit]);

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
      const percentage = goal > 0 ? Math.min(100, (total / goal) * 100) : 0;
      return { date, key, total, percentage, dayName: getShortDayName(date) };
    });
  }, [weekDates, weekLogs, goal, unit]);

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
        const percentage = goal > 0 ? Math.min(100, (total / goal) * 100) : 0;
        return { date, key, total, percentage, day: date.getDate() };
      })
    );
  }, [monthCalendarGrid, monthLogs, goal, unit]);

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
    today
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

      if (total > 0 || i === 0) {
        logs.push({
          date,
          key,
          total,
          records,
          percentage: goal > 0 ? Math.min(100, (total / goal) * 100) : 0,
        });
      }
    }
    return logs;
  }, [recentLogsData, goal, unit]);

  // Get all logs for View All modal
  const { logs: allLogsData } = useGetAggregatedLogsByDate();

  const allLogs = useMemo(() => {
    return allLogsData.map((log) => {
      const total = unit === "oz" ? mlToOz(log.total) : log.total;
      return {
        date: log.date,
        key: log.key,
        total,
        records: log.records,
        percentage: goal > 0 ? Math.min(100, (total / goal) * 100) : 0,
      };
    });
  }, [allLogsData, goal, unit]);

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return "bg-green-500";
    if (percentage >= 75) return "bg-primary";
    if (percentage >= 50) return "bg-yellow-500";
    return "bg-red-400";
  };

  return (
    <Container>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-8"
      >
        {/* Header */}
        <View className="flex items-center px-4 py-4 pt-6 justify-center sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95">
          <Text className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
            History
          </Text>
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
          <DayView dayData={dayData} goal={goal} unit={unit} />
        )}

        {period === "Week" && (
          <WeekView
            weekData={weekData}
            weeklyTotal={weeklyTotal}
            dailyAverage={dailyAverage}
            bestDay={bestDay}
            goal={goal}
            unit={unit}
            todayKey={todayKey}
          />
        )}

        {period === "Month" && (
          <MonthView
            monthData={monthData}
            monthlyTotal={monthlyTotal}
            monthlyAverage={monthlyAverage}
            bestDayInMonth={bestDayInMonth}
            goal={goal}
            unit={unit}
            todayKey={todayKey}
            today={today}
          />
        )}

        <DetailedLogs
          recentLogs={recentLogs}
          todayKey={todayKey}
          unit={unit}
          getProgressColor={getProgressColor}
          onViewAllPress={() => setShowViewAllModal(true)}
        />
      </ScrollView>

      <ViewAllModal
        visible={showViewAllModal}
        onClose={() => setShowViewAllModal(false)}
        allLogs={allLogs}
        todayKey={todayKey}
        unit={unit}
        getProgressColor={getProgressColor}
      />
    </Container>
  );
}
