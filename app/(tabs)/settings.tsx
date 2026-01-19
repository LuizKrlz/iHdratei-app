import { Container } from "@/components/container";
import { SegmentedControl } from "@/components/segmented-control";
import { RemindersSection } from "@/components/settings/reminders-section";
import { useOnboarding } from "@/contexts/onboarding-context";
import { useGetSettings } from "@/hooks/use-get-settings";
import { useUpdateSettings } from "@/hooks/use-update-settings";
import { mlToOz } from "@/utils/formatting";
import { MaterialIcons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { z } from "zod";

const settingsSchema = z.object({
  dailyGoal: z
    .string()
    .min(1, "Goal is required")
    .refine(
      (val) => {
        const num = parseFloat(val);
        return !isNaN(num) && num > 0 && num <= 10000;
      },
      { message: "Goal must be between 1 and 10000" }
    ),
  selectedUnit: z.enum(["ml", "oz"]),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

export default function Settings() {
  const { goal: goalMl, unit } = useGetSettings();
  const { updateSettings } = useUpdateSettings();
  const { resetOnboarding } = useOnboarding();
  const router = useRouter();

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      dailyGoal: unit === "oz" ? mlToOz(goalMl).toString() : goalMl.toString(),
      selectedUnit: unit,
    },
  });

  const selectedUnit = watch("selectedUnit");
  const dailyGoal = watch("dailyGoal");

  // Load settings when they change
  useEffect(() => {
    const goalInCurrentUnit = unit === "oz" ? mlToOz(goalMl) : goalMl;
    reset({
      dailyGoal: goalInCurrentUnit.toString(),
      selectedUnit: unit,
    });
  }, [goalMl, unit, reset]);

  const onSubmit = async (data: SettingsFormData) => {
    try {
      await updateSettings({
        goal: parseFloat(data.dailyGoal),
        unit: data.selectedUnit,
      });

      Alert.alert("Success", "Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      Alert.alert("Error", "Failed to save settings. Please try again.");
    }
  };

  const handleResetOnboarding = async () => {
    Alert.alert(
      "Reset Onboarding",
      "This will reset the onboarding flow. You will be redirected to the onboarding screen.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            try {
              await resetOnboarding();
              router.replace("/(onboarding)");
            } catch (error) {
              console.error("Error resetting onboarding:", error);
              Alert.alert("Error", "Failed to reset onboarding. Please try again.");
            }
          },
        },
      ]
    );
  };

  return (
    <Container>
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
          <View className="bg-surface-light dark:bg-surface-dark rounded-xl p-5  border border-slate-200 dark:border-slate-700/50">
            <View className="flex-col gap-2">
              <Text className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                Target amount
              </Text>
              <View className="relative">
                <Controller
                  control={control}
                  name="dailyGoal"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      className="w-full bg-slate-50 dark:bg-[#111c22] text-slate-900 dark:text-white text-3xl font-bold p-4 rounded-lg border border-slate-200 dark:border-[#325567] focus:border-primary"
                      placeholder="0"
                      placeholderTextColor="#cbd5e1"
                      value={value}
                      onChangeText={onChange}
                      keyboardType="numeric"
                    />
                  )}
                />
                {errors.dailyGoal && (
                  <Text className="text-red-500 text-xs mt-1">
                    {errors.dailyGoal.message}
                  </Text>
                )}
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
          <View className="bg-surface-light dark:bg-surface-dark rounded-xl p-2  border border-slate-200 dark:border-slate-700/50">
            <Controller
              control={control}
              name="selectedUnit"
              render={({ field: { onChange, value } }) => (
                <SegmentedControl
                  options={[
                    { label: "Milliliters (ml)", value: "ml" },
                    { label: "Ounces (oz)", value: "oz" },
                  ]}
                  value={value}
                  onValueChange={(newValue) => {
                    const newUnit = newValue as "ml" | "oz";
                    onChange(newUnit);
                    // Convert goal when unit changes
                    const currentGoal = parseFloat(dailyGoal) || 0;
                    if (value === "ml" && newUnit === "oz") {
                      setValue(
                        "dailyGoal",
                        Math.round(currentGoal * 0.033814).toString()
                      );
                    } else if (value === "oz" && newUnit === "ml") {
                      setValue(
                        "dailyGoal",
                        Math.round(currentGoal * 29.5735).toString()
                      );
                    }
                  }}
                />
              )}
            />
          </View>
        </View>

        {/* Reminders Section */}
        <RemindersSection />

        {/* Bottom Action Bar */}
        <View className="w-full max-w-lg mx-auto flex-col items-center gap-4 pt-4">
          <Pressable
            onPress={handleSubmit(onSubmit)}
            className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-lg active:scale-[0.98] flex-row items-center justify-center gap-2"
            style={{ shadowColor: "#2badee", shadowOpacity: 0.25 }}
          >
            <MaterialIcons name="save" size={20} color="#ffffff" />
            <Text className="text-white font-bold">Save Changes</Text>
          </Pressable>

          {/* Dev Mode: Reset Onboarding Button */}
          {__DEV__ && (
            <Pressable
              onPress={handleResetOnboarding}
              className="w-full bg-red-500/10 dark:bg-red-500/20 border border-red-500/30 text-red-500 font-bold py-3 rounded-xl active:scale-[0.98] flex-row items-center justify-center gap-2"
            >
              <MaterialIcons name="refresh" size={18} color="#ef4444" />
              <Text className="text-red-500 font-semibold text-sm">
                Reset Onboarding (Dev)
              </Text>
            </Pressable>
          )}

          <Text className="text-xs text-slate-400 dark:text-slate-600 font-medium">
            App Version 1.0.0
          </Text>
        </View>
      </ScrollView>
    </Container>
  );
}
