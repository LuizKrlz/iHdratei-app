import { zodResolver } from "@hookform/resolvers/zod";
import { forwardRef, useImperativeHandle, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useI18n } from "@/contexts/i18n-context";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { z } from "zod";

export type TAddWaterModalRef = {
  open(): void;
};

type TAddWaterModalProps = {
  onSubmit(value: string): Promise<void>;
  unit: "ml" | "oz";
};

// Schema will be created inside component to access translations

type TFormData = z.infer<typeof schema>;

export const AddWaterModal = forwardRef<TAddWaterModalRef, TAddWaterModalProps>(
  ({ onSubmit, unit }, ref) => {
    const { t } = useI18n();
    const [show, setShow] = useState(false);

    useImperativeHandle(ref, () => ({
      open() {
        setShow(true);
      },
    }));

    const schema = z.object({
      amount: z.string().refine(
        (val) => {
          const num = Number(val);
          return !isNaN(num) && num >= 1;
        },
        {
          message: t("home.amountMustBeAtLeast"),
        }
      ),
    });

    const { control, handleSubmit, reset } = useForm<TFormData>({
      defaultValues: {
        amount: "",
      },
      resolver: zodResolver(schema),
    });

    const _onSubmit = handleSubmit(async (data: TFormData) => {
      onSubmit(data.amount).finally(() => {
        setShow(false);
        reset();
      });
    });

    return (
      <Modal
        visible={show}
        transparent
        animationType="slide"
        onRequestClose={() => setShow(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <View className="flex-1 bg-black/50 justify-end">
            <View className="bg-surface-light dark:bg-surface-dark rounded-t-3xl p-6">
              <Text className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                {t("home.addWaterIntake")}
              </Text>
              <Controller
                name="amount"
                control={control}
                render={({ field, fieldState }) => (
                  <View>
                    <TextInput
                      className="w-full bg-slate-50 dark:bg-[#111c22] text-slate-900 dark:text-white text-2xl font-bold p-4 rounded-lg border border-slate-200 dark:border-[#325567] mb-2"
                      placeholder="0"
                      placeholderTextColor="#cbd5e1"
                      autoFocus
                      value={field.value}
                      onChangeText={field.onChange}
                      keyboardType="numeric"
                    />
                    {fieldState.error && (
                      <Text className="text-sm text-red-400">
                        {fieldState.error.message}
                      </Text>
                    )}
                  </View>
                )}
              />
              <Text className="text-xs text-slate-400 dark:text-slate-500 mb-6">
                {t("home.amountIn")} {unit}
              </Text>
              <View className="flex-row gap-3">
                <Pressable
                  onPress={() => setShow(false)}
                  className="flex-1 bg-slate-200 dark:bg-slate-700 py-3 rounded-xl items-center"
                >
                  <Text className="text-slate-900 dark:text-white font-medium">
                    {t("home.cancel")}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={_onSubmit}
                  className="flex-1 bg-primary py-3 rounded-xl items-center"
                >
                  <Text className="text-white font-medium">{t("home.add")}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }
);

AddWaterModal.displayName = "AddWaterModal";
