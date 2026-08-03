import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { AppScreen } from "@/components/ui/AppScreen";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { ErrorState, LoadingState } from "@/components/ui/StateView";
import { useAuthStore } from "@/stores/auth-store";
import { radius, spacing } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";
import type { Valuation } from "@/types/api";
import { useInventoryActions } from "../hooks/useInventory";
import { inventoryService } from "../services/inventory-service";
import type { InventoryUnit } from "../types/inventory";

const conditionLabel: Record<string, string> = {
  NEW_SEALED: "Nueva sellada",
  NEW_OPEN_BOX: "Nueva abierta",
  USED_COMPLETE: "Usada completa",
  USED_INCOMPLETE: "Usada incompleta",
  DAMAGED: "Danada",
  UNKNOWN: "Sin definir",
};

const lifecycleLabel: Record<string, string> = {
  ANNOUNCED: "Anunciado",
  UPCOMING: "Proximo lanzamiento",
  AVAILABLE: "Disponible",
  RETIRING_SOON: "Proximo a retirarse",
  RETIRED: "Retirado",
  UNKNOWN: "Estado desconocido",
};

export function InventoryProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useAppTheme();
  const query = useQuery({
    queryKey: ["inventory", "group", id],
    queryFn: () => inventoryService.group(id),
    enabled: Boolean(id),
  });
  const actions = useInventoryActions();

  if (query.isLoading)
    return (
      <AppScreen>
        <LoadingState />
      </AppScreen>
    );
  if (query.isError || !query.data) {
    return (
      <AppScreen>
        <ErrorState onRetry={() => void query.refetch()} />
      </AppScreen>
    );
  }

  const { product, units } = query.data;
  const investments = units.reduce<Record<string, number>>((totals, unit) => {
    if (!unit.purchasePrice || !unit.purchaseCurrency) return totals;
    totals[unit.purchaseCurrency] =
      (totals[unit.purchaseCurrency] ?? 0) + Number(unit.purchasePrice);
    return totals;
  }, {});

  const remove = (unit: InventoryUnit) =>
    Alert.alert(
      "Eliminar unidad",
      "Esta accion elimina solamente esta unidad fisica y sus datos propios.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () =>
            actions.remove.mutate(unit.id, {
              onSuccess: () => {
                if (units.length === 1) router.replace("/(tabs)/inventory");
                else void query.refetch();
              },
            }),
        },
      ],
    );

  return (
    <AppScreen>
      <AppHeader title="Producto en inventario" />
      <View style={styles.hero}>
        <View
          style={[
            styles.imageBox,
            { backgroundColor: theme.colors.primarySoft },
          ]}
        >
          {product.imageUrl ? (
            <Image
              source={{ uri: product.imageUrl }}
              style={styles.image}
              contentFit="contain"
            />
          ) : (
            <Ionicons
              name="cube-outline"
              size={46}
              color={theme.colors.muted}
            />
          )}
        </View>
        <View style={styles.heroCopy}>
          <AppText variant="caption" style={{ color: theme.colors.primary }}>
            {product.itemNumber}
          </AppText>
          <AppText variant="title">{product.name}</AppText>
          <AppText style={{ color: theme.colors.muted }}>
            {units.length} {units.length === 1 ? "unidad" : "unidades"} ·{" "}
            {lifecycleLabel[product.lifecycleStatus] ?? product.lifecycleStatus}
          </AppText>
        </View>
      </View>

      <Card style={styles.metrics}>
        <Metric label="Unidades" value={String(units.length)} />
        <Metric
          label="Inversion registrada"
          value={formatCurrencyTotals(investments)}
        />
        <Metric
          label="Condiciones"
          value={String(new Set(units.map((unit) => unit.condition)).size)}
        />
      </Card>

      <View style={styles.list}>
        <AppText variant="subtitle">Unidades individuales</AppText>
        {units.map((unit, index) => (
          <UnitCard
            key={unit.id}
            unit={unit}
            index={index}
            valuations={product.valuations ?? []}
            onEdit={() => router.push(`/inventory/unit/${unit.id}`)}
            onDuplicate={() =>
              actions.duplicate.mutate(unit.id, {
                onSuccess: () => void query.refetch(),
              })
            }
            onRemove={() => remove(unit)}
          />
        ))}
      </View>
      <AppButton
        title="Agregar otra unidad"
        icon="add"
        onPress={() => router.push(`/inventory/add?productId=${product.id}`)}
      />
    </AppScreen>
  );
}

