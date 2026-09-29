import { cancelTodayNotifications, scheduleNotificationsForDate } from "@/utils/notification-scheduler";
import { storage } from "@/utils/storage";
import { checkAndRequestReview } from "@/utils/store-review";
import { useEffect, useRef } from "react";

/**
 * Hook that watches totalMl and goalMl to detect goal completion.
 * When percentage crosses from < 100% to >= 100%:
 * - Cancels all remaining notifications for today
 * - Schedules notifications for tomorrow
 */
export function useGoalCompletionNotifications(
  totalMl: number,
  goalMl: number
) {
  const previousPercentageRef = useRef<number>(0);

  useEffect(() => {
    const handleGoalCompletion = async () => {
      // Check if reminders are enabled
      const enabled = await storage.getRemindersEnabled();
      if (!enabled) {
        return;
      }

      // Calculate current percentage
      const currentPercentage =
        goalMl > 0 ? Math.min(100, Math.round((totalMl / goalMl) * 100)) : 0;

      // Check if percentage crossed from < 100% to >= 100%
      const previousPercentage = previousPercentageRef.current;
      const justCompletedGoal =
        previousPercentage < 100 && currentPercentage >= 100;

      if (justCompletedGoal) {
        try {
          // Cancel all remaining notifications for today
          await cancelTodayNotifications();

          // Calculate tomorrow's date
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          tomorrow.setHours(0, 0, 0, 0);

          // Schedule all notifications for tomorrow (all times, not just future)
          await scheduleNotificationsForDate(tomorrow, false);

          // Check if we should ask for a store review
          await checkAndRequestReview();
        } catch (error) {
          console.error("Error handling goal completion notifications:", error);
        }
      }

      // Update previous percentage
      previousPercentageRef.current = currentPercentage;
    };

    handleGoalCompletion();
  }, [totalMl, goalMl]);
}
