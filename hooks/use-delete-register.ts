import * as schema from "@/db/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { eq } from "drizzle-orm";
import { useSQLiteContext } from "expo-sqlite";
import { useMemo } from "react";

export function useDeleteRegister() {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (registerId: number) => {
      return await drizzleDb.transaction(async (tx) => {
        // Delete from registers_log first
        await tx
          .delete(schema.registers_log)
          .where(eq(schema.registers_log.register_id, registerId));

        // Then delete from registers
        await tx
          .delete(schema.registers)
          .where(eq(schema.registers.id, registerId));

        return registerId;
      });
    },
    onSuccess: () => {
      // Invalidate all register log queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: ["register-logs"] });
    },
  });

  return { deleteRegister: mutation.mutateAsync, ...mutation };
}

