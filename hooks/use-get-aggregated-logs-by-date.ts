import { formatDateKey } from "@/utils/formatting";
import { useGetRegisterLogsByDateRange } from "./use-get-register-logs-by-date-range";

export type AggregatedLog = {
  date: Date;
  key: string; // YYYY-MM-DD format
  total: number; // total in ml
  records: number;
};

export function useGetAggregatedLogsByDate(
  startDate?: Date,
  endDate?: Date
) {
  const { logs, isLoading, loadLogs } = useGetRegisterLogsByDateRange(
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
      };
    }
    logsByDate[log.date_key].total += log.amount_ml;
    logsByDate[log.date_key].records += 1;
  });

  // Convert to array and sort by date (newest first)
  const sortedLogs = Object.values(logsByDate).sort((a, b) => {
    return b.date.getTime() - a.date.getTime();
  });

  return {
    logs: sortedLogs,
    isLoading,
    loadLogs,
  };
}

