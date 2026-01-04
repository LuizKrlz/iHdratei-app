import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { formatTime } from '@/utils/formatting';

interface TimePickerProps {
  value: string; // HH:mm format
  onPress?: () => void;
  label?: string;
}

export const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onPress,
  label,
}) => {
  const content = (
    <View className="flex-row items-center gap-2">
      {label && (
        <Text className="text-slate-700 dark:text-slate-200 font-medium">
          {label}
        </Text>
      )}
      <View className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
        <Text className="text-slate-900 dark:text-white text-sm font-medium">
          {formatTime(value)}
        </Text>
      </View>
      <MaterialIcons name="chevron-right" size={20} color="#94a3b8" />
    </View>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{content}</Pressable>;
  }

  return content;
};

