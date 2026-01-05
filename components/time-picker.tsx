import React, { useState } from 'react';
import { View, Text, Pressable, Platform, Modal } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { formatTime } from '@/utils/formatting';
import DateTimePicker from '@react-native-community/datetimepicker';

interface TimePickerProps {
  value: string; // HH:mm format
  onValueChange?: (value: string) => void;
  onPress?: () => void;
  label?: string;
}

export const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onValueChange,
  onPress,
  label,
}) => {
  const [showPicker, setShowPicker] = useState(false);

  // Convert HH:mm string to Date object
  const getDateFromTimeString = (timeString: string): Date => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  // Convert Date object to HH:mm string
  const getTimeStringFromDate = (date: Date): string => {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const [selectedTime, setSelectedTime] = useState(() => getDateFromTimeString(value));

  // Update selectedTime when value prop changes
  React.useEffect(() => {
    setSelectedTime(getDateFromTimeString(value));
  }, [value]);

  const handleTimeChange = (event: any, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }

    if (date) {
      setSelectedTime(date);
      const timeString = getTimeStringFromDate(date);
      if (onValueChange) {
        onValueChange(timeString);
      }
    }
  };

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      setShowPicker(true);
    }
  };

  const handleConfirm = () => {
    setShowPicker(false);
    const timeString = getTimeStringFromDate(selectedTime);
    if (onValueChange) {
      onValueChange(timeString);
    }
  };

  const handleCancel = () => {
    setShowPicker(false);
    // Reset to original value
    setSelectedTime(getDateFromTimeString(value));
  };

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

  return (
    <>
      <Pressable onPress={handlePress}>{content}</Pressable>
      
      {Platform.OS === 'ios' && showPicker && (
        <Modal
          transparent
          animationType="slide"
          visible={showPicker}
          onRequestClose={handleCancel}
        >
          <View className="flex-1 justify-end bg-black/50">
            <View className="bg-white dark:bg-slate-800 rounded-t-3xl p-4">
              <View className="flex-row justify-between items-center mb-4">
                <Pressable onPress={handleCancel}>
                  <Text className="text-slate-500 dark:text-slate-400 text-base">
                    Cancel
                  </Text>
                </Pressable>
                <Text className="text-slate-900 dark:text-white text-lg font-semibold">
                  Select Time
                </Text>
                <Pressable onPress={handleConfirm}>
                  <Text className="text-primary text-base font-semibold">
                    Done
                  </Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={selectedTime}
                mode="time"
                is24Hour={true}
                display="spinner"
                onChange={handleTimeChange}
              />
            </View>
          </View>
        </Modal>
      )}

      {Platform.OS === 'android' && showPicker && (
        <DateTimePicker
          value={selectedTime}
          mode="time"
          is24Hour={true}
          display="default"
          onChange={handleTimeChange}
        />
      )}
    </>
  );
};

