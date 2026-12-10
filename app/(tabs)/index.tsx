import { Container } from "@/components/container";
import { FadeInView } from "@/components/fade-in-view";
import {
  AddWaterModal,
  TAddWaterModalRef,
} from "@/components/home/add-water-modal";
import { BadgePercentage } from "@/components/home/badge-percentage";
import { CircularProgress } from "@/components/home/circular-progress";
import { HomeHeader } from "@/components/home/header";
import { QuickActionChips } from "@/components/home/quick-action-chips";
import { useAddRegisterInDay } from "@/hooks/use-add-register-in-day";
import { useGetSettings } from "@/hooks/use-get-settings";
import { useGetTodayGoal } from "@/hooks/use-get-today-goal";
import { useGetTodayRegisterLogs } from "@/hooks/use-get-today-register-logs";
import { useGoalCompletionNotifications } from "@/hooks/use-goal-completion-notifications";
import { mlToOz, ozToMl } from "@/utils/formatting";
import { useRef } from "react";
import { Platform, StatusBar, Text, useColorScheme, View } from "react-native";

const quickAddAmountsMl = [250, 350, 500];
const quickAddAmountsOz = [8, 12, 17];

export default function DailyTracker() {
  const colorScheme = useColorScheme();
  const refModal = useRef<TAddWaterModalRef>(null);
  const { addRegister } = useAddRegisterInDay();
  const { totalMl } = useGetTodayRegisterLogs();
  const { unit } = useGetSettings();
  const { goalMl } = useGetTodayGoal();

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

  const handlePrimaryPress = () => {
    // Default to 350ml (middle option)
    const defaultAmount = quickAddAmounts[1];
    handleQuickAdd(defaultAmount);
  };

  const handlePrimaryLongPress = () => {
    // Long press opens modal for custom amount
    refModal.current?.open();
  };

  const handleCustomAdd = async (customAmount: string) => {
    const amount = parseFloat(customAmount);
    if (!isNaN(amount) && amount > 0) {
      const amountInMl = unit === "oz" ? ozToMl(amount) : amount;
      await addRegister(amountInMl);
    }
  };

  const isAndroid = Platform.OS === "android";

  return (
    <Container
      className={Platform.OS === "ios" ? "pb-safe-offset-16" : undefined}
    >
      <StatusBar
        barStyle={
          isAndroid
            ? colorScheme === "dark"
              ? "light-content"
              : "dark-content"
            : "default"
        }
      />
      <View
        className={`relative flex flex-1 w-full flex-col overflow-hidden bg-background-light dark:bg-deep-blue`}
      >
        {/* Header */}
        <HomeHeader />

        {percentage === 100 && (
          <FadeInView>
            <View className="bg-green-200 rounded-xl p-2 md:p-4 mx-auto">
              <Text className="text-green-800 font-semibold text-sm md:text-lg">
                Congratulations! You've reached your daily goal!
              </Text>
            </View>
          </FadeInView>
        )}

        {/* Progress Ring Section */}
        <View className="relative flex-1 mx-auto my-10 flex items-center justify-center size-60 md:size-80">
          <CircularProgress
            percentage={percentage}
            todayIntake={todayIntake}
            goal={goal}
            unit={unit}
          />
          <BadgePercentage percentage={percentage} />
        </View>

        {/* Quick Actions Section */}
        <View className="pt-8 mt-4 flex flex-col items-center gap-10">
          <QuickActionChips
            options={quickAddAmounts}
            onAdd={handleQuickAdd}
            onPrimaryPress={handlePrimaryPress}
            onPrimaryLongPress={handlePrimaryLongPress}
            unit={unit}
          />
        </View>
      </View>

      <AddWaterModal ref={refModal} onSubmit={handleCustomAdd} unit={unit} />
    </Container>
  );
}
