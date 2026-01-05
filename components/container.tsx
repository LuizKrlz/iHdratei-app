import React from "react";
import {
  SafeAreaView,
  SafeAreaViewProps,
} from "react-native-safe-area-context";

export function Container({ children }: SafeAreaViewProps) {
  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      {children}
    </SafeAreaView>
  );
}
