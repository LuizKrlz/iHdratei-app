import { Container } from "@/components/container";
import { getAllScheduledNotificationsWithDetails } from "@/utils/notification-scheduler";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

type ScheduledNotification = {
  identifier: string;
  title: string | undefined;
  body: string | undefined;
  scheduledTime: Date | null;
  triggerType: string;
  rawTrigger: unknown;
  channelId: string | null;
};

export default function DebugNotifications() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<ScheduledNotification[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const scheduled = await getAllScheduledNotificationsWithDetails();
      // Sort by scheduled time
      scheduled.sort((a, b) => {
        if (!a.scheduledTime) return 1;
        if (!b.scheduledTime) return -1;
        return a.scheduledTime.getTime() - b.scheduledTime.getTime();
      });
      setNotifications(scheduled);
    } catch (error) {
      console.error("Error loading notifications:", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadNotifications();
  }, [loadNotifications]);

  const formatTime = (date: Date | null) => {
    if (!date) return "N/A";
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const isInPast = (date: Date | null) => {
    if (!date) return false;
    return date.getTime() < Date.now();
  };

  const getTimeUntil = (date: Date | null) => {
    if (!date) return "";
    const diff = date.getTime() - Date.now();
    if (diff < 0) return "Passou";

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours > 0) {
      return `em ${hours}h ${remainingMinutes}min`;
    }
    return `em ${minutes}min`;
  };

  // Group notifications by date
  const groupedNotifications = notifications.reduce(
    (groups, notification) => {
      const dateKey = notification.scheduledTime
        ? notification.scheduledTime.toLocaleDateString("pt-BR")
        : "Sem data";

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(notification);
      return groups;
    },
    {} as Record<string, ScheduledNotification[]>
  );

  return (
    <Container>
      {/* Header */}
      <View className="sticky top-0 z-50 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <View className="flex-row items-center justify-between px-4 py-3 h-16">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
          >
            <MaterialIcons
              name="arrow-back"
              size={24}
              color="#64748b"
            />
          </Pressable>
          <Text className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex-1 text-center">
            Debug: Notificações
          </Text>
          <Pressable
            onPress={onRefresh}
            className="w-10 h-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
          >
            <MaterialIcons name="refresh" size={24} color="#64748b" />
          </Pressable>
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2badee" />
          <Text className="text-slate-500 dark:text-slate-400 mt-4">
            Carregando notificações...
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerClassName="p-4 pb-32"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Summary */}
          <View className="bg-primary/10 dark:bg-primary/20 rounded-xl p-4 mb-6 border border-primary/30">
            <View className="flex-row items-center gap-2 mb-2">
              <MaterialIcons name="info" size={20} color="#2badee" />
              <Text className="text-primary font-bold">Resumo</Text>
            </View>
            <Text className="text-slate-700 dark:text-slate-300">
              Total de notificações agendadas:{" "}
              <Text className="font-bold">{notifications.length}</Text>
            </Text>
            <Text className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Hora atual: {new Date().toLocaleTimeString("pt-BR")}
            </Text>
            <Text className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Com data válida:{" "}
              <Text className="font-bold">
                {notifications.filter((n) => n.scheduledTime !== null).length}
              </Text>
            </Text>
            <Text className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Com data inválida:{" "}
              <Text className="font-bold text-red-500">
                {notifications.filter((n) => n.scheduledTime === null).length}
              </Text>
            </Text>
          </View>

          {notifications.length === 0 ? (
            <View className="items-center justify-center py-12">
              <MaterialIcons
                name="notifications-off"
                size={48}
                color="#64748b"
              />
              <Text className="text-slate-500 dark:text-slate-400 mt-4 text-center">
                Nenhuma notificação agendada
              </Text>
            </View>
          ) : (
            Object.entries(groupedNotifications).map(([dateKey, items]) => (
              <View key={dateKey} className="mb-6">
                <Text className="text-slate-500 dark:text-slate-400 text-sm font-semibold mb-2 px-1">
                  {dateKey}
                </Text>
                <View className="bg-surface-light dark:bg-surface-dark rounded-xl border border-slate-200 dark:border-slate-700/50 overflow-hidden">
                  {items.map((notification, index) => (
                    <View
                      key={notification.identifier}
                      className={`p-4 ${
                        index !== items.length - 1
                          ? "border-b border-slate-200 dark:border-slate-700/50"
                          : ""
                      } ${isInPast(notification.scheduledTime) ? "opacity-50" : ""}`}
                    >
                      <View className="flex-row items-start justify-between">
                        <View className="flex-1">
                          <View className="flex-row items-center gap-2 mb-1">
                            <MaterialIcons
                              name={
                                isInPast(notification.scheduledTime)
                                  ? "check-circle"
                                  : "schedule"
                              }
                              size={16}
                              color={
                                isInPast(notification.scheduledTime)
                                  ? "#22c55e"
                                  : "#2badee"
                              }
                            />
                            <Text className="text-slate-900 dark:text-white font-semibold">
                              {notification.scheduledTime
                                ? notification.scheduledTime.toLocaleTimeString(
                                    "pt-BR",
                                    {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }
                                  )
                                : "N/A"}
                            </Text>
                            <Text
                              className={`text-xs font-medium ${
                                isInPast(notification.scheduledTime)
                                  ? "text-green-500"
                                  : "text-primary"
                              }`}
                            >
                              {getTimeUntil(notification.scheduledTime)}
                            </Text>
                          </View>
                          <Text
                            className="text-slate-500 dark:text-slate-400 text-xs mt-1"
                            numberOfLines={1}
                          >
                            ID: {notification.identifier}
                          </Text>
                          {/* Always show raw trigger data for debugging */}
                          <Text
                            className={`text-xs mt-1 ${!notification.scheduledTime ? "text-red-400" : "text-slate-400"}`}
                            numberOfLines={3}
                          >
                            Trigger: {JSON.stringify(notification.rawTrigger)}
                          </Text>
                        </View>
                        <View className="items-end">
                          <View className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded mb-1">
                            <Text className="text-slate-500 dark:text-slate-400 text-xs">
                              {notification.triggerType}
                            </Text>
                          </View>
                          <View className={`px-2 py-1 rounded ${notification.channelId ? "bg-green-100 dark:bg-green-900" : "bg-red-100 dark:bg-red-900"}`}>
                            <Text className={`text-xs ${notification.channelId ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                              {notification.channelId ?? "no channel"}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            ))
          )}

          {/* Debug Info */}
          <View className="mt-4 bg-slate-100 dark:bg-slate-800 rounded-xl p-4">
            <Text className="text-slate-500 dark:text-slate-400 text-xs font-mono">
              Última atualização: {new Date().toLocaleString("pt-BR")}
            </Text>
          </View>
        </ScrollView>
      )}
    </Container>
  );
}
