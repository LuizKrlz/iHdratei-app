import * as schema from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";
import { useMemo } from "react";

export type RegisterLogWithDate = {
  register_id: number;
  amount_ml: number;
  unit: string;
  created_at: string;
  date_key: string; // YYYY-MM-DD format
  goal_ml: number | null; // Goal in ml that was active when this register was created
};

export function useGetRegisterLogsByDate(date: Date) {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);
  const dateKey = useMemo(() => date.toISOString().split("T")[0], [date]);

  const { data, isLoading, error } = useQuery({
    queryKey: ["register-logs", "date", dateKey],
    queryFn: async () => {
      const dateStr = date.toISOString().split("T")[0];

      const data = await drizzleDb
        .select({
          register_id: schema.registers_log.register_id,
          amount_ml: schema.registers_log.amount_ml,
          unit: schema.registers_log.unit,
          created_at: schema.registers.created_at,
          goal_ml: schema.registers.goal_ml,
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

      return transformedData;
    },
  });

  const logs = data || [];
  const totalMl = logs.reduce((sum, log) => sum + log.amount_ml, 0);

  return { logs, totalMl, isLoading, error };
}

