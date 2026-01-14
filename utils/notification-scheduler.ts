import * as Notifications from "expo-notifications";
import { scheduleReminderNotifications } from "./notifications";
import { storage } from "./storage";
import { getDateKey } from "./notifications";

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
