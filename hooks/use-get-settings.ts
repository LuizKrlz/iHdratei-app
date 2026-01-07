import * as schema from "@/db/schema";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";
import { useMemo } from "react";

type Settings = {
  goal: number;
  unit: "ml" | "oz";
};

const defaultSettings: Settings = {
  goal: 2500,
  unit: "ml",
};

export function useGetSettings() {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);

  const { data: settings, isLoading, error } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      try {
        const data = await drizzleDb
          .select({
            goal: schema.settings.goal,
            unit_selected: schema.settings.unit_selected,
          })
          .from(schema.settings)
          .limit(1);

        if (data.length > 0) {
          const row = data[0];
          return {
            goal: row.goal,
            unit: row.unit_selected as "ml" | "oz",
          };
        } else {
          // Use defaults if no settings row exists
          return defaultSettings;
        }
      } catch (error) {
        console.error("Error loading settings:", error);
        // Use defaults on error
        return defaultSettings;
      }
    },
    initialData: defaultSettings,
  });

  return {
    goal: settings.goal,
    unit: settings.unit,
    isLoading,
    error,
  };
}
