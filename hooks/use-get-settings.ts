import * as schema from "@/db/schema";
import { useQuery } from "@tanstack/react-query";
import { drizzle } from "drizzle-orm/expo-sqlite";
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

  const {
    data: settings,
    isLoading,
    isPlaceholderData,
    error,
  } = useQuery({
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
    // Use placeholderData instead of initialData to show defaults while loading
    // but still force fetch from database
    placeholderData: defaultSettings,
    // Force refetch on mount and window focus to ensure we get latest data
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    // Set staleTime to 0 to always consider data stale and refetch
    staleTime: 0,
  });

  // Handle case where settings might be undefined during initial load
  const finalSettings = settings ?? defaultSettings;

  return {
    goal: finalSettings.goal,
    unit: finalSettings.unit,
    isLoading,
    isPlaceholderData,
    error,
  };
}
