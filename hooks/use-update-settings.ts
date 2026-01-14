import * as schema from "@/db/schema";
import { ozToMl } from "@/utils/formatting";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { useMemo } from "react";

type SettingsInput = {
  goal: number; // in current unit
  unit: "ml" | "oz";
};

export function useUpdateSettings() {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (input: SettingsInput) => {
      // Convert goal to ml before saving
      const goalInMl = input.unit === "oz" ? ozToMl(input.goal) : input.goal;

      const settingsData = {
        goal: goalInMl,
        unit_selected: input.unit,
      };

      // UPSERT: Try to update existing settings, if none exist, insert new one
      // Also update goal_ml of all today's registers
      await drizzleDb.transaction(async (tx) => {
        // Check if settings exist
        const existingSettings = await tx
          .select({ id: schema.settings.id })
          .from(schema.settings)
          .limit(1);

        if (existingSettings.length > 0) {
          // Update existing settings
          await tx
            .update(schema.settings)
            .set(settingsData)
            .where(eq(schema.settings.id, existingSettings[0].id));
        } else {
          // Insert new settings if none exist
          await tx.insert(schema.settings).values(settingsData);
        }

        // Update goal_ml of all registers created today
        await tx
          .update(schema.registers)
          .set({ goal_ml: goalInMl })
          .where(sql`date(${schema.registers.created_at}) = date('now')`);
      });
    },
    onSuccess: () => {
      // Invalidate settings query to trigger refetch
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      // Invalidate register logs queries to trigger refetch (so goal_ml updates are reflected)
      queryClient.invalidateQueries({ queryKey: ["register-logs"] });
      // Invalidate today-goal query to trigger refetch
      queryClient.invalidateQueries({ queryKey: ["today-goal"] });
    },
  });

  return { updateSettings: mutation.mutateAsync, ...mutation };
}