function UnitCard({
  unit,
  index,
  valuations,
  onEdit,
  onDuplicate,
  onRemove,
}: {
  unit: InventoryUnit;
  index: number;
  valuations: Valuation[];
  onEdit: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  const theme = useAppTheme();
  const token = useAuthStore((state) => state.session?.tokens.accessToken);
  const estimate = estimateUnit(unit, valuations);

  return (
    <Card style={styles.unit}>
      <View style={styles.unitTitle}>
        <View style={styles.grow}>
          <AppText variant="label" numberOfLines={1}>
            {unit.customName || `Unidad ${index + 1}`}
          </AppText>
          <AppText variant="caption" style={{ color: theme.colors.primary }}>
            {conditionLabel[unit.condition]}
          </AppText>
        </View>
        <AppText variant="caption" style={{ color: theme.colors.muted }}>
          {unit.storageLocation ?? "Sin ubicacion"}
        </AppText>
      </View>

      {unit.customImageUrls.length ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.photos}
        >
          {unit.customImageUrls.map((url) => (
            <Image
              key={url}
              source={{
                uri: url,
                headers: token
                  ? { Authorization: `Bearer ${token}` }
                  : undefined,
              }}
              style={[styles.photo, { borderColor: theme.colors.line }]}
              contentFit="cover"
              accessibilityLabel={`Fotografia propia de la unidad ${index + 1}`}
            />
          ))}
        </ScrollView>
      ) : null}

      <View style={styles.unitFacts}>
        <Fact
          icon="archive-outline"
          text={`Caja: ${unit.hasBox ? boxLabel(unit.boxCondition) : "No"}`}
        />
        <Fact
          icon="book-outline"
          text={`Manual: ${unit.hasManual ? "Si" : "No"}`}
        />
        <Fact
          icon="checkmark-circle-outline"
          text={`Completa: ${unit.isComplete ? "Si" : "No"}`}
        />
        <Fact
          icon="lock-closed-outline"
          text={`Sellada: ${unit.isSealed ? "Si" : "No"}`}
        />
      </View>

      <View style={[styles.money, { borderColor: theme.colors.line }]}>
        <View style={styles.grow}>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            Precio pagado
          </AppText>
          <AppText variant="label">
            {unit.purchasePrice && unit.purchaseCurrency
              ? `${unit.purchaseCurrency} ${Number(unit.purchasePrice).toLocaleString("es-MX")}`
              : "No registrado"}
          </AppText>
        </View>
        <View style={styles.valueRight}>
          <AppText variant="caption" style={{ color: theme.colors.muted }}>
            Valor estimado
          </AppText>
          <AppText variant="label">{estimate.value}</AppText>
          <AppText
            variant="caption"
            style={{
              color: estimate.available
                ? theme.colors.primary
                : theme.colors.muted,
            }}
          >
            {estimate.source}
          </AppText>
        </View>
      </View>

      {estimate.range ? (
        <AppText variant="caption" style={{ color: theme.colors.muted }}>
          Rango estimado: {estimate.range}. No garantiza un precio de venta.
        </AppText>
      ) : null}
      {unit.purchaseDate || unit.purchaseStore ? (
        <AppText variant="caption" style={{ color: theme.colors.muted }}>
          Compra:{" "}
          {unit.purchaseDate
            ? new Date(unit.purchaseDate).toLocaleDateString("es-MX")
            : "Fecha no registrada"}
          {unit.purchaseStore ? ` · ${unit.purchaseStore}` : ""}
        </AppText>
      ) : null}
      {unit.missingPiecesNotes ? (
        <Note label="Piezas faltantes o dano" text={unit.missingPiecesNotes} />
      ) : null}
      {unit.notes ? <Note label="Notas" text={unit.notes} /> : null}

      <View style={[styles.actions, { borderTopColor: theme.colors.line }]}>
        <SmallAction icon="create-outline" label="Editar" onPress={onEdit} />
        <SmallAction
          icon="copy-outline"
          label="Duplicar"
          onPress={onDuplicate}
        />
        <SmallAction
          icon="trash-outline"
          label="Eliminar"
          danger
          onPress={onRemove}
        />
      </View>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  const theme = useAppTheme();
  return (
    <View style={styles.metric}>
      <AppText variant="caption" style={{ color: theme.colors.muted }}>
        {label}
      </AppText>
      <AppText variant="label" numberOfLines={3}>
        {value}
      </AppText>
    </View>
  );
}

