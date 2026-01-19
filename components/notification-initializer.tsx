import {
  hasAnyFutureNotifications,
  scheduleTodayNotifications,
} from "@/utils/notification-scheduler";
import {
  requestNotificationPermission,
  setChannelNotification,
} from "@/utils/notifications";
import { storage } from "@/utils/storage";
import { useEffect, useState } from "react";

/**
 * Component that implements the fallback flow for notifications:
 * On app open, checks if any future notifications exist.
 * If not, schedules notifications for today.
 */
export function NotificationInitializer() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        const enabled = await storage.getRemindersEnabled();

        if (!enabled) {
          setIsLoading(false);
          return;
        }

        // Check if there are any future notifications
        const hasFutureNotifications = await hasAnyFutureNotifications();

        // If no future notifications exist, schedule today's notifications
        if (!hasFutureNotifications) {
          // Request permission if needed
          const hasPermission = await requestNotificationPermission();

          if (hasPermission) {
            await setChannelNotification();
            await scheduleTodayNotifications();
          }
        }
      } catch (error) {
        console.error("Error initializing notifications:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeNotifications();
  }, []);

  return null;
}
