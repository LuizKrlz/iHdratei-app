import { colors } from "@/theme/constants";
import WheelPicker from "@quidone/react-native-wheel-picker";
import React, { useMemo } from "react";
import { StyleSheet, Text, useColorScheme, View } from "react-native";

type GoalWheelPickerProps = {
  value: number; // current value in ml
  onValueChange: (value: number) => void;
  min?: number; // default 500
  max?: number; // default 5000
  step?: number; // default 50
};

const ITEM_HEIGHT = 56;
const VISIBLE_ITEMS = 5;
const SELECTED_FONT_SIZE = 36;
const UNIT_BADGE_HEIGHT = 28;

type PickerItem = {
  value: number;
  label: string;
};

export function GoalWheelPicker({
  value,
  onValueChange,
  min = 500,
  max = 5000,
  step = 50,
}: GoalWheelPickerProps) {
  const colorScheme = useColorScheme();

  // Generate array of values in library format
  const data = useMemo(() => {
    const result: PickerItem[] = [];
    for (let i = min; i <= max; i += step) {
      result.push({
        value: i,
        label: i.toString(),
      });
    }
    return result;
  }, [min, max, step]);

  // Handler for when value changes
  const handleValueChanged = ({ item }: { item: PickerItem }) => {
    onValueChange(item.value);
  };

  // Render custom item
  const renderItem = ({ item }: { item: PickerItem }) => {
    const isSelected = item.value === value;

    if (isSelected) {
      return (
        <View style={styles.selectedRow}>
          <Text style={styles.selectedValue}>
            {item.value.toLocaleString("en-US")}
          </Text>
          <View style={styles.unitBadge}>
            <Text style={styles.unitLabel}>ML</Text>
          </View>
        </View>
      );
    }

    return (
      <Text
        className="text-black/15 font-medium text-center text-xl dark:text-white/10"
        style={styles.idleValue}
      >
        {item.label}
      </Text>
    );
  };

  const renderOverlay = () => {
    return (
      <View pointerEvents="none" style={styles.overlay}>
        <View
          style={[
            styles.selectionBand,
            {
              borderColor:
                colorScheme === "dark"
                  ? "rgba(255, 255, 255, 0.05)"
                  : "rgba(0, 0, 0, 0.08)",
            },
          ]}
        />
      </View>
    );
  };

  return (
    <View
      className="relative flex items-center justify-center"
      style={styles.container}
    >
      {/* Background Glow - Larger circle for wheel effect */}
      <View
        className="absolute rounded-full"
        style={[
          styles.backgroundGlow,
          {
            width: 220,
            height: 220,
            zIndex: 0,
            alignSelf: "center",
            backgroundColor:
              colorScheme === "dark"
                ? `${colors.primary}1A`
                : `${colors.primary}08`, // 10% opacity in dark, 3% in light
          },
        ]}
      />

      {/* Wheel Picker */}
      <WheelPicker
        data={data}
        value={value}
        onValueChanged={handleValueChanged}
        itemHeight={ITEM_HEIGHT}
        visibleItemCount={VISIBLE_ITEMS}
        width="100%"
        enableScrollByTapOnItem={true}
        renderItem={renderItem}
        renderOverlay={renderOverlay}
        itemTextStyle={[
          styles.valueText,
          {
            color:
              colorScheme === "dark"
                ? "rgba(255, 255, 255, 0.1)"
                : "rgba(0, 0, 0, 0.15)",
          },
        ]}
        style={[styles.picker, { zIndex: 1 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 400,
    overflow: "hidden",
    alignSelf: "center",
  },
  backgroundGlow: {
    pointerEvents: "none",
  },
  picker: {
    width: "100%",
  },
  selectedRow: {
    height: ITEM_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  selectedValue: {
    color: colors.primary,
    fontFamily: "Lexend-Bold",
    fontSize: SELECTED_FONT_SIZE,
    lineHeight: 40,
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  unitBadge: {
    height: UNIT_BADGE_HEIGHT,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${colors.primary}33`,
    borderColor: `${colors.primary}4D`,
  },
  unitLabel: {
    color: colors.primary,
    fontFamily: "Lexend-Bold",
    fontSize: 14,
    lineHeight: 16,
    letterSpacing: 2,
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  idleValue: {
    height: ITEM_HEIGHT,
    lineHeight: ITEM_HEIGHT,
    fontFamily: "Lexend-Medium",
    textAlign: "center",
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
  },
  selectionBand: {
    height: ITEM_HEIGHT,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  valueText: {
    fontFamily: "Lexend-Medium",
    textAlign: "center",
    fontSize: 20,
  },
});
