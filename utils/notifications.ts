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

export async function scheduleDailyNotification({
  identifier,
  hour,
  minute,
  title,
  body,
}: {
  identifier: string;
  hour: number;
  minute: number;
  title: string;
  body: string;
}): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    identifier,
    content: {
      title,
      body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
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

export async function scheduleReminderNotifications(
  wakeUpTime: string,
  bedTime: string,
  intervalMinutes: number
): Promise<string[]> {
  const times = calculateNotificationTimes(
    wakeUpTime,
    bedTime,
    intervalMinutes
  );
  const identifiers: string[] = [];

  for (const { hour, minute } of times) {
    const identifier = `reminder-${hour.toString().padStart(2, "0")}-${minute.toString().padStart(2, "0")}`;
    await scheduleDailyNotification({
      identifier,
      hour,
      minute,
      title: "💧 Time to hydrate!",
      body: "Don't forget to drink water and log it in the app",
    });
    identifiers.push(identifier);
  }

  return identifiers;
}
