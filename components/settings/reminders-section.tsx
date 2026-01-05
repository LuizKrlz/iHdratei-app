import React from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Controller, Control, FieldErrors } from "react-hook-form";
import { TimePicker } from "@/components/time-picker";
import { ToggleSwitch } from "@/components/toggle-switch";

interface RemindersSectionProps {
  control: Control<any>;
  errors: FieldErrors<any>;
}

export const RemindersSection: React.FC<RemindersSectionProps> = ({
  control,
  errors,
}) => {
  const handleFrequencyPress = (setValue: (value: number) => void) => {
    Alert.alert("Frequency", "Select reminder frequency", [
      { text: "Every 1 hour", onPress: () => setValue(1) },
      { text: "Every 2 hours", onPress: () => setValue(2) },
      { text: "Every 3 hours", onPress: () => setValue(3) },
      { text: "Every 4 hours", onPress: () => setValue(4) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <View className="pt-4">
      <View className="flex-row items-center justify-between mb-3 px-1">
        <Text className="text-slate-900 dark:text-white text-lg font-bold tracking-tight">
          Reminders
        </Text>
        <MaterialIcons
          name="notifications-active"
          size={24}
          color="#2badee"
        />
      </View>
      <View className="bg-surface-light dark:bg-surface-dark rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700/50 divide-y divide-slate-100 dark:divide-slate-800">
        {/* Main Toggle */}
        <View className="p-4 flex-row items-center justify-between">
          <View className="flex-col">
            <Text className="text-slate-900 dark:text-white font-medium">
              Enable Reminders
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Get notified to drink water
            </Text>
          </View>
          <Controller
            control={control}
            name="remindersEnabled"
            render={({ field: { onChange, value } }) => (
              <ToggleSwitch value={value} onValueChange={onChange} />
            )}
          />
        </View>

        {/* Frequency */}
        <Controller
          control={control}
          name="frequency"
          render={({ field: { onChange, value } }) => (
            <Pressable
              onPress={() => handleFrequencyPress(onChange)}
              className="w-full p-4 flex-row items-center justify-between hover:bg-slate-50 dark:hover:bg-white/5"
            >
              <Text className="text-slate-700 dark:text-slate-200 font-medium">
                Frequency
              </Text>
              <View className="flex-row items-center gap-2">
                <Text className="text-primary font-medium">
                  Every {value} hour{value !== 1 ? "s" : ""}
                </Text>
                <MaterialIcons name="chevron-right" size={20} color="#94a3b8" />
              </View>
            </Pressable>
          )}
        />

        {/* Wake up time */}
        <Controller
          control={control}
          name="wakeUpTime"
          render={({ field: { onChange, value } }) => (
            <View className="w-full p-4 flex-row items-center justify-between">
              <Text className="text-slate-700 dark:text-slate-200 font-medium">
                Wake up time
              </Text>
              <TimePicker
                value={value}
                onValueChange={onChange}
              />
            </View>
          )}
        />
        {errors.wakeUpTime && (
          <Text className="text-red-500 text-xs px-4 pb-2">
            {errors.wakeUpTime.message}
          </Text>
        )}

        {/* Bedtime */}
        <Controller
          control={control}
          name="bedTime"
          render={({ field: { onChange, value } }) => (
            <View className="w-full p-4 flex-row items-center justify-between">
              <Text className="text-slate-700 dark:text-slate-200 font-medium">
                Bedtime
              </Text>
              <TimePicker
                value={value}
                onValueChange={onChange}
              />
            </View>
          )}
        />
        {errors.bedTime && (
          <Text className="text-red-500 text-xs px-4 pb-2">
            {errors.bedTime.message}
          </Text>
        )}
      </View>
    </View>
  );
};

