import * as schema from "@/db/schema";
import { ozToMl } from "@/utils/formatting";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";
import { useMemo } from "react";

type FrequencyEnum =
  | "fifteen_minutes"
  | "half_hour"
  | "one_hour"
  | "two_hour"
  | "three_hour";

type SettingsInput = {
  goal: number; // in current unit
  unit: "ml" | "oz";
  enable_reminder: boolean;
  frequency: number; // 1, 2, 3, or 4 hours
  wake_up_time: string; // ISO timestamp string (when user actually wakes up)
  bed_time: string; // ISO timestamp string (when user actually goes to bed)
};

// Map frequency hours to database enum
function mapFrequencyToEnum(hours: number): FrequencyEnum {
  switch (hours) {
    case 1:
      return "one_hour";
    case 2:
      return "two_hour";
    case 3:
      return "three_hour";
    case 4:
      return "three_hour"; // Note: 4 hours also maps to three_hour per plan
    default:
      return "one_hour";
  }
}

export function useUpdateSettings() {
  const db = useSQLiteContext();
  const drizzleDb = useMemo(() => drizzle(db, { schema }), [db]);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (input: SettingsInput) => {
      // Convert goal to ml before saving
      const goalInMl = input.unit === "oz" ? ozToMl(input.goal) : input.goal;

      // Map frequency to enum
      const frequencyEnum = mapFrequencyToEnum(input.frequency);

      // Convert HH:mm time strings to full timestamps (today's date at that time)
      const getTimestampFromTime = (timeString: string): string => {
        // If it's already a timestamp (ISO format), return as is
        if (timeString.includes("T") || timeString.includes("-")) {
          return timeString;
        }

        // Otherwise, treat as HH:mm and create timestamp for today
        const [hours, minutes] = timeString.split(":").map(Number);
        const today = new Date();
        today.setHours(hours, minutes, 0, 0);
        return today.toISOString();
      };

      const settingsData = {
        goal: goalInMl,
        unit_selected: input.unit,
        enable_reminder: input.enable_reminder,
        frequency: frequencyEnum,
        wake_up_time: getTimestampFromTime(input.wake_up_time),
        bed_time: getTimestampFromTime(input.bed_time),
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
