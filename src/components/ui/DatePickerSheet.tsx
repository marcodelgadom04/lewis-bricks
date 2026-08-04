import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import { Platform, View } from "react-native";

import { AppButton } from "./AppButton";
import { BottomSheet } from "./BottomSheet";

type DatePickerSheetProps = {
  visible: boolean;
  value?: string;
  onClose: () => void;
  onChange: (value: string) => void;
};

const fromIsoDate = (value?: string) => {
  if (!value) return new Date();
  const parsed = new Date(`${value}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

const toIsoDate = (value: Date) => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export function DatePickerSheet({
  visible,
  value,
  onClose,
  onChange,
}: DatePickerSheetProps) {
  const [selectedDate, setSelectedDate] = useState(() => fromIsoDate(value));

  useEffect(() => {
    if (visible) setSelectedDate(fromIsoDate(value));
  }, [value, visible]);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Fecha de compra"
      subtitle="Elige el día en que adquiriste esta pieza."
      snapPoints={["46%"]}
    >
      <View>
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "calendar"}
          maximumDate={new Date()}
          onChange={(_event, nextDate) => {
            if (nextDate) setSelectedDate(nextDate);
          }}
        />
      </View>
      <AppButton
        title="Usar esta fecha"
        icon="checkmark"
        onPress={() => {
          onChange(toIsoDate(selectedDate));
          onClose();
        }}
      />
    </BottomSheet>
  );
}
