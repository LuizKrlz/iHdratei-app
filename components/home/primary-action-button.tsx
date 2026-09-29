import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, useWindowDimensions } from "react-native";

type TPrimaryActionButtonProps = {
  onPress(): void;
  onLongPress?(): void;
};

export function PrimaryActionButton({
  onPress,
  onLongPress,
}: TPrimaryActionButtonProps) {
  const { height } = useWindowDimensions();

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      className={"bg-primary rounded-full flex size-16 items-center justify-center active:scale-90 transition-all"}
      style={[styles.neonGlow, {
        height: height > 700 ? 64 : 56,
        width: height > 700 ? 64 : 56,
      }]}
    >
      <MaterialIcons name="add" size={height > 700 ? 56 : 45} color="#030816" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  neonGlow: {
    shadowColor: "#00D1FF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
});
