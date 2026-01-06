import * as schema from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useMemo, useState } from "react";

export type RegisterLogWithDate = {
  register_id: number;
  amount_ml: number;
  unit: string;
  created_at: string;
  date_key: string; // YYYY-MM-DD format
};

export function useGetRegisterLogsByDate(date: Date) {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);
  const [logs, setLogs] = useState<RegisterLogWithDate[]>([]);
  const [totalMl, setTotalMl] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const dateStr = date.toISOString().split("T")[0];

      const data = await drizzleDb
        .select({
          register_id: schema.registers_log.register_id,
          amount_ml: schema.registers_log.amount_ml,
          unit: schema.registers_log.unit,
          created_at: schema.registers.created_at,
        })
        .from(schema.registers_log)
        .innerJoin(
          schema.registers,
          eq(schema.registers_log.register_id, schema.registers.id)
        )
        .where(sql`date(${schema.registers.created_at}) = date(${dateStr})`);

      // Transform data to include date_key
      const transformedData: RegisterLogWithDate[] = data.map((log) => {
        const logDate = new Date(log.created_at);
        const year = logDate.getFullYear();
        const month = String(logDate.getMonth() + 1).padStart(2, "0");
        const day = String(logDate.getDate()).padStart(2, "0");
        const date_key = `${year}-${month}-${day}`;

        return {
          ...log,
          date_key,
        };
      });

      setLogs(transformedData);
      const total = transformedData.reduce((sum, log) => sum + log.amount_ml, 0);
      setTotalMl(total);
    } catch (error) {
      console.error("Error loading register logs by date:", error);
      setLogs([]);
      setTotalMl(0);
    } finally {
      setIsLoading(false);
    }
  }, [drizzleDb, date]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return { logs, totalMl, isLoading, loadLogs };
}

