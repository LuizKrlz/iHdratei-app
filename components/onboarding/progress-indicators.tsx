import { colors } from "@/theme/constants";
import { Platform, StyleSheet, View } from "react-native";

interface ProgressIndicatorsProps {
  currentStep: number; // 1, 2, or 3
  totalSteps?: number; // default 3
  gap?: number; // gap between dots (default varies by screen)
  paddingY?: number; // vertical padding (default varies by screen)
}

export function ProgressIndicators({
  currentStep,
  totalSteps = 3,
  gap,
  paddingY,
}: ProgressIndicatorsProps) {
  // Default gap and padding based on screen position
  const gapClass =
    gap !== undefined
      ? `gap-${gap}`
      : currentStep === 1
        ? "gap-3"
        : currentStep === 2
          ? "gap-2"
          : "gap-2.5";
  const paddingYClass =
    paddingY !== undefined
      ? `py-${paddingY}`
      : currentStep === 1
        ? "py-10"
        : currentStep === 2
          ? "py-4"
          : "py-6";

  return (
    <View
      className={`flex w-full flex-row items-center justify-center ${gapClass} ${paddingYClass}`}
    >
      {Array.from({ length: totalSteps }, (_, index) => {
        const step = index + 1;
        const isActive = step === currentStep;

        if (isActive) {
          return (
            <View
              key={step}
              className="h-1.5 w-10 rounded-full"
              style={styles.activeDot}
            />
          );
        }

        return (
          <View
            key={step}
            className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-white/20"
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  activeDot: {
    backgroundColor: colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
});
