import * as schema from "@/db/schema";
import { useQuery } from "@tanstack/react-query";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { useMemo } from "react";

type RegisterLog = {
  register_id: number;
  amount_ml: number;
  unit: string;
};

export function useGetTodayRegisterLogs() {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);

  const { data, isLoading, error } = useQuery({
    queryKey: ["register-logs", "today"],
    queryFn: async () => {
      const data = await drizzleDb
        .select({
          register_id: schema.registers_log.register_id,
          amount_ml: schema.registers_log.amount_ml,
          unit: schema.registers_log.unit,
        })
        .from(schema.registers_log)
        .innerJoin(
          schema.registers,
          eq(schema.registers_log.register_id, schema.registers.id)
        )
        .where(sql`date(${schema.registers.created_at}) = date('now')`);

      return data;
    },
  });

  const logs = data || [];
  const totalMl = logs.reduce((sum, log) => sum + log.amount_ml, 0);

  return { logs, totalMl, isLoading, error };
}
