import AsyncStorage from "@react-native-async-storage/async-storage";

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
} as const;

export const storage = {
  // Daily Goal
  async getDailyGoal(): Promise<number> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_GOAL);
    return value ? parseInt(value, 10) : 2500;
  },

  async setDailyGoal(goal: number): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.DAILY_GOAL, goal.toString());
  },

  // Unit
  async getUnit(): Promise<"ml" | "oz"> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.UNIT);
    return (value as "ml" | "oz") || "ml";
  },

  async setUnit(unit: "ml" | "oz"): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.UNIT, unit);
  },

  // Reminders
  async getRemindersEnabled(): Promise<boolean> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.REMINDERS_ENABLED);
    return value === "true";
  },

  async setRemindersEnabled(enabled: boolean): Promise<void> {
    await AsyncStorage.setItem(
      STORAGE_KEYS.REMINDERS_ENABLED,
      enabled.toString()
    );
  },

  async getReminderFrequency(): Promise<number> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.REMINDER_FREQUENCY);
    return value ? parseInt(value, 10) : 60; // Default to 60 minutes (1 hour)
  },

  async setReminderFrequency(frequency: number): Promise<void> {
    await AsyncStorage.setItem(
      STORAGE_KEYS.REMINDER_FREQUENCY,
      frequency.toString()
    );
  },

  async getWakeUpTime(): Promise<string> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.WAKE_UP_TIME);
    return value || "08:00";
  },

  async setWakeUpTime(time: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.WAKE_UP_TIME, time);
  },

  async getBedtime(): Promise<string> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.BEDTIME);
    return value || "22:00";
  },

  async setBedtime(time: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.BEDTIME, time);
  },

  // Intake History
  async getIntakeHistory(): Promise<Record<string, number[]>> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.INTAKE_HISTORY);
    return value ? JSON.parse(value) : {};
  },

  async setIntakeHistory(history: Record<string, number[]>): Promise<void> {
    await AsyncStorage.setItem(
      STORAGE_KEYS.INTAKE_HISTORY,
      JSON.stringify(history)
    );
  },

  // Onboarding
  async getOnboardingComplete(): Promise<boolean> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETE);
    return value === "true";
  },

  async setOnboardingComplete(complete: boolean): Promise<void> {
    await AsyncStorage.setItem(
      STORAGE_KEYS.ONBOARDING_COMPLETE,
      complete.toString()
    );
  },

  // Device ID
  async getDeviceId(): Promise<string | null> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.DEVICE_ID);
    return value;
  },

  async setDeviceId(id: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_ID, id);
  },
};
