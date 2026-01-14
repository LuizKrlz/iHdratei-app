import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { PrimaryActionButton } from "./primary-action-button";

type TQuickActionChipsProps = {
  options: number[];
  onAdd(amount: number): void;
  onPrimaryPress(): void;
  onPrimaryLongPress?(): void;
  unit: "ml" | "oz";
};

export function QuickActionChips({
  options,
  onAdd,
  onPrimaryPress,
  onPrimaryLongPress,
  unit,
}: TQuickActionChipsProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  // Assuming options are [250, 350, 500] for ml or equivalent for oz
  const [smallAmount, , largeAmount] = options;

  return (
    <View className="flex items-center justify-center gap-8 w-full">
      <View className="flex-row items-center justify-center gap-8 pl-2">
        {/* Small button */}
        <Pressable
          onPress={() => onAdd(smallAmount)}
          className="flex flex-col items-center gap-3 group active:scale-95"
        >
          <View
            className={`size-16 rounded-full flex items-center justify-center border ${
              isDark ? "border-white/10" : "border-slate-200"
            }`}
            style={[
              styles.glassCard,
              {
                backgroundColor: isDark
                  ? "rgba(12, 21, 46, 0.8)"
                  : "rgba(255, 255, 255, 0.9)",
              },
            ]}
          >
            <Text
              className={`font-bold group-active:text-primary ${
                isDark ? "text-white/60" : "text-slate-600"
              }`}
            >
              {smallAmount}
            </Text>
          </View>
          <Text
            className={`text-sm uppercase tracking-widest ${
              isDark ? "text-white/50" : "text-slate-400"
            }`}
          >
            Small
          </Text>
        </Pressable>

        {/* Primary button in center */}
        <PrimaryActionButton
          onPress={onPrimaryPress}
          onLongPress={onPrimaryLongPress}
        />

        {/* Large button */}
        <Pressable
          onPress={() => onAdd(largeAmount)}
          className="flex flex-col items-center gap-3 group active:scale-95"
        >
          <View
            className={`size-16 rounded-full flex items-center justify-center border ${
              isDark ? "border-white/10" : "border-slate-200"
            }`}
            style={[
              styles.glassCard,
              {
                backgroundColor: isDark
                  ? "rgba(12, 21, 46, 0.8)"
                  : "rgba(255, 255, 255, 0.9)",
              },
            ]}
          >
            <Text
              className={`font-bold group-active:text-primary ${
                isDark ? "text-white/60" : "text-slate-600"
              }`}
            >
              {largeAmount}
            </Text>
          </View>
          <Text
            className={`text-sm uppercase tracking-widest ${
              isDark ? "text-white/50" : "text-slate-400"
            }`}
          >
            Large
          </Text>
        </Pressable>
      </View>
      <Text
        className={`text-center text-xs uppercase tracking-[0.2em] ${
          isDark ? "text-white/50" : "text-slate-400"
        }`}
      >
        Tap plus for {options[1] || 350}
        {unit} default
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  glassCard: {
    // Glass card effect
  },
});
