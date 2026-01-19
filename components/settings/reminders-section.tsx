import { TimePicker } from "@/components/time-picker";
import { ToggleSwitch } from "@/components/toggle-switch";
import { useI18n } from "@/contexts/i18n-context";
import { useReminderSettings } from "@/hooks/use-reminder-settings";
import {
  requestNotificationPermission,
  setChannelNotification,
} from "@/utils/notifications";
import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";

export const RemindersSection: React.FC = () => {
  const { enabled, frequency, wakeUpTime, bedTime, isLoading, saveSettings } =
    useReminderSettings();
  const { t } = useI18n();

  const [localEnabled, setLocalEnabled] = useState(enabled);
  const [localFrequency, setLocalFrequency] = useState(frequency);
  const [localWakeUpTime, setLocalWakeUpTime] = useState(wakeUpTime);
  const [localBedTime, setLocalBedTime] = useState(bedTime);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setLocalEnabled(enabled);
      setLocalFrequency(frequency);
      setLocalWakeUpTime(wakeUpTime);
      setLocalBedTime(bedTime);
    }
  }, [enabled, frequency, wakeUpTime, bedTime, isLoading]);

  const handleFrequencyPress = () => {
    Alert.alert(
      t("settings.reminders.frequency"),
      t("settings.reminders.selectFrequency"),
      [
        {
          text: t("settings.reminders.every15Minutes"),
          onPress: () => handleFrequencyChange(15),
        },
        {
          text: t("settings.reminders.every30Minutes"),
          onPress: () => handleFrequencyChange(30),
        },
        {
          text: t("settings.reminders.every45Minutes"),
          onPress: () => handleFrequencyChange(45),
        },
        {
          text: t("settings.reminders.every1Hour"),
          onPress: () => handleFrequencyChange(60),
        },
        { text: t("common.cancel"), style: "cancel" },
      ]
    );
  };

  const formatFrequency = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes} ${t("settings.reminders.min")}`;
    }
    const hours = minutes / 60;
    return `${hours} ${hours !== 1 ? t("settings.reminders.hours") : t("settings.reminders.hour")}`;
  };

  const handleToggle = async (newValue: boolean) => {
    setLocalEnabled(newValue);

    if (newValue) {
      const hasPermission = await requestNotificationPermission();
      if (!hasPermission) {
        Alert.alert(
          t("notifications.permissionRequired"),
          t("notifications.enableNotificationsMessage"),
          [{ text: t("common.ok") }]
        );
        setLocalEnabled(false);
        return;
      } else {
        await setChannelNotification();
      }
    }

    await handleSave(newValue, localFrequency, localWakeUpTime, localBedTime);
  };

  const handleSave = async (
    newEnabled: boolean,
    newFrequency: number,
    newWakeUpTime: string,
    newBedTime: string
  ) => {
    setIsSaving(true);
    try {
      await saveSettings(newEnabled, newFrequency, newWakeUpTime, newBedTime);
    } catch (error) {
      console.error("Error saving reminder settings:", error);
      Alert.alert(
        t("settings.error"),
        t("notifications.failedToSaveReminders")
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleTimeChange = async (
    field: "wakeUpTime" | "bedTime",
    value: string
  ) => {
    if (field === "wakeUpTime") {
      setLocalWakeUpTime(value);
    } else {
      setLocalBedTime(value);
    }

    await handleSave(
      localEnabled,
      localFrequency,
      field === "wakeUpTime" ? value : localWakeUpTime,
      field === "bedTime" ? value : localBedTime
    );
  };

  const handleFrequencyChange = async (newFrequency: number) => {
    setLocalFrequency(newFrequency);

    await handleSave(localEnabled, newFrequency, localWakeUpTime, localBedTime);
  };

  if (isLoading) {
    return (
      <View className="pt-4">
        <View className="bg-surface-light dark:bg-surface-dark rounded-xl p-8 items-center justify-center border border-slate-200 dark:border-slate-700/50">
          <ActivityIndicator size="large" color="#2badee" />
        </View>
      </View>
    );
  }

  return (
    <View className="pt-4">
      <View className="flex-row items-center justify-between mb-3 px-1">
        <Text className="text-slate-900 dark:text-white text-lg font-bold tracking-tight">
          {t("settings.reminders.title")}
        </Text>
        <MaterialIcons name="notifications-active" size={24} color="#2badee" />
      </View>
      <View className="bg-surface-light dark:bg-surface-dark rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700/50 divide-y divide-slate-100 dark:divide-slate-800">
        {/* Main Toggle */}
        <View className="p-4 flex-row items-center justify-between">
          <View className="flex-col">
            <Text className="text-slate-900 dark:text-white font-medium">
              {t("settings.reminders.enableReminders")}
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              {t("settings.reminders.getNotified")}
            </Text>
          </View>
          <ToggleSwitch
            value={localEnabled}
            onValueChange={handleToggle}
            disabled={isSaving}
          />
        </View>

        {/* Frequency */}
        <Pressable
          onPress={handleFrequencyPress}
          className="w-full p-4 flex-row items-center justify-between hover:bg-slate-50 dark:hover:bg-white/5"
          disabled={isSaving}
        >
          <Text className="text-slate-700 dark:text-slate-200 font-medium">
            {t("settings.reminders.frequency")}
          </Text>
          <View className="flex-row items-center gap-2">
            <Text className="text-primary font-medium">
              {t("settings.reminders.every")} {formatFrequency(localFrequency)}
            </Text>
            <MaterialIcons name="chevron-right" size={20} color="#94a3b8" />
          </View>
        </Pressable>

        {/* Wake up time */}
        <View className="w-full p-4 flex-row items-center justify-between">
          <Text className="text-slate-700 dark:text-slate-200 font-medium">
            {t("settings.reminders.wakeUpTime")}
          </Text>
          <TimePicker
            value={localWakeUpTime}
            onValueChange={(value) => handleTimeChange("wakeUpTime", value)}
          />
        </View>

        {/* Bedtime */}
        <View className="w-full p-4 flex-row items-center justify-between">
          <Text className="text-slate-700 dark:text-slate-200 font-medium">
            {t("settings.reminders.bedtime")}
          </Text>
          <TimePicker
            value={localBedTime}
            onValueChange={(value) => handleTimeChange("bedTime", value)}
          />
        </View>
      </View>
      {isSaving && (
        <View className="mt-2 items-center">
          <ActivityIndicator size="small" color="#2badee" />
        </View>
      )}
    </View>
  );
};
