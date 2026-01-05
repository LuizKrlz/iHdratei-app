import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

type TQuickActionChipsProps = {
  options: number[];
  onAdd(amount: number): void;
  unit: "ml" | "oz";
};

export function QuickActionChips({
  options,
  onAdd,
  unit,
}: TQuickActionChipsProps) {
  return (
    <View className="flex-row w-full items-center gap-3">
      {options.map((amount) => (
        <Pressable
          key={amount}
          onPress={() => onAdd(amount)}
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
  );
}
