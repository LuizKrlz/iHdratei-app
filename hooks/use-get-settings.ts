import * as schema from "@/db/schema";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";
import { useMemo } from "react";

type FrequencyEnum =
  | "fifteen_minutes"
  | "half_hour"
  | "one_hour"
  | "two_hour"
  | "three_hour";

// Map frequency enum to hours for UI (UI only supports 1, 2, 3, 4 hours)
function mapFrequencyToHours(frequency: FrequencyEnum | null): number {
  switch (frequency) {
    case "one_hour":
      return 1;
    case "two_hour":
      return 2;
    case "three_hour":
      return 3;
    case "fifteen_minutes":
    case "half_hour":
    default:
      return 1; // Default to 1 hour for unsupported values
  }
}

type Settings = {
  goal: number;
  unit: "ml" | "oz";
  enable_reminder: boolean;
  frequency: number; // hours
  wake_up_time: string;
  bed_time: string;
};

const defaultSettings: Settings = {
  goal: 2500,
  unit: "ml",
  enable_reminder: false,
  frequency: 1,
  wake_up_time: "08:00",
  bed_time: "22:00",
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
            enable_reminder: schema.settings.enable_reminder,
            frequency: schema.settings.frequency,
            wake_up_time: schema.settings.wake_up_time,
            bed_time: schema.settings.bed_time,
          })
          .from(schema.settings)
          .limit(1);

        if (data.length > 0) {
          const row = data[0];
          return {
            goal: row.goal,
            unit: row.unit_selected as "ml" | "oz",
            enable_reminder: row.enable_reminder ?? false,
            frequency: mapFrequencyToHours(row.frequency as FrequencyEnum | null),
            wake_up_time: row.wake_up_time ?? "08:00",
            bed_time: row.bed_time ?? "22:00",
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
    enable_reminder: settings.enable_reminder,
    frequency: settings.frequency,
    wake_up_time: settings.wake_up_time,
    bed_time: settings.bed_time,
    isLoading,
    error,
  };
}
