import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, Text } from "react-native";

type TPrimaryActionButtonProps = {
  onPress(): void;
};

export function PrimaryActionButton({ onPress }: TPrimaryActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      className="flex flex-row h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary active:scale-[0.98] shadow-lg"
      style={{ shadowColor: "#2badee", shadowOpacity: 0.25 }}
    >
      <MaterialIcons name="local-drink" size={24} color="#ffffff" />
      <Text className="text-lg font-bold text-white tracking-wide">
        Log Water Intake
      </Text>
    </Pressable>
  );
}
