import { MaterialIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { formatNumber } from "@/utils/formatting";

interface StatsCardProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  iconColor: string;
  iconBgColor: string;
  value: string | number;
  label: string;
  unit?: string;
}

export function StatsCard({
  icon,
  iconColor,
  iconBgColor,
  value,
  label,
  unit,
}: StatsCardProps) {
  return (
    <View className="flex-1 flex-col gap-3 rounded-xl p-5 border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5">
      <View className="flex-row items-center justify-between">
        <View className={`rounded-full p-2 ${iconBgColor}`}>
          <MaterialIcons name={icon} size={20} color={iconColor} />
        </View>
      </View>
      <View>
        <Text className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
          {typeof value === "number" ? formatNumber(value) : value}{" "}
          {unit && (
            <Text className="text-sm font-normal text-gray-500">{unit}</Text>
          )}
        </Text>
        <Text className="text-gray-500 dark:text-gray-400 text-xs font-medium mt-1">
          {label}
        </Text>
      </View>
    </View>
  );
}

