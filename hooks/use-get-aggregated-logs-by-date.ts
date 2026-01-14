import { formatDateKey } from "@/utils/formatting";
import { useGetRegisterLogsByDateRange } from "./use-get-register-logs-by-date-range";

export type AggregatedLog = {
  date: Date;
  key: string; // YYYY-MM-DD format
  total: number; // total in ml
  records: number;
  goal_ml: number | null; // Goal in ml that was active for this day (from first register of the day)
};

export function useGetAggregatedLogsByDate(
  startDate?: Date,
  endDate?: Date
) {
  const { logs, isLoading } = useGetRegisterLogsByDateRange(
    startDate,
    endDate
  );

  // Aggregate logs by date
  const aggregatedLogs: AggregatedLog[] = [];
  const logsByDate: Record<string, AggregatedLog> = {};

  logs.forEach((log) => {
    if (!logsByDate[log.date_key]) {
      const date = new Date(log.date_key + "T00:00:00");
      logsByDate[log.date_key] = {
        date,
        key: log.date_key,
        total: 0,
        records: 0,
        goal_ml: log.goal_ml, // Use goal_ml from first register of the day
      };
    }
    logsByDate[log.date_key].total += log.amount_ml;
    logsByDate[log.date_key].records += 1;
    // If current log has a goal_ml and the aggregated log doesn't, use it
    if (log.goal_ml !== null && logsByDate[log.date_key].goal_ml === null) {
      logsByDate[log.date_key].goal_ml = log.goal_ml;
    }
  });

  // Convert to array and sort by date (newest first)
  const sortedLogs = Object.values(logsByDate).sort((a, b) => {
    return b.date.getTime() - a.date.getTime();
  });

  return {
    logs: sortedLogs,
    isLoading,
  };
}