function Fact({
  icon,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
}) {
  const theme = useAppTheme();
  return (
    <View style={styles.fact}>
      <Ionicons name={icon} size={15} color={theme.colors.muted} />
      <AppText variant="caption">{text}</AppText>
    </View>
  );
}

function Note({ label, text }: { label: string; text: string }) {
  const theme = useAppTheme();
  return (
    <View style={[styles.note, { backgroundColor: theme.colors.primarySoft }]}>
      <AppText variant="caption" style={{ color: theme.colors.muted }}>
        {label}
      </AppText>
      <AppText variant="caption">{text}</AppText>
    </View>
  );
}

function SmallAction({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.small}
    >
      <Ionicons
        name={icon}
        size={17}
        color={danger ? theme.colors.danger : theme.colors.primary}
      />
      <AppText
        variant="caption"
        style={{ color: danger ? theme.colors.danger : theme.colors.text }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

function estimateUnit(unit: InventoryUnit, valuations: Valuation[]) {
  if (unit.manualValue && unit.manualValueCurrency) {
    const value = Number(unit.manualValue);
    return {
      available: true,
      value: `${unit.manualValueCurrency} ${value.toLocaleString("es-MX")}`,
      range: null,
      source: "Valor manual",
    };
  }

  const target = unit.condition.startsWith("NEW") ? "NEW" : "USED";
  const valuation = valuations.find((item) => item.condition === target);
  if (!valuation)
    return {
      available: false,
      value: "No disponible",
      range: null,
      source: "Sin valuacion",
    };

  const adjustment = unit.valuationAdjustment
    ? Number(unit.valuationAdjustment)
    : unit.condition === "NEW_OPEN_BOX"
      ? 0.9
      : unit.condition === "USED_INCOMPLETE"
        ? 0.65
        : unit.condition === "DAMAGED"
          ? 0.4
          : 1;
  const estimated = Number(valuation.estimatedValue) * adjustment;
  const low =
    Number(valuation.lowValue ?? valuation.estimatedValue) * adjustment;
  const high =
    Number(valuation.highValue ?? valuation.estimatedValue) * adjustment;
  return {
    available: true,
    value: `${valuation.currency} ${estimated.toLocaleString("es-MX", { maximumFractionDigits: 2 })}`,
    range: `${valuation.currency} ${low.toLocaleString("es-MX", { maximumFractionDigits: 2 })} - ${high.toLocaleString("es-MX", { maximumFractionDigits: 2 })}`,
    source:
      adjustment === 1
        ? `Proveedor: ${valuation.source}`
        : `Calculado desde ${valuation.source} · ajuste ${adjustment}`,
  };
}

function formatCurrencyTotals(values: Record<string, number>) {
  const entries = Object.entries(values);
  if (!entries.length) return "Sin compras registradas";
  return entries
    .map(
      ([currency, amount]) => `${currency} ${amount.toLocaleString("es-MX")}`,
    )
    .join("\n");
}

function boxLabel(value: string) {
  return (
    (
      {
        MINT: "Excelente",
        GOOD: "Buena",
        FAIR: "Regular",
        DAMAGED: "Danada",
        NONE: "No",
        UNKNOWN: "Sin definir",
      } as Record<string, string>
    )[value] ?? value
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
    marginBottom: spacing.md,
  },
  imageBox: {
    width: 110,
    height: 110,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  image: { width: "100%", height: "100%" },
  heroCopy: { flex: 1, gap: 4 },
  metrics: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  metric: { flex: 1, gap: 2 },
  list: { gap: spacing.sm, marginBottom: spacing.lg },
  unit: { gap: spacing.sm },
  unitTitle: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  grow: { flex: 1 },
  photos: { gap: spacing.sm },
  photo: { width: 112, height: 86, borderRadius: radius.md, borderWidth: 1 },
  unitFacts: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  fact: { flexDirection: "row", alignItems: "center", gap: 4 },
  money: {
    flexDirection: "row",
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.sm,
  },
  valueRight: { flex: 1, alignItems: "flex-end" },
  note: { borderRadius: radius.md, padding: spacing.sm, gap: 2 },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.sm,
  },
  small: {
    minHeight: 44,
    minWidth: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
});
