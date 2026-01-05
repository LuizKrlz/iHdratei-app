import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface SegmentedControlOption {
  label: string;
  value: string;
}

interface SegmentedControlProps {
  options: SegmentedControlOption[];
  value: string;
  onValueChange: (value: string) => void;
}

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  options,
  value,
  onValueChange,
}) => {
  const handlePress = (optionValue: string) => {
    if (onValueChange && optionValue !== value) {
      onValueChange(optionValue);
    }
  };

  return (
    <View className="flex flex-row p-1 bg-slate-100 dark:bg-white/5 rounded-lg">
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <TouchableOpacity
            key={option.value}
            onPress={() => handlePress(option.value)}
            activeOpacity={0.7}
            className={`flex-1 py-2.5 rounded-md items-center justify-center ${
              isSelected ? "bg-primary dark:bg-primary shadow-sm" : ""
            }`}
          >
            <Text
              className={`text-sm font-medium ${
                isSelected ? "text-white" : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
