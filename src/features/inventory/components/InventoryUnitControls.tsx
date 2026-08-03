import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppText } from "@/components/ui/AppText";
import { useAuthStore } from "@/stores/auth-store";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type {
  IndividualUnitValues,
  InventoryFormValues,
} from "../schemas/inventory-schema";
import type { InventoryUnitInput } from "../services/inventory-service";
import { mediaService } from "../services/media-service";
import type { InventoryCondition } from "../types/inventory";

const conditions: [InventoryCondition, string][] = [
  ["NEW_SEALED", "Nueva sellada"],
  ["NEW_OPEN_BOX", "Nueva abierta"],
  ["USED_COMPLETE", "Usada completa"],
  ["USED_INCOMPLETE", "Usada incompleta"],
  ["DAMAGED", "Danada"],
  ["UNKNOWN", "Sin definir"],
];

type BoxConditionValue = InventoryFormValues["boxCondition"];
const boxConditions: [BoxConditionValue, string][] = [
  ["MINT", "Excelente"],
  ["GOOD", "Buena"],
  ["FAIR", "Regular"],
  ["DAMAGED", "Danada"],
  ["UNKNOWN", "Sin definir"],
];

export function ConditionPicker({
  value,
  onChange,
}: {
  value: InventoryCondition;
  onChange: (value: InventoryCondition) => void;
}) {
  const theme = useAppTheme();
  return (
    <View style={styles.field}>
      <AppText variant="label">Condicion</AppText>
      <View style={styles.chips}>
        {conditions.map(([condition, label]) => (
          <Pressable
            key={condition}
            onPress={() => onChange(condition)}
            style={[
              styles.chip,
              {
                backgroundColor:
                  value === condition
                    ? theme.colors.primary
                    : theme.colors.surface,
                borderColor: theme.colors.line,
              },
            ]}
          >
            <AppText
              variant="caption"
              style={{
                color:
                  value === condition
                    ? theme.colors.onPrimary
                    : theme.colors.text,
              }}
            >
              {label}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function BoxConditionPicker({
  value,
  onChange,
}: {
  value: BoxConditionValue;
  onChange: (value: BoxConditionValue) => void;
}) {
  const theme = useAppTheme();
  return (
    <View style={styles.field}>
      <AppText variant="label">Estado de la caja</AppText>
      <View style={styles.chips}>
        {boxConditions.map(([condition, label]) => (
          <Pressable
            key={condition}
            onPress={() => onChange(condition)}
            style={[
              styles.chip,
              {
                backgroundColor:
                  value === condition
                    ? theme.colors.primary
                    : theme.colors.surface,
                borderColor: theme.colors.line,
              },
            ]}
          >
            <AppText
              variant="caption"
              style={{
                color:
                  value === condition
                    ? theme.colors.onPrimary
                    : theme.colors.text,
              }}
            >
              {label}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function PhotoPicker({
  urls,
  onChange,
}: {
  urls: string[];
  onChange: (urls: string[]) => void;
}) {
  const theme = useAppTheme();
  const token = useAuthStore((state) => state.session?.tokens.accessToken);
  const [uploading, setUploading] = useState(false);

  const pick = async () => {
    if (uploading || urls.length >= 8) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permiso necesario",
        "Permite el acceso a tus fotos para adjuntar imagenes propias.",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.85,
      allowsMultipleSelection: true,
      selectionLimit: 8 - urls.length,
    });
    if (result.canceled) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const asset of result.assets)
        uploaded.push((await mediaService.uploadImage(asset)).url);
      onChange([...urls, ...uploaded]);
    } catch (error) {
      Alert.alert(
        "No pudimos subir la imagen",
        error instanceof Error ? error.message : "Intenta de nuevo",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.photos}>
      <View style={styles.photoHeader}>
        <View>
          <AppText variant="label">Fotografias propias</AppText>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            {urls.length}/8 imagenes
          </AppText>
        </View>
        <AppButton
          title={uploading ? "Subiendo" : "Agregar"}
          variant="secondary"
          icon="images-outline"
          onPress={() => void pick()}
          loading={uploading}
          disabled={urls.length >= 8}
        />
      </View>
      {urls.length ? (
        <View style={styles.photoGrid}>
          {urls.map((url) => (
            <View
              key={url}
              style={[styles.photo, { borderColor: theme.colors.line }]}
            >
              <Image
                source={{
                  uri: url,
                  headers: token
                    ? { Authorization: `Bearer ${token}` }
                    : undefined,
                }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
              <Pressable
                accessibilityLabel="Quitar imagen"
                onPress={() => onChange(urls.filter((item) => item !== url))}
                style={[
                  styles.removePhoto,
                  { backgroundColor: theme.colors.surface },
                ]}
              >
                <Ionicons name="close" size={16} color={theme.colors.danger} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function toInventoryUnitInput(
  values: IndividualUnitValues | InventoryFormValues,
): InventoryUnitInput {
  return {
    condition: values.condition,
    isSealed: values.isSealed,
    hasBox: values.hasBox,
    boxCondition: values.hasBox ? values.boxCondition : "NONE",
    hasManual: values.hasManual,
    isComplete: values.isComplete,
    purchasePrice: values.purchasePrice
      ? Number(values.purchasePrice)
      : undefined,
    purchaseCurrency: values.purchasePrice
      ? values.purchaseCurrency.toUpperCase()
      : undefined,
    purchaseDate: values.purchaseDate || undefined,
    purchaseStore: values.purchaseStore || undefined,
    purchaseUrl: values.purchaseUrl || undefined,
    storageLocation: values.storageLocation || undefined,
    customName: values.customName || undefined,
    notes: values.notes || undefined,
    missingPiecesNotes: values.missingPiecesNotes || undefined,
    valuationAdjustment: values.valuationAdjustment
      ? Number(values.valuationAdjustment)
      : undefined,
    manualValue: values.manualValue ? Number(values.manualValue) : undefined,
    manualValueCurrency: values.manualValue
      ? values.manualValueCurrency.toUpperCase()
      : undefined,
    customImageUrls: values.customImageUrls,
  };
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: 9,
    paddingHorizontal: 13,
  },
  photos: { gap: spacing.sm },
  photoHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  photo: {
    width: 82,
    height: 82,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: "hidden",
  },
  removePhoto: {
    position: "absolute",
    right: 4,
    top: 4,
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
});
