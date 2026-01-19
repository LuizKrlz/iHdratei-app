import { useI18n } from "@/contexts/i18n-context";
import {
  cancelTodayNotifications,
  scheduleTodayNotifications,
} from "@/utils/notification-scheduler";
import {
  cancelAllScheduledNotifications,
  requestNotificationPermission,
  setChannelNotification,
} from "@/utils/notifications";
import { useCallback } from "react";
import { Alert } from "react-native";

/**
 * Hook to manage reminder notifications
 */
export function useNotifications() {
  const { t } = useI18n();
  /**
   * Requests permission and schedules notifications if granted
   * Uses the new scheduling approach with Date triggers
   */
  const requestPermissionAndSchedule = useCallback(
    async (
      enabled: boolean,
      frequency:
        | "fifteen_minutes"
        | "half_hour"
        | "forty_five_minutes"
        | "one_hour",
      wakeUpTime: string,
      bedTime: string
    ): Promise<boolean> => {
      if (!enabled) {
        // If disabled, cancel all notifications
        await cancelAllScheduledNotifications();
        return true;
      }

      // Request permission
      const hasPermission = await requestNotificationPermission();

      if (!hasPermission) {
        Alert.alert(
          t("notifications.permissionRequired"),
          t("notifications.enableNotificationsMessage"),
          [{ text: t("common.ok") }]
        );
        return false;
      }

      try {
        await setChannelNotification();
        // Cancel today's notifications before scheduling new ones (in case settings changed)
        await cancelTodayNotifications();
        // Schedule notifications for today using the new service
        await scheduleTodayNotifications();
        return true;
      } catch (error) {
        console.error("Error scheduling notifications:", error);
        Alert.alert(t("settings.error"), t("notifications.failedToSchedule"), [
          { text: t("common.ok") },
        ]);
        return false;
      }
    },
    [t]
  );

  return {
    requestPermissionAndSchedule,
  };
}
