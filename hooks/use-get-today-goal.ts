import * as schema from "@/db/schema";
import { useQuery } from "@tanstack/react-query";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { useMemo } from "react";
import { useGetSettings } from "./use-get-settings";

/**
 * Hook to get the goal_ml from today's registers.
 * If no registers exist today, falls back to the current goal from settings.
 */
export function useGetTodayGoal() {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);
  const { goal: goalMlFromSettings } = useGetSettings();

  const { data: todayGoalMl, isLoading } = useQuery({
    queryKey: ["today-goal", goalMlFromSettings],
    queryFn: async () => {
      // Get first register from today
      const todayRegisters = await drizzleDb
        .select({
          goal_ml: schema.registers.goal_ml,
        })
        .from(schema.registers)
        .where(sql`date(${schema.registers.created_at}) = date('now')`)
        .limit(1);

      // If we have a register today with goal_ml, use it
      if (todayRegisters.length > 0 && todayRegisters[0].goal_ml !== null) {
        return todayRegisters[0].goal_ml;
      }

      // Otherwise, fallback to goal from settings
      return goalMlFromSettings;
    },
  });

  return {
    goalMl: todayGoalMl ?? goalMlFromSettings,
    isLoading,
  };
}
