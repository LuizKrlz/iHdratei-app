import { t } from "@/i18n";
import * as Notifications from "expo-notifications";

export async function requestNotificationPermission(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  if (
    settings.granted ||
    settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  ) {
    return true;
  }

  const result = await Notifications.requestPermissionsAsync();
  return (
    result.granted ||
    result.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

/**
 * Generates a date key in yyyy-mm-dd format
 */
export function getDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function cancelScheduledNotificationAsync(identifier: string) {
  await Notifications.cancelScheduledNotificationAsync(identifier);
}

export async function cancelAllScheduledNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export type NotificationTime = {
  hour: number;
  minute: number;
};

export function calculateNotificationTimes(
  wakeUpTime: string, // format "HH:mm"
  bedTime: string, // format "HH:mm"
  intervalMinutes: number // 15, 30, 45 ou 60
): NotificationTime[] {
  const [wakeHour, wakeMinute] = wakeUpTime.split(":").map(Number);
  const [bedHour, bedMinute] = bedTime.split(":").map(Number);

  const wakeTimeMinutes = wakeHour * 60 + wakeMinute;
  const bedTimeMinutes = bedHour * 60 + bedMinute;

  const times: NotificationTime[] = [];
  let currentMinutes = wakeTimeMinutes;

  while (currentMinutes <= bedTimeMinutes) {
    const hour = Math.floor(currentMinutes / 60) % 24;
    const minute = currentMinutes % 60;
    times.push({ hour, minute });
    currentMinutes += intervalMinutes;
  }

  return times;
}

/**
 * Schedules reminder notifications for a specific date using Date triggers
 * @param date - The date to schedule notifications for
 * @param wakeUpTime - Wake up time in "HH:mm" format
 * @param bedTime - Bedtime in "HH:mm" format
 * @param intervalMinutes - Interval between notifications (15, 30, 45, or 60)
 * @param onlyFuture - If true, only schedule notifications with times in the future (for today). If false, schedule all times (for tomorrow).
 * @returns Array of notification identifiers
 */
export async function scheduleReminderNotifications(
  date: Date,
  wakeUpTime: string,
  bedTime: string,
  intervalMinutes: number,
  onlyFuture: boolean = false
): Promise<string[]> {
  const times = calculateNotificationTimes(
    wakeUpTime,
    bedTime,
    intervalMinutes
  );
  const identifiers: string[] = [];
  const dateKey = getDateKey(date);
  const now = new Date();
  const skippedTimes: string[] = [];

  for (const { hour, minute } of times) {
    const notificationDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      hour,
      minute
    );

    // Skip past notifications if onlyFuture is true
    if (onlyFuture && notificationDate <= now) {
      if (__DEV__) {
        skippedTimes.push(
          `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`
        );
      }
      continue;
    }

    const identifier = `reminder-${dateKey}:${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;

    await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: t("notifications.title"),
        body: t("notifications.body"),
        
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: notificationDate,
        channelId: "general",
      },
    });

    identifiers.push(identifier);   
  }

  return identifiers;
}

export async function setChannelNotification() {
  // Check if notification channel "general" exists (Android only, no-op on iOS)
  const existingChannel =
    await Notifications.getNotificationChannelAsync("general");

  if (existingChannel) return;

  await Notifications.setNotificationChannelAsync("general", {
    name: "General Notifications",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    sound: "water_sound.wav",
  });
}

/**
 * Sends a test notification immediately (for dev testing)
 * Uses the same content, sound, and icon as scheduled notifications
 */
export async function sendTestNotification(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    identifier: `test-${Date.now()}`,
    content: {
      title: t("notifications.title"),
      body: t("notifications.body"),
    },
    trigger: {
      channelId: "general",
    },
    // null trigger means immediate notification
  });
}
