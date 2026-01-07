import * as schema from "@/db/schema";
import { ozToMl } from "@/utils/formatting";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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

      // Since settings table has no primary key and should only have one row,
      // we'll delete all existing rows and insert the new one
      await drizzleDb.transaction(async (tx) => {
        // Delete all existing settings rows
        await tx.delete(schema.settings);

        // Insert the new settings
        await tx.insert(schema.settings).values(settingsData);
      });
    },
    onSuccess: () => {
      // Invalidate settings query to trigger refetch
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });

  return { updateSettings: mutation.mutateAsync, ...mutation };
}
