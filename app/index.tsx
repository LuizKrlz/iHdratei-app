import { GlassVisualization } from "@/components/GlassVisualization";
import { formatDate, formatNumber } from "@/utils/formatting";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useWater } from "./context/WaterContext";

const quickAddAmountsMl = [200, 350, 500];
const quickAddAmountsOz = [7, 12, 17];

export default function DailyTracker() {
  const { getTodayIntake, getGoal, getPercentage, addWater, unit } = useWater();

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customAmount, setCustomAmount] = useState("");

  const todayIntake = getTodayIntake();
  const goal = getGoal();
  const percentage = getPercentage();

  const quickAddAmounts = unit === "ml" ? quickAddAmountsMl : quickAddAmountsOz;

  const handleQuickAdd = async (amount: number) => {
    await addWater(amount);
  };

  const handleCustomAdd = async () => {
    const amount = parseFloat(customAmount);
    if (!isNaN(amount) && amount > 0) {
      await addWater(amount);
      setCustomAmount("");
      setShowCustomModal(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const today = new Date();
  const dateStr = formatDate(today);

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 pb-4">
        <View className="flex-col">
          <Text className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {getGreeting()}
          </Text>
          <Text className="text-xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
            Today, {dateStr}
          </Text>
        </View>
      </View>

      {/* Main Visualization Area */}
      <View className="flex-1 flex-col items-center justify-center relative">
        {/* Goal Text */}
        <View className="text-center mb-8 z-10">
          <View className="flex-row items-baseline justify-center gap-1">
            <Text className="text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {formatNumber(todayIntake)}
            </Text>
            <Text className="text-xl font-medium text-slate-400">{unit}</Text>
          </View>
          <Text className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            Goal: {formatNumber(goal)} {unit}
          </Text>
        </View>

        {/* Glass Visualization */}
        <GlassVisualization percentage={percentage} />

        {/* Percentage Badge */}
        <View className="absolute bottom-12">
          <View className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-surface-light dark:bg-surface-dark shadow-lg border border-slate-100 dark:border-slate-700">
            <MaterialIcons name="water-drop" size={18} color="#2badee" />
            <Text className="text-sm font-bold text-slate-800 dark:text-white ml-1.5">
              {percentage}%
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Action Area */}
      <View className="flex flex-col gap-5 px-6 pb-8 pt-4 bg-background-light dark:bg-background-dark">
        {/* Quick Add Chips */}
        <View className="flex-row w-full items-center gap-3">
          {quickAddAmounts.map((amount) => (
            <Pressable
              key={amount}
              onPress={() => handleQuickAdd(amount)}
              className="group flex flex-row flex-1 h-10 shrink-0 items-center justify-center gap-x-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-dark px-4 active:scale-95"
            >
              <MaterialIcons name="add" size={18} color="#2badee" />
              <Text className="text-sm font-bold text-slate-700 dark:text-white">
                {amount}
                {unit}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Primary Action Button */}
        <Pressable
          onPress={() => setShowCustomModal(true)}
          className="flex flex-row h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary active:scale-[0.98] shadow-lg"
          style={{ shadowColor: "#2badee", shadowOpacity: 0.25 }}
        >
          <MaterialIcons name="local-drink" size={24} color="#ffffff" />
          <Text className="text-lg font-bold text-white tracking-wide">
            Log Water Intake
          </Text>
        </Pressable>
      </View>

      {/* Custom Amount Modal */}
      <Modal
        visible={showCustomModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCustomModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-surface-light dark:bg-surface-dark rounded-t-3xl p-6">
            <Text className="text-xl font-bold text-slate-900 dark:text-white mb-4">
              Add Water Intake
            </Text>
            <TextInput
              className="w-full bg-slate-50 dark:bg-[#111c22] text-slate-900 dark:text-white text-2xl font-bold p-4 rounded-lg border border-slate-200 dark:border-[#325567] mb-2"
              placeholder="0"
              placeholderTextColor="#cbd5e1"
              value={customAmount}
              onChangeText={setCustomAmount}
              keyboardType="numeric"
            />
            <Text className="text-xs text-slate-400 dark:text-slate-500 mb-6">
              Amount in {unit}
            </Text>
            <View className="flex-row gap-3">
              <Pressable
                onPress={() => setShowCustomModal(false)}
                className="flex-1 bg-slate-200 dark:bg-slate-700 py-3 rounded-xl items-center"
              >
                <Text className="text-slate-900 dark:text-white font-medium">
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleCustomAdd}
                className="flex-1 bg-primary py-3 rounded-xl items-center"
              >
                <Text className="text-white font-medium">Add</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
