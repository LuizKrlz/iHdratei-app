import { SegmentedControl } from "@/components/SegmentedControl";
import { TimePicker } from "@/components/TimePicker";
import { ToggleSwitch } from "@/components/ToggleSwitch";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useWater } from "./context/WaterContext";

export default function Settings() {
  const { getGoal, setDailyGoal, unit, setUnit, reminders, setReminders } =
    useWater();

  const [dailyGoal, setDailyGoalLocal] = useState(getGoal().toString());
  const [selectedUnit, setSelectedUnit] = useState<"ml" | "oz">(unit);
  const [remindersEnabled, setRemindersEnabled] = useState(reminders.enabled);
  const [frequency, setFrequency] = useState(reminders.frequency);
  const [wakeUpTime, setWakeUpTime] = useState(reminders.wakeUpTime);
  const [bedtime, setBedtime] = useState(reminders.bedtime);

  useEffect(() => {
    setDailyGoalLocal(getGoal().toString());
    setSelectedUnit(unit);
    setRemindersEnabled(reminders.enabled);
    setFrequency(reminders.frequency);
    setWakeUpTime(reminders.wakeUpTime);
    setBedtime(reminders.bedtime);
  }, [getGoal, unit, reminders]);

  const handleSave = async () => {
    const goalNum = parseFloat(dailyGoal);
    if (isNaN(goalNum) || goalNum <= 0) {
      Alert.alert("Invalid Goal", "Please enter a valid daily goal.");
      return;
    }

    await setDailyGoal(goalNum);
    await setUnit(selectedUnit);
    await setReminders({
      enabled: remindersEnabled,
      frequency,
      wakeUpTime,
      bedtime,
    });

    Alert.alert("Success", "Settings saved successfully!");
  };

  const handleFrequencyPress = () => {
    Alert.alert("Frequency", "Select reminder frequency", [
      { text: "Every 1 hour", onPress: () => setFrequency(1) },
      { text: "Every 2 hours", onPress: () => setFrequency(2) },
      { text: "Every 3 hours", onPress: () => setFrequency(3) },
      { text: "Every 4 hours", onPress: () => setFrequency(4) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const handleWakeUpTimePress = () => {
    // In a real app, this would open a time picker
    // For now, we'll use a simple alert
    Alert.prompt(
      "Wake Up Time",
      "Enter time in HH:mm format (24-hour)",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "OK",
          onPress: (time) => {
            if (time && /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
              setWakeUpTime(time);
            } else {
              Alert.alert("Invalid Time", "Please enter time in HH:mm format");
            }
          },
        },
      ],
      "plain-text",
      wakeUpTime
    );
  };

  const handleBedtimePress = () => {
    Alert.prompt(
      "Bedtime",
      "Enter time in HH:mm format (24-hour)",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "OK",
          onPress: (time) => {
            if (time && /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
              setBedtime(time);
            } else {
              Alert.alert("Invalid Time", "Please enter time in HH:mm format");
            }
          },
        },
      ],
      "plain-text",
      bedtime
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      {/* Header */}
      <View className="sticky top-0 z-50 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <View className="flex-row items-center justify-between px-4 py-3 h-16">
          <Text className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex-1 text-center pr-8">
            Settings
          </Text>
          <View className="w-2" />
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="w-full max-w-lg mx-auto p-4 space-y-8 pb-32"
        showsVerticalScrollIndicator={false}
      >
        {/* Goal Section */}
        <View>
          <View className="flex-row items-center justify-between mb-3 px-1">
            <Text className="text-slate-900 dark:text-white text-lg font-bold tracking-tight">
              Daily Goal
            </Text>
            <MaterialIcons name="water-drop" size={24} color="#2badee" />
          </View>
          <View className="bg-surface-light dark:bg-surface-dark rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700/50">
            <View className="flex-col gap-2">
              <Text className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                Target amount
              </Text>
              <View className="relative">
                <TextInput
                  className="w-full bg-slate-50 dark:bg-[#111c22] text-slate-900 dark:text-white text-3xl font-bold p-4 rounded-lg border border-slate-200 dark:border-[#325567] focus:border-primary"
                  placeholder="0"
                  placeholderTextColor="#cbd5e1"
                  value={dailyGoal}
                  onChangeText={setDailyGoalLocal}
                  keyboardType="numeric"
                />
                <View className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Text className="text-slate-400 dark:text-slate-500 font-medium text-lg">
                    {selectedUnit}
                  </Text>
                </View>
              </View>
              <Text className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Recommended daily intake:{" "}
                {selectedUnit === "ml" ? "2000-3000ml" : "67-101oz"}
              </Text>
            </View>
          </View>
        </View>

        {/* Units Section */}
        <View className="pt-4">
          <View className="flex-row items-center justify-between mb-3 px-1">
            <Text className="text-slate-900 dark:text-white text-lg font-bold tracking-tight">
              Units
            </Text>
            <MaterialIcons name="straighten" size={24} color="#2badee" />
          </View>
          <View className="bg-surface-light dark:bg-surface-dark rounded-xl p-2 shadow-sm border border-slate-200 dark:border-slate-700/50">
            <SegmentedControl
              options={[
                { label: "Milliliters (ml)", value: "ml" },
                { label: "Ounces (oz)", value: "oz" },
              ]}
              value={selectedUnit}
              onValueChange={(value) => {
                setSelectedUnit(value as "ml" | "oz");
                // Convert goal when unit changes
                const currentGoal = parseFloat(dailyGoal) || 0;
                if (selectedUnit === "ml" && value === "oz") {
                  setDailyGoalLocal(
                    Math.round(currentGoal * 0.033814).toString()
                  );
                } else if (selectedUnit === "oz" && value === "ml") {
                  setDailyGoalLocal(
                    Math.round(currentGoal * 29.5735).toString()
                  );
                }
              }}
            />
          </View>
        </View>

        {/* Reminders Section */}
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
              <ToggleSwitch
                value={remindersEnabled}
                onValueChange={setRemindersEnabled}
              />
            </View>

            {/* Frequency */}
            <Pressable
              onPress={handleFrequencyPress}
              className="w-full p-4 flex-row items-center justify-between hover:bg-slate-50 dark:hover:bg-white/5"
            >
              <Text className="text-slate-700 dark:text-slate-200 font-medium">
                Frequency
              </Text>
              <View className="flex-row items-center gap-2">
                <Text className="text-primary font-medium">
                  Every {frequency} hour{frequency !== 1 ? "s" : ""}
                </Text>
                <MaterialIcons name="chevron-right" size={20} color="#94a3b8" />
              </View>
            </Pressable>

            {/* Wake up time */}
            <View className="w-full p-4 flex-row items-center justify-between">
              <Text className="text-slate-700 dark:text-slate-200 font-medium">
                Wake up time
              </Text>
              <TimePicker value={wakeUpTime} onPress={handleWakeUpTimePress} />
            </View>

            {/* Bedtime */}
            <View className="w-full p-4 flex-row items-center justify-between">
              <Text className="text-slate-700 dark:text-slate-200 font-medium">
                Bedtime
              </Text>
              <TimePicker value={bedtime} onPress={handleBedtimePress} />
            </View>
          </View>
        </View>

        {/* Bottom Action Bar */}
        <View className="w-full max-w-lg mx-auto flex-col items-center gap-4 pt-4">
          <Pressable
            onPress={handleSave}
            className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-lg active:scale-[0.98] flex-row items-center justify-center gap-2"
            style={{ shadowColor: "#2badee", shadowOpacity: 0.25 }}
          >
            <MaterialIcons name="save" size={20} color="#ffffff" />
            <Text className="text-white font-bold">Save Changes</Text>
          </Pressable>
          <Text className="text-xs text-slate-400 dark:text-slate-600 font-medium">
            App Version 1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
