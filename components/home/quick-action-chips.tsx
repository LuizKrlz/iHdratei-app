import { useI18n } from "@/contexts/i18n-context";
import { Text, useColorScheme, View } from "react-native";
import { PrimaryActionButton } from "./primary-action-button";
import { QuickActionChip } from "./quick-action-chip";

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
  const { t } = useI18n();
  const isDark = colorScheme === "dark";

  // Split options: assuming the middle option is the primary one
  // If options has 3 items: [0] is Left, [1] is Primary (hidden), [2] is Right
  const midIndex = Math.floor(options.length / 2);
  const leftOptions = options.slice(0, midIndex);
  const rightOptions = options.slice(midIndex + 1);

  // Helper to render chips
  const renderChips = (chips: number[], startIndex: number) =>
    chips.map((amount, idx) => (
      <View key={`${amount}-${idx}`} className="mx-2">
        <QuickActionChip
          amount={amount}
          label={
            // For now, simple logic: first item is 'small', last is 'large'
            // But we should probably use dynamic labels if we have more chips.
            // Keeping it backward compatible with "small" and "large" for 3 items.
            // If options.length > 3, we might need generic labels or just the amount.
            options.length === 3
              ? idx === 0 && startIndex === 0
                ? t("home.small")
                : t("home.large")
              : ""
          }
          onPress={() => onAdd(amount)}
        />
      </View>
    ));

  return (
    <View className="flex items-center justify-center gap-4 w-full">
      <View className="flex-row items-center justify-center flex-wrap w-full px-4">
        {/* Left Chips */}
        <View className="flex-row items-center justify-center flex-wrap shrink">
          {renderChips(leftOptions, 0)}
        </View>

        {/* Primary button in center */}
        <View className="mx-4">
          <PrimaryActionButton
            onPress={onPrimaryPress}
            onLongPress={onPrimaryLongPress}
          />
        </View>

        {/* Right Chips */}
        <View className="flex-row items-center justify-center flex-wrap shrink">
          {renderChips(rightOptions, midIndex + 1)}
        </View>
      </View>

      <Text
        className={`text-center text-xs uppercase tracking-[0.2em] ${isDark ? "text-white/50" : "text-slate-400"
          }`}
      >
        {t("home.tapPlusFor")} {options[midIndex] || 350} {unit}{" "}
        {t("home.default")}
      </Text>
    </View>
  );
}
