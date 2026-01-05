import * as schema from "@/db/schema";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useSQLiteContext } from "expo-sqlite";

export function useAddRegisterInDay() {
  const db = useSQLiteContext();
  const drizzleDb = drizzle(db, { schema });

  const addRegister = async (amountMl: number) => {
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
  };

  return { addRegister };
}
