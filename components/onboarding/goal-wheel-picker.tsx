import { colors } from "@/theme/constants";
import WheelPicker from "@quidone/react-native-wheel-picker";
import React, { useMemo } from "react";
import { Platform, StyleSheet, Text, useColorScheme, View } from "react-native";

type GoalWheelPickerProps = {
  value: number; // current value in ml
  onValueChange: (value: number) => void;
  min?: number; // default 500
  max?: number; // default 5000
  step?: number; // default 50
};

const ITEM_HEIGHT = 70;
const VISIBLE_ITEMS = 5; // Show more items for wheel effect
const CONTAINER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS; // 350px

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
        <View className="flex items-baseline gap-2 justify-center flex-row">
          <Text
            style={[
              styles.selectedValue,
              {
                color: colors.primary,
                fontSize: 56,
              },
            ]}
          >
            {item.value.toLocaleString("en-US")}
          </Text>
          <View
            className="border px-2 py-0.5 rounded-lg"
            style={{
              backgroundColor: `${colors.primary}33`, // 20% opacity
              borderColor: `${colors.primary}4D`, // 30% opacity
            }}
          >
            <Text
              className="text-primary font-bold text-base uppercase tracking-widest"
              style={{ fontFamily: "Lexend-Bold" }}
            >
              ml
            </Text>
          </View>
        </View>
      );
    }

    return (
      <Text
        style={[
          styles.valueText,
          {
            color:
              colorScheme === "dark"
                ? "rgba(255, 255, 255, 0.1)"
                : "rgba(0, 0, 0, 0.15)",
          },
        ]}
      >
        {item.label}
      </Text>
    );
  };

  // Render overlay (selection lines)
  const renderOverlay = () => {
    return (
      <View
        className="absolute left-0 right-0 top-[93%] pointer-events-none z-10"
        style={[
          styles.selectionIndicator,
          {
            transform: [{ translateY: -CONTAINER_HEIGHT / 2 }],
          },
        ]}
      >
        <View
          style={{
            height: ITEM_HEIGHT,
            borderTopWidth: 1,
            borderBottomWidth: 1,
            borderColor:
              colorScheme === "dark"
                ? "rgba(255, 255, 255, 0.05)"
                : "rgba(0, 0, 0, 0.08)",
          }}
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
            width: CONTAINER_HEIGHT,
            height: CONTAINER_HEIGHT,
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
        overlayItemStyle={styles.overlayItem}
        style={[styles.picker, { zIndex: 1 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: CONTAINER_HEIGHT,
    width: "100%",
    maxWidth: 400, // Limit max width to maintain proportion
    overflow: "hidden",
    alignSelf: "center",
  },
  backgroundGlow: {
    pointerEvents: "none", // Don't block touches
  },
  selectionIndicator: {
    height: CONTAINER_HEIGHT,
    width: "100%",
  },
  picker: {
    flex: 1,
    width: "100%",
  },
  valueText: {
    fontFamily: "Lexend-Medium",
    textAlign: "center",
    fontSize: 20,
  },
  selectedValue: {
    fontFamily: "Lexend-Bold",
    textAlign: "center",
  },
  overlayItem: {
    // Style for item in overlay (center)
  },
});
