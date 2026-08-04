import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { ErrorState, SkeletonBlock } from '@/components/ui/StateView';
import { getMinifigureSets, getSetMinifigures } from '@/features/catalog/services/catalog-service';
import { valuationService } from '@/features/valuations/services/valuation-service';
import { useAuthStore } from '@/stores/auth-store';
import { radius, spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import type { Product, Valuation } from '@/types/api';
import { refreshCollectionQueries, useInventoryActions } from '../hooks/useInventory';
import { inventoryService } from '../services/inventory-service';
import type { InventoryUnit } from '../types/inventory';

const conditionLabel: Record<InventoryUnit['condition'], string> = {
  NEW_SEALED: 'Nueva sellada',
  NEW_OPEN_BOX: 'Nueva abierta',
  USED_COMPLETE: 'Usada completa',
  USED_INCOMPLETE: 'Usada incompleta',
  DAMAGED: 'Dañada',
  UNKNOWN: 'Sin definir',
};

const lifecycleLabel: Record<string, string> = {
  ANNOUNCED: 'Anunciado',
  UPCOMING: 'Próximo lanzamiento',
  AVAILABLE: 'Disponible',
  RETIRING_SOON: 'Próximo a retirarse',
  RETIRED: 'Retirado',
};

type MonetaryTotal = { currency: string; amount: number };

export function InventoryProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useAppTheme();
  const query = useQuery({
    queryKey: ['inventory', 'group', id],
    queryFn: () => inventoryService.group(id),
    enabled: Boolean(id),
  });
  const actions = useInventoryActions();
  const queryClient = useQueryClient();
  const refreshedProductId = useRef<string | null>(null);

  const sourceProduct = query.data?.product;
  const currentValuation = useQuery({
    queryKey: ['valuation', sourceProduct?.id],
    queryFn: () => valuationService.current(sourceProduct?.id ?? ''),
    enabled: Boolean(sourceProduct?.id),
    staleTime: 1000 * 60 * 5,
  });
  const refreshValuation = useMutation({
    mutationFn: (productId: string) => valuationService.refresh(productId),
    onSuccess: async (_result, productId) => {
      await refreshCollectionQueries(queryClient, productId);
      await currentValuation.refetch();
    },
  });
  useEffect(() => {
    const productId = sourceProduct?.id;
    if (!productId || currentValuation.isLoading || currentValuation.data?.values.length) return;
    if (refreshedProductId.current === productId) return;

    refreshedProductId.current = productId;
    refreshValuation.mutate(productId);
    // A collection detail deliberately asks for its first real reference value.
    // The backend controls caching and provider availability.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceProduct?.id, currentValuation.isLoading, currentValuation.data?.values.length]);
  const canLoadRelations = Boolean(
    sourceProduct?.itemNumber &&
    (sourceProduct.type === 'SET' || sourceProduct.type === 'MINIFIGURE'),
  );
  const relations = useQuery({
    queryKey: ['catalog-relations', sourceProduct?.type, sourceProduct?.itemNumber],
    queryFn: () => sourceProduct?.type === 'SET'
      ? getSetMinifigures(sourceProduct.itemNumber)
      : getMinifigureSets(sourceProduct?.itemNumber ?? ''),
    enabled: canLoadRelations,
    staleTime: 1000 * 60 * 10,
  });

  if (query.isLoading) return <InventoryProductSkeleton />;
  if (query.isError || !query.data) {
    return (
      <AppScreen>
        <AppHeader title="En mi colección" />
        <ErrorState onRetry={() => void query.refetch()} />
      </AppScreen>
    );
  }

  const product = currentValuation.data?.values.length
    ? { ...query.data.product, valuations: currentValuation.data.values }
    : query.data.product;
  const { units } = query.data;
  const investments = sumByCurrency(units.flatMap((unit) => {
    if (unit.purchasePrice == null || !unit.purchaseCurrency) return [];
    return [{ amount: Number(unit.purchasePrice), currency: unit.purchaseCurrency }];
  }));
  const estimatedValues = sumByCurrency(units.flatMap((unit) => {
    const estimate = estimateUnit(unit, product.valuations ?? []);
    return estimate.amount != null && estimate.currency
      ? [{ amount: estimate.amount, currency: estimate.currency }]
      : [];
  }));
  const conditions = [...new Set(units.map((unit) => conditionLabel[unit.condition]))];
  const conditionSummary = conditions.length === 1 ? conditions[0] : `${conditions.length} condiciones`;
  const catalogStatus = product.lifecycleStatus && product.lifecycleStatus !== 'UNKNOWN'
    ? lifecycleLabel[product.lifecycleStatus]
    : undefined;

  const remove = (unit: InventoryUnit) =>
    Alert.alert(
      'Eliminar unidad',
      'Esta acción elimina solamente esta unidad y sus datos propios.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => actions.remove.mutate(unit.id, {
            onSuccess: () => {
              if (units.length === 1) router.replace('/(tabs)/inventory');
              else void query.refetch();
            },
          }),
        },
      ],
    );

  return (
    <AppScreen>
      <AppHeader title="En mi colección" />

      <View style={styles.hero}>
        <View style={[styles.imageFrame, { backgroundColor: theme.colors.primarySoft }]}>
          {product.imageUrl ? (
            <Image source={{ uri: product.imageUrl }} style={styles.heroImage} contentFit="contain" transition={160} />
          ) : (
            <Ionicons name="cube-outline" size={52} color={theme.colors.muted} />
          )}
        </View>
        <View style={styles.heroCopy}>
          <AppText variant="caption" style={{ color: theme.colors.primary }}>
            {product.type === 'SET' ? 'SET' : 'MINIFIGURA'} · {product.itemNumber}
          </AppText>
          <AppText variant="title" numberOfLines={3}>{product.name}</AppText>
          <View style={styles.tags}>
            <View style={[styles.conditionTag, { backgroundColor: theme.colors.primarySoft }]}>
              <Ionicons name="checkmark-circle" size={15} color={theme.colors.primary} />
              <AppText variant="caption" style={{ color: theme.colors.primary }}>{conditionSummary}</AppText>
            </View>
            {catalogStatus ? (
              <View style={[styles.lifecycleTag, { borderColor: theme.colors.line }]}>
                <AppText variant="caption" style={{ color: theme.colors.muted }}>{catalogStatus}</AppText>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <Card style={styles.metrics}>
        <Metric label="Unidades" value={String(units.length)} />
        <Metric label="Inversión" value={formatTotals(investments, 'Sin registro')} compact />
        <Metric label="Valor estimado" value={formatTotals(estimatedValues, 'Sin valuación')} compact />
      </Card>

      <Section title="Ficha del catálogo" subtitle="Información de la pieza, independiente de tu registro." />
      <Card>
        <View style={styles.catalogGrid}>
          <CatalogFact label="Tema" value={product.theme ?? 'No disponible'} />
          <CatalogFact label="Año" value={product.releaseYear ? String(product.releaseYear) : 'No disponible'} />
          {product.type === 'SET' ? <CatalogFact label="Piezas" value={product.piecesCount ? String(product.piecesCount) : 'No disponible'} /> : null}
          {product.type === 'SET' ? <CatalogFact label="Minifiguras" value={product.minifiguresCount ? String(product.minifiguresCount) : 'No disponible'} /> : null}
          {product.subtheme ? <CatalogFact label="Categoría" value={product.subtheme} /> : null}
          {product.retirementDate ? <CatalogFact label="Retiro" value={formatDate(product.retirementDate)} /> : null}
        </View>
      </Card>

      <ReferenceValue product={product} />
      <RelatedCatalog type={product.type} products={relations.data?.items ?? []} isLoading={relations.isLoading} />

      <Section title="Tus unidades" subtitle="Cada unidad conserva su condición, compra y valor por separado." />
      <View style={styles.units}>
        {units.map((unit, index) => (
          <UnitCard
            key={unit.id}
            unit={unit}
            index={index}
            valuations={product.valuations ?? []}
            onEdit={() => router.push(`/inventory/unit/${unit.id}`)}
            onDuplicate={() => actions.duplicate.mutate(unit.id, { onSuccess: () => void query.refetch() })}
            onRemove={() => remove(unit)}
            mutating={actions.duplicate.isPending || actions.remove.isPending}
          />
        ))}
      </View>
      <View style={styles.addUnitAction}>
        <AppButton title="Agregar otra unidad" icon="add" onPress={() => router.push(`/inventory/add?productId=${product.id}`)} />
      </View>
    </AppScreen>
  );
}

function ReferenceValue({ product }: { product: Product }) {
  const theme = useAppTheme();
  const newValue = product.valuations?.find((value) => value.condition === 'NEW');
  const usedValue = product.valuations?.find((value) => value.condition === 'USED');
  const hasValue = newValue || usedValue || product.retailPrice != null;

  return (
    <>
      <Section title="Valor de referencia" subtitle="Dato del catálogo; no es una garantía de venta." />
      {hasValue ? (
        <View style={styles.valueGrid}>
          {product.retailPrice != null ? <ValueTile icon="pricetag-outline" label="Precio original" value={formatMoney(Number(product.retailPrice), product.currency)} /> : null}
          {newValue ? <ValueTile icon="sparkles-outline" label="Nuevo" value={formatMoney(Number(newValue.estimatedValue), newValue.currency)} /> : null}
          {usedValue ? <ValueTile icon="hand-left-outline" label="Usado" value={formatMoney(Number(usedValue.estimatedValue), usedValue.currency)} /> : null}
        </View>
      ) : (
        <Card style={styles.noValue}>
          <Ionicons name="information-circle-outline" size={21} color={theme.colors.muted} />
          <View style={styles.grow}>
            <AppText variant="label">Sin valor disponible aún</AppText>
            <AppText variant="caption" style={{ color: theme.colors.muted }}>Mostraremos precio nuevo y usado cuando una fuente lo entregue.</AppText>
          </View>
        </Card>
      )}
    </>
  );
}

function RelatedCatalog({ type, products, isLoading }: { type: Product['type']; products: Product[]; isLoading: boolean }) {
  const theme = useAppTheme();
  const isSet = type === 'SET';
  const title = isSet ? 'Minifiguras incluidas' : 'Aparece en estos sets';
  const subtitle = isSet ? 'Explora las figuras de este set.' : 'Explora los sets donde aparece esta minifigura.';
  if (!isLoading && products.length === 0) return null;

  return (
    <View style={styles.relatedSection}>
      <Section title={title} subtitle={subtitle} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.relatedTrack}>
        {isLoading ? Array.from({ length: 3 }, (_, index) => <RelatedSkeleton key={index} />) : products.slice(0, 12).map((item, index) => {
          const productId = typeof item.id === 'string' ? item.id.trim() : '';
          const selectable = Boolean(productId && productId !== 'undefined' && productId !== 'null');

          return (
            <Pressable
              key={selectable ? productId : `${item.type}-${item.itemNumber}-${index}`}
              accessibilityRole="button"
              accessibilityState={{ disabled: !selectable }}
              accessibilityLabel={`Ver ${item.name}`}
              disabled={!selectable}
              onPress={() => {
                if (selectable) router.push(`/product/${productId}`);
              }}
              style={({ pressed }) => [styles.relatedCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line, opacity: !selectable ? 0.55 : pressed ? 0.78 : 1 }]}
            >
              <View style={[styles.relatedImageFrame, { backgroundColor: theme.colors.primarySoft }]}>
                {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.relatedImage} contentFit="contain" /> : <Ionicons name="cube-outline" size={32} color={theme.colors.muted} />}
              </View>
              <AppText variant="caption" style={{ color: theme.colors.primary }} numberOfLines={1}>{item.itemNumber}</AppText>
              <AppText variant="body" numberOfLines={2}>{item.name}</AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function UnitCard({ unit, index, valuations, onEdit, onDuplicate, onRemove, mutating }: { unit: InventoryUnit; index: number; valuations: Valuation[]; onEdit: () => void; onDuplicate: () => void; onRemove: () => void; mutating: boolean }) {
  const theme = useAppTheme();
  const token = useAuthStore((state) => state.session?.tokens.accessToken);
  const estimate = estimateUnit(unit, valuations);
  const facts = [
    unit.isSealed ? 'Sellada' : null,
    unit.isComplete ? 'Completa' : null,
    unit.hasBox ? `Caja: ${boxLabel(unit.boxCondition)}` : null,
    unit.hasManual ? 'Manual incluido' : null,
  ].filter(Boolean) as string[];

  return (
    <Card style={styles.unitCard}>
      <View style={styles.unitTitle}>
        <View style={styles.grow}>
          <AppText variant="label" numberOfLines={1}>{unit.customName || `Unidad ${index + 1}`}</AppText>
          <AppText variant="caption" style={{ color: theme.colors.primary }}>{conditionLabel[unit.condition]}</AppText>
        </View>
        <View style={[styles.unitIcon, { backgroundColor: theme.colors.primarySoft }]}>
          <Ionicons name="cube-outline" size={18} color={theme.colors.primary} />
        </View>
      </View>

      {unit.customImageUrls.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photos}>
          {unit.customImageUrls.map((url) => (
            <Image key={url} source={{ uri: url, headers: token ? { Authorization: `Bearer ${token}` } : undefined }} style={[styles.photo, { borderColor: theme.colors.line }]} contentFit="cover" />
          ))}
        </ScrollView>
      ) : null}

      {facts.length ? <View style={styles.factPills}>{facts.map((fact) => <View key={fact} style={[styles.factPill, { borderColor: theme.colors.line }]}><AppText variant="caption" style={{ color: theme.colors.muted }}>{fact}</AppText></View>)}</View> : null}

      <View style={[styles.moneyRow, { borderTopColor: theme.colors.line }]}>
        <MoneyDetail label="Precio pagado" value={unit.purchasePrice != null ? formatMoney(Number(unit.purchasePrice), unit.purchaseCurrency) : 'No registrado'} />
        <MoneyDetail label="Valor estimado" value={estimate.value} caption={estimate.source} align="right" />
      </View>

      {estimate.range ? <AppText variant="caption" style={{ color: theme.colors.muted }}>Rango estimado: {estimate.range}</AppText> : null}
      {unit.notes ? <AppText variant="caption" style={{ color: theme.colors.muted }} numberOfLines={2}>{unit.notes}</AppText> : null}

      <View style={[styles.actions, { borderTopColor: theme.colors.line }]}>
        <SmallAction icon="create-outline" label="Editar" onPress={onEdit} />
        <SmallAction icon="copy-outline" label="Duplicar" onPress={onDuplicate} disabled={mutating} />
        <SmallAction icon="trash-outline" label="Eliminar" onPress={onRemove} danger disabled={mutating} />
      </View>
    </Card>
  );
}

function Section({ title, subtitle }: { title: string; subtitle?: string }) {
  const theme = useAppTheme();
  return <View style={styles.section}><AppText variant="subtitle">{title}</AppText>{subtitle ? <AppText variant="caption" style={{ color: theme.colors.muted }}>{subtitle}</AppText> : null}</View>;
}

function Metric({ label, value, compact = false }: { label: string; value: string; compact?: boolean }) {
  const theme = useAppTheme();
  return <View style={styles.metric}><AppText variant="caption" style={{ color: theme.colors.muted }}>{label}</AppText><AppText variant={compact ? 'body' : 'subtitle'} numberOfLines={2}>{value}</AppText></View>;
}

function CatalogFact({ label, value }: { label: string; value: string }) {
  const theme = useAppTheme();
  return <View style={styles.catalogFact}><AppText variant="caption" style={{ color: theme.colors.muted }}>{label}</AppText><AppText variant="body" numberOfLines={2}>{value}</AppText></View>;
}

function ValueTile({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  const theme = useAppTheme();
  return <View style={[styles.valueTile, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}><Ionicons name={icon} color={theme.colors.primary} size={19} /><AppText variant="caption" style={{ color: theme.colors.muted }}>{label}</AppText><AppText variant="subtitle" numberOfLines={2}>{value}</AppText></View>;
}

function MoneyDetail({ label, value, caption, align }: { label: string; value: string; caption?: string; align?: 'right' }) {
  const theme = useAppTheme();
  return <View style={[styles.moneyDetail, align === 'right' && styles.moneyRight]}><AppText variant="caption" style={{ color: theme.colors.muted }}>{label}</AppText><AppText variant="body" numberOfLines={2}>{value}</AppText>{caption ? <AppText variant="caption" style={{ color: theme.colors.muted }} numberOfLines={1}>{caption}</AppText> : null}</View>;
}

function SmallAction({ icon, label, onPress, danger = false, disabled = false }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; danger?: boolean; disabled?: boolean }) {
  const theme = useAppTheme();
  const color = danger ? theme.colors.danger : theme.colors.primary;
  return <Pressable disabled={disabled} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.smallAction, { opacity: disabled ? 0.45 : pressed ? 0.65 : 1 }]}><Ionicons name={icon} size={19} color={color} /><AppText variant="caption" style={{ color }}>{label}</AppText></Pressable>;
}

function RelatedSkeleton() {
  const theme = useAppTheme();
  return <View style={[styles.relatedCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}><SkeletonBlock height={116} style={{ borderRadius: radius.md }} /><SkeletonBlock width="42%" height={12} /><SkeletonBlock width="86%" height={15} /><SkeletonBlock width="62%" height={15} /></View>;
}

function InventoryProductSkeleton() {
  const theme = useAppTheme();
  return (
    <AppScreen>
      <View style={styles.skeletonHeader}><SkeletonBlock width={44} height={44} style={{ borderRadius: 22 }} /><SkeletonBlock width="42%" height={23} /></View>
      <View style={styles.hero}><SkeletonBlock width={142} height={142} style={{ borderRadius: radius.lg }} /><View style={styles.heroCopy}><SkeletonBlock width="38%" height={12} /><SkeletonBlock width="94%" height={27} /><SkeletonBlock width="70%" height={27} /><SkeletonBlock width="54%" height={26} style={{ borderRadius: radius.pill }} /></View></View>
      <View style={[styles.metrics, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line, borderWidth: 1, borderRadius: radius.lg, padding: spacing.md }]}><SkeletonBlock width="22%" height={36} /><SkeletonBlock width="25%" height={36} /><SkeletonBlock width="25%" height={36} /></View>
      <SkeletonBlock width="42%" height={24} /><SkeletonBlock height={142} style={{ borderRadius: radius.lg }} /><SkeletonBlock width="46%" height={24} /><View style={styles.valueGrid}><SkeletonBlock height={118} style={{ flex: 1, borderRadius: radius.lg }} /><SkeletonBlock height={118} style={{ flex: 1, borderRadius: radius.lg }} /></View><SkeletonBlock width="38%" height={24} /><SkeletonBlock height={224} style={{ borderRadius: radius.lg }} />
    </AppScreen>
  );
}

function estimateUnit(unit: InventoryUnit, valuations: Valuation[]) {
  if (unit.manualValue != null) {
    const amount = Number(unit.manualValue);
    const currency = unit.manualValueCurrency ?? unit.purchaseCurrency ?? 'MXN';
    return { available: true, amount, currency, value: formatMoney(amount, currency), range: null, source: 'Valor manual' };
  }
  const target = unit.condition.startsWith('NEW') ? 'NEW' : 'USED';
  const valuation = valuations.find((item) => item.condition === target);
  if (!valuation) return { available: false, amount: undefined, currency: undefined, value: 'Sin valuación', range: null, source: undefined };
  const adjustment = unit.valuationAdjustment != null ? Number(unit.valuationAdjustment) : unit.condition === 'NEW_OPEN_BOX' ? 0.9 : unit.condition === 'USED_INCOMPLETE' ? 0.65 : unit.condition === 'DAMAGED' ? 0.4 : 1;
  const amount = Number(valuation.estimatedValue) * adjustment;
  const low = Number(valuation.lowValue ?? valuation.estimatedValue) * adjustment;
  const high = Number(valuation.highValue ?? valuation.estimatedValue) * adjustment;
  return { available: true, amount, currency: valuation.currency, value: formatMoney(amount, valuation.currency), range: `${formatMoney(low, valuation.currency)} - ${formatMoney(high, valuation.currency)}`, source: adjustment === 1 ? valuation.source : `Ajustado desde ${valuation.source}` };
}

function sumByCurrency(values: MonetaryTotal[]) {
  const totals = new Map<string, number>();
  values.forEach(({ currency, amount }) => totals.set(currency, (totals.get(currency) ?? 0) + amount));
  return [...totals.entries()].map(([currency, amount]) => ({ currency, amount }));
}

function formatTotals(totals: MonetaryTotal[], fallback: string) {
  if (!totals.length) return fallback;
  if (totals.length === 1) return formatMoney(totals[0].amount, totals[0].currency);
  return `${totals.length} monedas`;
}

function formatMoney(amount: number, currency?: string | null) {
  try {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: currency ?? 'MXN', maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${amount.toLocaleString('es-MX')} ${currency ?? ''}`.trim();
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-MX', { month: 'short', year: 'numeric' }).format(new Date(value));
}

function boxLabel(value: string) {
  return ({ MINT: 'Excelente', GOOD: 'Buena', FAIR: 'Regular', DAMAGED: 'Dañada', NONE: 'No', UNKNOWN: 'Sin definir' } as Record<string, string>)[value] ?? value;
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  imageFrame: { width: 142, height: 142, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: spacing.sm },
  heroImage: { width: '100%', height: '100%' },
  heroCopy: { flex: 1, gap: 5 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  conditionTag: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 5 },
  lifecycleTag: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 5 },
  metrics: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  metric: { flex: 1, gap: 3 },
  section: { gap: 3, marginTop: spacing.lg, marginBottom: spacing.sm },
  catalogGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md },
  catalogFact: { width: '50%', paddingRight: spacing.sm, gap: 3 },
  valueGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  valueTile: { flexGrow: 1, flexBasis: '30%', minWidth: 102, minHeight: 116, gap: 5, borderWidth: 1, borderRadius: radius.lg, padding: spacing.md },
  noValue: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  relatedSection: { marginTop: spacing.md },
  relatedTrack: { gap: spacing.sm, paddingRight: spacing.md },
  relatedCard: { width: 152, gap: 6, borderWidth: 1, borderRadius: radius.lg, padding: spacing.sm, overflow: 'hidden' },
  relatedImageFrame: { height: 116, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 6 },
  relatedImage: { width: '100%', height: '100%' },
  units: { gap: spacing.sm },
  addUnitAction: { marginTop: spacing.xl, marginBottom: spacing.xl },
  unitCard: { gap: spacing.md },
  unitTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  unitIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  grow: { flex: 1 },
  photos: { gap: spacing.sm },
  photo: { width: 110, height: 86, borderRadius: radius.md, borderWidth: 1 },
  factPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  factPill: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 5 },
  moneyRow: { flexDirection: 'row', gap: spacing.md, paddingTop: spacing.md, borderTopWidth: StyleSheet.hairlineWidth },
  moneyDetail: { flex: 1, gap: 3 },
  moneyRight: { alignItems: 'flex-end' },
  actions: { flexDirection: 'row', paddingTop: spacing.md, borderTopWidth: StyleSheet.hairlineWidth },
  smallAction: { flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center', gap: 4 },
  skeletonHeader: { height: 62, flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
});
