import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet } from "react-native";

type TPrimaryActionButtonProps = {
  onPress(): void;
  onLongPress?(): void;
};

export function PrimaryActionButton({
  onPress,
  onLongPress,
}: TPrimaryActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      className="size-24 bg-primary rounded-full flex items-center justify-center active:scale-90 transition-all"
      style={[
        styles.neonGlow,
        {
          shadowColor: "#00D1FF",
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.4,
          shadowRadius: 15,
          elevation: 8,
        },
      ]}
    >
      <MaterialIcons name="add" size={48} color="#030816" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  neonGlow: {
    // Neon glow effect handled by shadow styles
  },
});
