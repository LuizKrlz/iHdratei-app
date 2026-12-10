import AsyncStorage from "expo-sqlite/kv-store";
import { NativeModules } from "react-native";

const LOCALE_STORAGE_KEY = "@ihdratei:locale";
const LEGACY_MIGRATED_KEY = "@water_tracker:kv_migrated";

const STORAGE_KEYS = {
  DAILY_GOAL: "@water_tracker:daily_goal",
  UNIT: "@water_tracker:unit",
  REMINDERS_ENABLED: "@water_tracker:reminders_enabled",
  REMINDER_FREQUENCY: "@water_tracker:reminder_frequency",
  WAKE_UP_TIME: "@water_tracker:wake_up_time",
  BEDTIME: "@water_tracker:bedtime",
  INTAKE_HISTORY: "@water_tracker:intake_history",
  ONBOARDING_COMPLETE: "@water_tracker:onboarding_complete",
  DEVICE_ID: "@water_tracker:device_id",
  FIRST_LAUNCH_DATE: "@water_tracker:first_launch_date",
  HAS_REQUESTED_REVIEW: "@water_tracker:has_requested_review",
  LAST_INTAKE_DATE: "@water_tracker:last_intake_date",
} as const;

function hasLegacyAsyncStorage(): boolean {
  return Boolean(
    NativeModules.RNC_AsyncSQLiteDBStorage ||
      NativeModules.RNCAsyncStorage ||
      NativeModules.PlatformLocalStorage ||
      NativeModules.AsyncSQLiteDBStorage ||
      NativeModules.AsyncLocalStorage
  );
}

let migration: Promise<void> | null = null;

export function ensureStorageReady(): Promise<void> {
  if (!migration) {
    migration = migrateLegacyAsyncStorage();
  }
  return migration;
}

async function migrateLegacyAsyncStorage(): Promise<void> {
  if (!hasLegacyAsyncStorage()) return;
  if (await AsyncStorage.getItem(LEGACY_MIGRATED_KEY)) return;

  const legacyModule = require("@react-native-async-storage/async-storage");
  const legacy = legacyModule.default ?? legacyModule;
  const keys = [...Object.values(STORAGE_KEYS), LOCALE_STORAGE_KEY];
  const pairs: [string, string | null][] = await legacy.multiGet(keys);

  for (const [key, value] of pairs) {
    if (value != null && (await AsyncStorage.getItem(key)) == null) {
      await AsyncStorage.setItem(key, value);
    }
  }

  await AsyncStorage.setItem(LEGACY_MIGRATED_KEY, "1");
}

async function getItem(key: string): Promise<string | null> {
  await ensureStorageReady();
  return AsyncStorage.getItem(key);
}

async function setItem(key: string, value: string): Promise<void> {
  await ensureStorageReady();
  await AsyncStorage.setItem(key, value);
}

export const storage = {
  // Daily Goal
  async getDailyGoal(): Promise<number> {
    const value = await getItem(STORAGE_KEYS.DAILY_GOAL);
    return value ? parseInt(value, 10) : 2500;
  },

  async setDailyGoal(goal: number): Promise<void> {
    await setItem(STORAGE_KEYS.DAILY_GOAL, goal.toString());
  },

  // Unit
  async getUnit(): Promise<"ml" | "oz"> {
    const value = await getItem(STORAGE_KEYS.UNIT);
    return (value as "ml" | "oz") || "ml";
  },

  async setUnit(unit: "ml" | "oz"): Promise<void> {
    await setItem(STORAGE_KEYS.UNIT, unit);
  },

  // Reminders
  async getRemindersEnabled(): Promise<boolean> {
    const value = await getItem(STORAGE_KEYS.REMINDERS_ENABLED);
    return value === "true";
  },

  async setRemindersEnabled(enabled: boolean): Promise<void> {
    await setItem(
      STORAGE_KEYS.REMINDERS_ENABLED,
      enabled.toString()
    );
  },

  async getReminderFrequency(): Promise<number> {
    const value = await getItem(STORAGE_KEYS.REMINDER_FREQUENCY);
    return value ? parseInt(value, 10) : 60; // Default to 60 minutes (1 hour)
  },

  async setReminderFrequency(frequency: number): Promise<void> {
    await setItem(
      STORAGE_KEYS.REMINDER_FREQUENCY,
      frequency.toString()
    );
  },

  async getWakeUpTime(): Promise<string> {
    const value = await getItem(STORAGE_KEYS.WAKE_UP_TIME);
    return value || "08:00";
  },

  async setWakeUpTime(time: string): Promise<void> {
    await setItem(STORAGE_KEYS.WAKE_UP_TIME, time);
  },

  async getBedtime(): Promise<string> {
    const value = await getItem(STORAGE_KEYS.BEDTIME);
    return value || "22:00";
  },

  async setBedtime(time: string): Promise<void> {
    await setItem(STORAGE_KEYS.BEDTIME, time);
  },

  // Intake History
  async getIntakeHistory(): Promise<Record<string, number[]>> {
    const value = await getItem(STORAGE_KEYS.INTAKE_HISTORY);
    return value ? JSON.parse(value) : {};
  },

  async setIntakeHistory(history: Record<string, number[]>): Promise<void> {
    await setItem(
      STORAGE_KEYS.INTAKE_HISTORY,
      JSON.stringify(history)
    );
  },

  // Onboarding
  async getOnboardingComplete(): Promise<boolean> {
    const value = await getItem(STORAGE_KEYS.ONBOARDING_COMPLETE);
    return value === "true";
  },

  async setOnboardingComplete(complete: boolean): Promise<void> {
    await setItem(
      STORAGE_KEYS.ONBOARDING_COMPLETE,
      complete.toString()
    );
  },

  // Device ID
  async getDeviceId(): Promise<string | null> {
    const value = await getItem(STORAGE_KEYS.DEVICE_ID);
    return value;
  },

  async setDeviceId(id: string): Promise<void> {
    await setItem(STORAGE_KEYS.DEVICE_ID, id);
  },

  // First Launch Date
  async getFirstLaunchDate(): Promise<number> {
    const value = await getItem(STORAGE_KEYS.FIRST_LAUNCH_DATE);
    if (!value) {
      const now = Date.now();
      await setItem(
        STORAGE_KEYS.FIRST_LAUNCH_DATE,
        now.toString()
      );
      return now;
    }
    return parseInt(value, 10);
  },

  async setFirstLaunchDate(date: number): Promise<void> {
    await setItem(
      STORAGE_KEYS.FIRST_LAUNCH_DATE,
      date.toString()
    );
  },

  // Review Request
  async getHasRequestedReview(): Promise<boolean> {
    const value = await getItem(STORAGE_KEYS.HAS_REQUESTED_REVIEW);
    return value === "true";
  },

  async setHasRequestedReview(requested: boolean): Promise<void> {
    await setItem(
      STORAGE_KEYS.HAS_REQUESTED_REVIEW,
      requested.toString()
    );
  },

  // Last Intake Date
  async getLastIntakeDate(): Promise<number | null> {
    const value = await getItem(STORAGE_KEYS.LAST_INTAKE_DATE);
    return value ? parseInt(value, 10) : null;
  },

  async setLastIntakeDate(date: number): Promise<void> {
    await setItem(STORAGE_KEYS.LAST_INTAKE_DATE, date.toString());
  },
};
