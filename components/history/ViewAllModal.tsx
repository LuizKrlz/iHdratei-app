import { MaterialIcons } from "@expo/vector-icons";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LogItem } from "./LogItem";

interface LogData {
  date: Date;
  key: string;
  total: number;
  records: number;
  percentage: number;
}

interface ViewAllModalProps {
  visible: boolean;
  onClose: () => void;
  allLogs: LogData[];
  todayKey: string;
  unit: string;
  getProgressColor: (percentage: number) => string;
}

export function ViewAllModal({
  visible,
  onClose,
  allLogs,
  todayKey,
  unit,
  getProgressColor,
}: ViewAllModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1">
        <Pressable
          className="absolute inset-0 bg-black/50"
          onPress={onClose}
        />
        <View
          className="absolute bottom-0 left-0 right-0 bg-background-light dark:bg-background-dark rounded-t-3xl"
          style={{ maxHeight: "90%" }}
        >
          <SafeAreaView edges={["bottom"]} className="flex-1">
            {/* Modal Header */}
            <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-white/10">
              <Text className="text-slate-900 dark:text-white text-lg font-bold">
                All Logs
              </Text>
              <Pressable onPress={onClose}>
                <MaterialIcons name="close" size={24} color="#64748b" />
              </Pressable>
            </View>

            {/* Modal Content */}
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerClassName="pb-4"
            >
              {allLogs.length === 0 ? (
                <View className="items-center justify-center py-12 px-4">
                  <MaterialIcons
                    name="water-drop"
                    size={48}
                    color="#94a3b8"
                  />
                  <Text className="text-gray-500 dark:text-gray-400 text-sm mt-4">
                    No logs available
                  </Text>
                </View>
              ) : (
                <View className="flex-col gap-3 px-4 pt-4">
                  {allLogs.map((log) => (
                    <LogItem
                      key={log.key}
                      log={log}
                      todayKey={todayKey}
                      unit={unit}
                      getProgressColor={getProgressColor}
                    />
                  ))}
                </View>
              )}
            </ScrollView>
          </SafeAreaView>
        </View>
      </View>
    </Modal>
  );
}

