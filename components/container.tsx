import { cn } from "@/utils/cn";
import { ReactNode } from "react";
import { View } from "react-native";

type ContainerProps = {
  children: ReactNode;
  className?: string;
};

export function Container({ children, className }: ContainerProps) {
  return (
    <View
      className={cn(
        "flex-1 bg-background-light pt-safe dark:bg-deep-blue",
        className
      )}
    >
      {children}
    </View>
  );
}
