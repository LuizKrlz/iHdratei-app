import * as schema from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useMemo, useState } from "react";

type RegisterLog = {
  register_id: number;
  amount_ml: number;
  unit: string;
};

export function useGetTodayRegisterLogs() {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);
  const [logs, setLogs] = useState<RegisterLog[]>([]);
  const [totalMl, setTotalMl] = useState<number>(0);

  const loadTodayLogs = useCallback(async () => {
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

    setLogs(data);
    const total = data.reduce((sum, log) => sum + log.amount_ml, 0);
    setTotalMl(total);
  }, [drizzleDb]);

  useEffect(() => {
    loadTodayLogs();
  }, [loadTodayLogs]);

  return { logs, totalMl, loadTodayLogs };
}
