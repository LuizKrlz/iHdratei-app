import * as schema from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";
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

export function useGetRegisterLogsByDateRange(
  startDate?: Date,
  endDate?: Date
) {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);
  const [logs, setLogs] = useState<RegisterLogWithDate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      // Build where conditions
      const conditions = [];
      if (startDate) {
        const startDateStr = startDate.toISOString().split("T")[0];
        conditions.push(
          sql`date(${schema.registers.created_at}) >= date(${startDateStr})`
        );
      }
      if (endDate) {
        const endDateStr = endDate.toISOString().split("T")[0];
        conditions.push(
          sql`date(${schema.registers.created_at}) <= date(${endDateStr})`
        );
      }

      let query = drizzleDb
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
        );

      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }

      const data = await query;

      // Transform data to include date_key
      const transformedData: RegisterLogWithDate[] = data.map((log) => {
        const date = new Date(log.created_at);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const date_key = `${year}-${month}-${day}`;

        return {
          ...log,
          date_key,
        };
      });

      setLogs(transformedData);
    } catch (error) {
      console.error("Error loading register logs:", error);
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  }, [drizzleDb, startDate, endDate]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return { logs, isLoading, loadLogs };
}
