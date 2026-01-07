import { useNotifications } from "@/hooks/use-notifications";
import { storage } from "@/utils/storage";
import { useEffect, useState } from "react";

/**
 * Componente que verifica e agenda notificações ao iniciar o app
 * se os reminders estiverem habilitados
 */
export function NotificationInitializer() {
  const [isLoading, setIsLoading] = useState(true);
  const { requestPermissionAndSchedule } = useNotifications();

  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        const [enabled, frequency, wakeUpTime, bedTime] = await Promise.all([
          storage.getRemindersEnabled(),
          storage.getReminderFrequency(),
          storage.getWakeUpTime(),
          storage.getBedtime(),
        ]);

        if (!enabled) {
          setIsLoading(false);
          return;
        }

        const frequencyEnum = (() => {
          switch (frequency) {
            case 15:
              return "fifteen_minutes" as const;
            case 30:
              return "half_hour" as const;
            case 45:
              return "forty_five_minutes" as const;
            case 60:
              return "one_hour" as const;
            default:
              return "one_hour" as const;
          }
        })();

        await requestPermissionAndSchedule(
          enabled,
          frequencyEnum,
          wakeUpTime,
          bedTime
        );
      } catch (error) {
        console.error("Error initializing notifications:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeNotifications();
  }, [requestPermissionAndSchedule]);

  return null;
}
