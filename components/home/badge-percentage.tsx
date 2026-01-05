import { MaterialIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";

export function BadgePercentage({ percentage }: { percentage: number }) {
  return (
    <View className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-surface-light dark:bg-surface-dark shadow-lg border border-slate-100 dark:border-slate-700">
      <MaterialIcons name="water-drop" size={18} color="#2badee" />
      <Text className="text-sm font-bold text-slate-800 dark:text-white ml-1.5">
        {percentage}%
      </Text>
    </View>
  );
}
