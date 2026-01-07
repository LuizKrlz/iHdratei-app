import { useCallback } from "react";
import { Alert } from "react-native";
import {
  cancelAllScheduledNotifications,
  requestNotificationPermission,
  scheduleReminderNotifications,
} from "@/utils/notifications";

/**
 * Mapeia a frequência em minutos para o valor do enum do banco
 */
export function mapFrequencyToMinutes(
  frequency: "fifteen_minutes" | "half_hour" | "forty_five_minutes" | "one_hour"
): number {
  switch (frequency) {
    case "fifteen_minutes":
      return 15;
    case "half_hour":
      return 30;
    case "forty_five_minutes":
      return 45;
    case "one_hour":
      return 60;
    default:
      return 60;
  }
}

/**
 * Hook para gerenciar notificações de lembrete
 */
export function useNotifications() {
  /**
   * Solicita permissão e agenda notificações se concedida
   */
  const requestPermissionAndSchedule = useCallback(
    async (
      enabled: boolean,
      frequency: "fifteen_minutes" | "half_hour" | "forty_five_minutes" | "one_hour",
      wakeUpTime: string,
      bedTime: string
    ): Promise<boolean> => {
      if (!enabled) {
        // Se desabilitado, cancela todas as notificações
        await cancelAllScheduledNotifications();
        return true;
      }

      // Solicita permissão
      const hasPermission = await requestNotificationPermission();

      if (!hasPermission) {
        Alert.alert(
          "Permission Required",
          "Please enable notifications in your device settings to receive reminders.",
          [{ text: "OK" }]
        );
        return false;
      }

      // Cancela notificações antigas antes de agendar novas
      await cancelAllScheduledNotifications();

      // Calcula intervalo em minutos
      const intervalMinutes = mapFrequencyToMinutes(frequency);

      try {
        // Agenda novas notificações
        await scheduleReminderNotifications(
          wakeUpTime,
          bedTime,
          intervalMinutes
        );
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

