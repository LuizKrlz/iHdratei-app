import { Pressable, Text, useColorScheme, useWindowDimensions, View } from "react-native";

type TQuickActionChipProps = {
    amount: number;
    label: string;
    onPress: () => void;
};

export function QuickActionChip({
    amount,
    label,
    onPress,
}: TQuickActionChipProps) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === "dark";
    const { height } = useWindowDimensions();

    return (
        <Pressable
            onPress={onPress}
            className="flex flex-col items-center gap-3 group active:scale-95"
        >
            <View
                className={` border-slate-200 dark:border-white/10 rounded-full flex items-center justify-center border`}
                style={[
                    {
                        backgroundColor: isDark
                            ? "rgba(12, 21, 46, 0.8)"
                            : "rgba(255, 255, 255, 0.9)",
                        height: height > 700 ? 56 : 46,
                        width: height > 700 ? 56 : 46,
                    },
                ]}
            >
                <Text
                    className={`font-bold group-active:text-primary ${isDark ? "text-white/60" : "text-slate-600"
                        }`}
                >
                    {amount}
                </Text>
            </View>
            <Text
                className={`text-xs uppercase tracking-wide ${isDark ? "text-white/50" : "text-slate-400"
                    }`}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
            >
                {label}
            </Text>
        </Pressable>
    );
}
