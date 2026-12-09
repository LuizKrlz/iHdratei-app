import * as Notifications from "expo-notifications";
import { getDateKey, scheduleReminderNotifications } from "./notifications";
import { storage } from "./storage";

/**
 * Checks if there is at least one scheduled notification in the future
 */
export async function hasAnyFutureNotifications(): Promise<boolean> {
  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();
  const now = new Date();

  return scheduledNotifications.some((notification) => {
    const trigger = notification.trigger as any;
    if (trigger?.type === Notifications.SchedulableTriggerInputTypes.DATE) {
      const triggerDate = new Date(trigger.date);
      return triggerDate > now;
    }
    return false;
  });
}

/**
 * Cancels all notifications for today
 */
export async function cancelTodayNotifications(): Promise<void> {
  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();
  const todayKey = getDateKey(new Date());
  const todayPrefix = `reminder-${todayKey}:`;

  for (const notification of scheduledNotifications) {
    if (notification.identifier.startsWith(todayPrefix)) {
      await Notifications.cancelScheduledNotificationAsync(
        notification.identifier
      );
    }
  }
}

/**
 * Schedules notifications for a specific date
 * @param date - The date to schedule notifications for
 * @param onlyFuture - If true, only schedule notifications with times in the future (for today). If false, schedule all times (for tomorrow).
 */
export async function scheduleNotificationsForDate(
  date: Date,
  onlyFuture: boolean = false
): Promise<string[]> {
  const [enabled, frequency, wakeUpTime, bedTime] = await Promise.all([
    storage.getRemindersEnabled(),
    storage.getReminderFrequency(),
    storage.getWakeUpTime(),
    storage.getBedtime(),
  ]);

  if (!enabled) {
    return [];
  }

  return scheduleReminderNotifications(
    date,
    wakeUpTime,
    bedTime,
    frequency,
    onlyFuture
  );
}

/**
 * Convenience wrapper to schedule notifications for today
 * Only schedules notifications with times in the future
 */
export async function scheduleTodayNotifications(): Promise<string[]> {
  return scheduleNotificationsForDate(new Date(), true);
}

/**
 * Gets all scheduled notifications with their details
 * Useful for debugging
 */
export async function getAllScheduledNotificationsWithDetails(): Promise<
  {
    identifier: string;
    title: string | undefined;
    body: string | undefined;
    scheduledTime: Date | null;
    triggerType: string;
    rawTrigger: unknown;
    channelId: string | null;
  }[]
> {
  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();

  return scheduledNotifications.map((notification) => {
    const trigger = notification.trigger as any;
    let scheduledTime: Date | null = null;
    let triggerType = trigger?.type ?? "unknown";

    // Try to extract date from various trigger formats
    // expo-notifications can return date in different properties depending on platform/version
    const possibleDateFields = ["date", "value", "timestamp", "dateComponents"];
    let dateValue: unknown = null;

    for (const field of possibleDateFields) {
      if (trigger?.[field] !== undefined) {
        dateValue = trigger[field];
        break;
      }
    }

    if (dateValue !== null) {
      if (typeof dateValue === "number") {
        // Unix timestamp - check if it's in seconds or milliseconds
        // If timestamp is less than year 2000 in ms, it's probably in seconds
        const timestamp = dateValue < 946684800000 ? dateValue * 1000 : dateValue;
        scheduledTime = new Date(timestamp);
      } else if (typeof dateValue === "string") {
        scheduledTime = new Date(dateValue);
      } else if (dateValue instanceof Date) {
        scheduledTime = dateValue;
      } else if (typeof dateValue === "object" && dateValue !== null) {
        // Handle dateComponents format (iOS)
        const dc = dateValue as any;
        if (dc.year && dc.month && dc.day) {
          scheduledTime = new Date(
            dc.year,
            (dc.month || 1) - 1, // month is 1-indexed in dateComponents
            dc.day || 1,
            dc.hour || 0,
            dc.minute || 0,
            dc.second || 0
          );
        }
      }
    }

    // Validate the date
    if (scheduledTime && isNaN(scheduledTime.getTime())) {
      scheduledTime = null;
    }

    return {
      identifier: notification.identifier,
      title: notification.content.title ?? undefined,
      body: notification.content.body ?? undefined,
      scheduledTime,
      triggerType: String(triggerType),
      rawTrigger: trigger,
      channelId: trigger?.channelId ?? null,
    };
  });
}

import { t } from "@/i18n";

/**
 * Schedules a notification if the user is inactive for more than 1 day
 */
export async function scheduleInactivityReminder() {
  // Cancel any existing inactivity reminder
  await Notifications.cancelScheduledNotificationAsync("inactivity-reminder");

  const triggerDate = new Date();
  triggerDate.setHours(triggerDate.getHours() + 24);

  // Schedule a new one for 24 hours from now
  await Notifications.scheduleNotificationAsync({
    identifier: "inactivity-reminder",
    content: {
      title: "iHdratei", // Uses app name
      body: t("notifications.inactivityBody"),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
      channelId: "general",
    },
  });
}
