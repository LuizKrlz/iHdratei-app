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
        await tx.insert(schema.registers).values({});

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
    },
  });

  return { addRegister: mutation.mutateAsync, ...mutation };
}
