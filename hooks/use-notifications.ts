import { useCallback } from "react";
import { Alert } from "react-native";
import { cancelAllScheduledNotifications, requestNotificationPermission } from "@/utils/notifications";
import { cancelTodayNotifications, scheduleTodayNotifications } from "@/utils/notification-scheduler";

/**
 * Hook to manage reminder notifications
 */
export function useNotifications() {
  /**
   * Requests permission and schedules notifications if granted
   * Uses the new scheduling approach with Date triggers
   */
  const requestPermissionAndSchedule = useCallback(
    async (
      enabled: boolean,
      frequency: "fifteen_minutes" | "half_hour" | "forty_five_minutes" | "one_hour",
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
          "Permission Required",
          "Please enable notifications in your device settings to receive reminders.",
          [{ text: "OK" }]
        );
        return false;
      }

      try {
        // Cancel today's notifications before scheduling new ones (in case settings changed)
        await cancelTodayNotifications();
        // Schedule notifications for today using the new service
        await scheduleTodayNotifications();
        return true;
      } catch (error) {
        console.error("Error scheduling notifications:", error);
        Alert.alert(
          "Error",
          "Failed to schedule notifications. Please try again.",
          [{ text: "OK" }]
        );
        return false;
      }
    },
    []
  );

  return {
    requestPermissionAndSchedule,
  };
}

