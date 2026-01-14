import { colors } from "@/theme/constants";
import { MaterialIcons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import React, { useMemo } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

type GoalSliderProps = {
  value: number; // in ml
  onValueChange: (value: number) => void;
  min?: number; // default 500
  max?: number; // default 5000
  step?: number; // default 50
};

export function GoalSlider({
  value,
  onValueChange,
  min = 500,
  max = 5000,
  step = 50,
}: GoalSliderProps) {
  return (
    <View className="w-full mt-4 px-2">
      {/* Fine-tune Section */}
      <View className="flex w-full flex-col gap-6">
        <View className="flex w-full items-center justify-between">
          <Text className="text-white/70 text-sm font-medium">
            Fine-tune intake
          </Text>
          <View className="flex items-center gap-1.5">
            <MaterialIcons name="water-drop" size={16} color={colors.primary} />
            <Text
              className="text-primary text-sm font-bold"
              style={{ fontFamily: "Lexend-Bold" }}
            >
              {value} ml
            </Text>
          </View>
        </View>

        {/* Slider */}
        <View className="relative flex h-8 w-full items-center justify-center">
          <View className="w-full" style={styles.sliderContainer}>
            <Slider
              style={styles.slider}
              value={value}
              onValueChange={onValueChange}
              minimumValue={min}
              maximumValue={max}
              step={step}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
              thumbTintColor="#ffffff"
              tapToSeek={true}
            />
          </View>
        </View>

        {/* Min/Max Labels */}
        <View className="flex justify-between w-full opacity-40">
          <Text className="text-white text-xs font-medium">{min} ml</Text>
          <Text className="text-white text-xs font-medium">{max} ml</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sliderContainer: {
    ...Platform.select({
      ios: {
        // iOS needs specific height
      },
      android: {
        // Android needs specific height
      },
    }),
  },
  slider: {
    width: "100%",
    height: 40,
    ...Platform.select({
      ios: {
        // iOS customizations
      },
      android: {
        // Android customizations - thumbTintColor is already defined
      },
    }),
  },
});
