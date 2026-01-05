import { formatDate } from "@/utils/formatting";
import { Text, View } from "react-native";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
};

export function HomeHeader() {
  const today = new Date();
  const dateStr = formatDate(today);

  return (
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
  );
}
