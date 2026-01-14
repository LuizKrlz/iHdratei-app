import * as schema from "@/db/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";
import { useMemo } from "react";

export function useAddRegisterInDay() {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (amountMl: number) => {
      return await drizzleDb.transaction(async (tx) => {
        // Get current goal from settings
        const settings = await tx.select().from(schema.settings).limit(1);
        const currentGoalMl = settings[0]?.goal ?? 2500; // Default to 2500ml if no settings found

        await tx.insert(schema.registers).values({
          goal_ml: currentGoalMl,
        });

        const result = await db.getFirstAsync<{ id: number }>(
          "SELECT last_insert_rowid() as id"
        );
        const registerId = result?.id;

        if (!registerId) {
          throw new Error("Failed to get register ID");
        }

        await tx.insert(schema.registers_log).values({
          register_id: registerId,
          amount_ml: amountMl,
          unit: "ml",
        });

        return registerId;
      });
    },
    onSuccess: () => {
      // Invalidate all register log queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: ["register-logs"] });
      // Invalidate today-goal query to trigger refetch (in case this is the first register of the day)
      queryClient.invalidateQueries({ queryKey: ["today-goal"] });
    },
  });

  return { addRegister: mutation.mutateAsync, ...mutation };
}
