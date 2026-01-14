import { Container } from "@/components/container";
import { GlassVisualization } from "@/components/glass-visualization";
import {
  AddWaterModal,
  TAddWaterModalRef,
} from "@/components/home/add-water-modal";
import { BadgePercentage } from "@/components/home/badge-percentage";
import { HomeHeader } from "@/components/home/header";
import { HeaderGoal } from "@/components/home/header-goal";
import { PrimaryActionButton } from "@/components/home/primary-action-button";
import { QuickActionChips } from "@/components/home/quick-action-chips";
import { useAddRegisterInDay } from "@/hooks/use-add-register-in-day";
import { useGetSettings } from "@/hooks/use-get-settings";
import { useGetTodayRegisterLogs } from "@/hooks/use-get-today-register-logs";
import { useGoalCompletionNotifications } from "@/hooks/use-goal-completion-notifications";
import { mlToOz, ozToMl } from "@/utils/formatting";
import React, { useRef } from "react";
import { View } from "react-native";

const quickAddAmountsMl = [200, 350, 500];
const quickAddAmountsOz = [7, 12, 17];

export default function DailyTracker() {
  const refModal = useRef<TAddWaterModalRef>(null);
  const { addRegister } = useAddRegisterInDay();
  const { totalMl } = useGetTodayRegisterLogs();
  const { goal: goalMl, unit } = useGetSettings();

  // Watch for goal completion and handle notifications
  useGoalCompletionNotifications(totalMl, goalMl);

  const goal = unit === "oz" ? mlToOz(goalMl) : goalMl;
  const todayIntake = unit === "oz" ? mlToOz(totalMl) : totalMl;
  const percentage =
    goalMl > 0 ? Math.min(100, Math.round((totalMl / goalMl) * 100)) : 0;

  const quickAddAmounts = unit === "ml" ? quickAddAmountsMl : quickAddAmountsOz;

  const handleQuickAdd = async (amount: number) => {
    const amountInMl = unit === "oz" ? ozToMl(amount) : amount;
    await addRegister(amountInMl);
  };

  const handleCustomAdd = async (customAmount: string) => {
    const amount = parseFloat(customAmount);
    if (!isNaN(amount) && amount > 0) {
      const amountInMl = unit === "oz" ? ozToMl(amount) : amount;
      await addRegister(amountInMl);
    }
  };

  return (
    <Container>
      <HomeHeader />

      <View className="flex-1 flex-col items-center justify-center relative">
        <HeaderGoal {...{ todayIntake, goal, unit }} />
        <GlassVisualization percentage={percentage} />
        <View className="absolute bottom-12">
          <BadgePercentage percentage={percentage} />
        </View>
      </View>

      <View className="flex flex-col gap-5 px-6 pb-8 pt-4 bg-background-light dark:bg-background-dark">
        <QuickActionChips
          options={quickAddAmounts}
          onAdd={handleQuickAdd}
          unit={unit}
        />

        <PrimaryActionButton onPress={() => refModal.current?.open()} />
      </View>
      <AddWaterModal ref={refModal} onSubmit={handleCustomAdd} unit={unit} />
    </Container>
  );
}
