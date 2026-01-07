import { useNotifications } from "@/hooks/use-notifications";
import { storage } from "@/utils/storage";
import { useEffect, useState } from "react";

type FrequencyEnum =
  | "fifteen_minutes"
  | "half_hour"
  | "forty_five_minutes"
  | "one_hour";

export function useReminderSettings() {
  const [enabled, setEnabled] = useState(false);
  const [frequency, setFrequency] = useState(60); // minutes: 15, 30, 45, 60
  const [wakeUpTime, setWakeUpTime] = useState("08:00");
  const [bedTime, setBedTime] = useState("22:00");
  const [isLoading, setIsLoading] = useState(true);
  const { requestPermissionAndSchedule } = useNotifications();

  // Carregar configurações do AsyncStorage ao montar
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const [enabledValue, frequencyValue, wakeUpTimeValue, bedTimeValue] =
          await Promise.all([
            storage.getRemindersEnabled(),
            storage.getReminderFrequency(),
            storage.getWakeUpTime(),
            storage.getBedtime(),
          ]);

        setEnabled(enabledValue);
        setFrequency(frequencyValue);
        setWakeUpTime(wakeUpTimeValue);
        setBedTime(bedTimeValue);
      } catch (error) {
        console.error("Error loading reminder settings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  // Mapeia frequência em minutos para enum
  const mapFrequencyToEnum = (minutes: number): FrequencyEnum => {
    switch (minutes) {
      case 15:
        return "fifteen_minutes";
      case 30:
        return "half_hour";
      case 45:
        return "forty_five_minutes";
      case 60:
        return "one_hour";
      default:
        return "one_hour";
    }
  };

  // Salvar e agendar notificações
  const saveSettings = async (
    newEnabled: boolean,
    newFrequency: number,
    newWakeUpTime: string,
    newBedTime: string
  ) => {
    try {
      // Salvar no AsyncStorage
      await Promise.all([
        storage.setRemindersEnabled(newEnabled),
        storage.setReminderFrequency(newFrequency),
        storage.setWakeUpTime(newWakeUpTime),
        storage.setBedtime(newBedTime),
      ]);

      // Atualizar estado local
      setEnabled(newEnabled);
      setFrequency(newFrequency);
      setWakeUpTime(newWakeUpTime);
      setBedTime(newBedTime);

      // Agendar notificações
      const frequencyEnum = mapFrequencyToEnum(newFrequency);
      await requestPermissionAndSchedule(
        newEnabled,
        frequencyEnum,
        newWakeUpTime,
        newBedTime
      );
    } catch (error) {
      console.error("Error saving reminder settings:", error);
      throw error;
    }
  };

  return {
    enabled,
    frequency,
    wakeUpTime,
    bedTime,
    isLoading,
    saveSettings,
  };
}

