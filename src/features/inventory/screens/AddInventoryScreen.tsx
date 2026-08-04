import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { DatePickerSheet } from '@/components/ui/DatePickerSheet';
import { FormField } from '@/components/ui/FormField';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { useCatalogSearch } from '@/features/catalog/hooks/useCatalogSearch';
import { getProduct } from '@/features/catalog/services/catalog-service';
import { spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import type { Product } from '@/types/api';
import { useAuthStore } from '@/stores/auth-store';
import {
  individualUnitSchema,
  inventorySchema,
  type IndividualUnitValues,
  type InventoryFormValues,
} from '../schemas/inventory-schema';
import { BoxConditionPicker, ConditionPicker, PhotoPicker, toInventoryUnitInput } from '../components/InventoryUnitControls';
import { refreshCollectionQueries } from '../hooks/useInventory';
import { inventoryService } from '../services/inventory-service';

const defaults: InventoryFormValues = {
  quantity: 1,
  condition: 'NEW_SEALED',
  purchasePrice: '',
  purchaseCurrency: 'MXN',
  purchaseDate: '',
  purchaseStore: '',
  purchaseUrl: '',
  storageLocation: '',
  customName: '',
  notes: '',
  missingPiecesNotes: '',
  boxCondition: 'MINT',
  valuationAdjustment: '',
  manualValue: '',
  manualValueCurrency: 'MXN',
  customImageUrls: [],
  isSealed: true,
  hasBox: true,
  hasManual: true,
  isComplete: true,
  sameData: true,
};

const individualDefaults = (currency = 'MXN'): IndividualUnitValues => ({
  condition: 'NEW_SEALED',
  isSealed: true,
  hasBox: true,
  hasManual: true,
  isComplete: true,
  purchasePrice: '',
  purchaseCurrency: currency,
  purchaseDate: '',
  purchaseStore: '',
  purchaseUrl: '',
  storageLocation: '',
  customName: '',
  notes: '',
  missingPiecesNotes: '',
  boxCondition: 'MINT',
  valuationAdjustment: '',
  manualValue: '',
  manualValueCurrency: currency,
  customImageUrls: [],
});

export function AddInventoryScreen() {
  const theme = useAppTheme();
  const preferredCurrency = useAuthStore((state) => state.session?.user.preferredCurrency?.toUpperCase() || 'MXN');
  const params = useLocalSearchParams<{ productId?: string }>();
  const [query, setQuery] = useState('');
  const [draftQuery, setDraftQuery] = useState('');
  const [selectedOverride, setSelected] = useState<Product | null | undefined>(undefined);
  const [individualUnits, setIndividualUnits] = useState<IndividualUnitValues[]>([individualDefaults()]);
  const productQuery = useQuery({
    queryKey: ['product', params.productId],
    queryFn: () => getProduct(params.productId!),
    enabled: Boolean(params.productId),
  });
  const selected = selectedOverride === undefined ? productQuery.data ?? null : selectedOverride;
  const search = useCatalogSearch(query);
  const client = useQueryClient();
  const form = useForm<InventoryFormValues>({ resolver: zodResolver(inventorySchema), defaultValues: defaults });
  const sameData = useWatch({ control: form.control, name: 'sameData' });
  const quantity = useWatch({ control: form.control, name: 'quantity' });
  useEffect(() => {
    form.setValue('purchaseCurrency', preferredCurrency);
    form.setValue('manualValueCurrency', preferredCurrency);
    setIndividualUnits((current) => current.map((unit) => ({
      ...unit,
      purchaseCurrency: preferredCurrency,
      manualValueCurrency: preferredCurrency,
    })));
  }, [form, preferredCurrency]);
  const mutation = useMutation({
    mutationFn: inventoryService.add,
    onSuccess: async (_units, variables) => {
      await refreshCollectionQueries(client, variables.productId);
      // La valuación depende de un proveedor externo: no detenemos el alta del
      // inventario, pero actualizamos la colección en cuanto llegue el valor.
      void inventoryService.refreshValuation(variables.productId)
        .then(() => refreshCollectionQueries(client, variables.productId))
        .catch(() => undefined);
      router.replace('/(tabs)/inventory');
    },
    onError: (error: Error) => Alert.alert('No pudimos guardar', error.message),
  });

  const resizeUnits = (nextQuantity: number) => {
    setIndividualUnits((current) => Array.from(
      { length: Math.max(1, Math.min(nextQuantity, 100)) },
      (_, index) => current[index] ?? individualDefaults(preferredCurrency),
    ));
  };
  const updateUnit = (index: number, patch: Partial<IndividualUnitValues>) => {
    setIndividualUnits((current) => current.map((unit, position) => position === index ? { ...unit, ...patch } : unit));
  };

  const submit = form.handleSubmit((values) => {
    if (!selected) {
      Alert.alert('Selecciona un producto', 'El inventario debe partir de un producto del catálogo.');
      return;
    }
    const baseUnit = toInventoryUnitInput(values);
    if (values.sameData) {
      mutation.mutate({ productId: selected.id, quantity: values.quantity, sameData: true, unit: baseUnit });
      return;
    }
    const parsed = individualUnitSchema.array().length(values.quantity).safeParse(individualUnits.slice(0, values.quantity));
    if (!parsed.success) {
      Alert.alert('Revisa las unidades', parsed.error.issues[0]?.message ?? 'Completa los datos de cada unidad.');
      return;
    }
    mutation.mutate({
      productId: selected.id,
      quantity: values.quantity,
      sameData: false,
      unit: baseUnit,
      units: parsed.data.map(toInventoryUnitInput),
    });
  });

  return <AppScreen>
    <AppHeader title="Agregar al inventario" />
    {!selected ? <View style={styles.searchResults}>
      <FormField
        label="Busca el producto"
        value={draftQuery}
        onChangeText={setDraftQuery}
        onSubmitEditing={() => setQuery(draftQuery.trim())}
        returnKeyType="search"
        placeholder="Número o nombre"
      />
      {draftQuery.trim() !== query.trim() ? (
        <AppText variant="caption" style={{ color: theme.colors.muted }}>
          Presiona Buscar en el teclado para consultar el catálogo.
        </AppText>
      ) : null}
      {draftQuery.trim() === query.trim()
        ? search.data?.items.map((product) => <Pressable key={product.id} onPress={() => setSelected(product)}><ProductCard product={product} compact /></Pressable>)
        : null}
    </View> : <View style={styles.form}>
      <View style={styles.selected}>
        <ProductCard product={selected} compact />
        <Pressable onPress={() => setSelected(null)} hitSlop={8}><AppText variant="label" style={{ color: theme.colors.primary }}>Cambiar producto</AppText></Pressable>
      </View>
      <Controller control={form.control} name="quantity" render={({ field, fieldState }) => <FormField label="Cantidad de unidades" value={String(field.value)} onChangeText={(value) => { const next = Number(value.replace(/\D/g, '')) || 1; field.onChange(next); resizeUnits(next); }} keyboardType="number-pad" error={fieldState.error?.message} />} />
      {quantity > 1 ? <BooleanField control={form.control} name="sameData" label="Todas las unidades tienen los mismos datos" /> : null}

      {sameData || quantity === 1 ? <SharedUnitFields form={form} /> : <View style={styles.units}>
        <AppText variant="subtitle">Datos por unidad</AppText>
        <AppText style={{ color: theme.colors.muted }}>Cada unidad física conservará su propia condición y datos de compra.</AppText>
        {individualUnits.slice(0, quantity).map((unit, index) => <IndividualUnitFields key={index} index={index} unit={unit} onChange={(patch) => updateUnit(index, patch)} />)}
      </View>}

      <AppButton title="Guardar en mi inventario" onPress={() => void submit()} loading={mutation.isPending} icon="checkmark" />
    </View>}
  </AppScreen>;
}

function SharedUnitFields({ form }: { form: ReturnType<typeof useForm<InventoryFormValues>> }) {
  const hasBox = useWatch({ control: form.control, name: 'hasBox' });
  const condition = useWatch({ control: form.control, name: 'condition' });
  const boxCondition = useWatch({ control: form.control, name: 'boxCondition' });
  const isComplete = useWatch({ control: form.control, name: 'isComplete' });
  return <View style={styles.form}>
    <ConditionPicker value={condition} onChange={(condition) => {
      form.setValue('condition', condition);
      form.setValue('isSealed', condition === 'NEW_SEALED');
      form.setValue('isComplete', !['USED_INCOMPLETE', 'DAMAGED'].includes(condition));
      if (condition === 'NEW_SEALED') form.setValue('boxCondition', 'MINT');
    }} />
    <Card style={styles.switches}>
      <BooleanField control={form.control} name="isSealed" label="Sellada" />
      <BooleanField control={form.control} name="hasBox" label="Con caja" />
      <BooleanField control={form.control} name="hasManual" label="Con manual" />
      <BooleanField control={form.control} name="isComplete" label="Completa" />
    </Card>
    {hasBox ? <BoxConditionPicker value={boxCondition} onChange={(value) => form.setValue('boxCondition', value)} /> : null}
    {!isComplete || ['USED_INCOMPLETE', 'DAMAGED'].includes(condition) ? <ControlledText form={form} name="missingPiecesNotes" label="Piezas faltantes o daño" placeholder="Describe lo que falta o está dañado" multiline /> : null}
    <ControlledText form={form} name="customName" label="Nombre personalizado" placeholder="Opcional" />
    <ControlledText form={form} name="purchasePrice" label="Precio de compra" keyboardType="decimal-pad" placeholder="Opcional" />
    <Controller control={form.control} name="purchaseDate" render={({ field }) => <PurchaseDateField value={field.value} onChange={field.onChange} />} />
    <ControlledText form={form} name="purchaseStore" label="Tienda" placeholder="Opcional" />
    <ControlledText form={form} name="purchaseUrl" label="URL de compra" placeholder="https://... (opcional)" autoCapitalize="none" keyboardType="url" />
    <ControlledText form={form} name="notes" label="Notas" placeholder="Detalles de esta unidad" multiline />
    <Controller control={form.control} name="customImageUrls" render={({ field }) => <PhotoPicker urls={field.value} onChange={field.onChange} />} />
  </View>;
}

function IndividualUnitFields({ index, unit, onChange }: { index: number; unit: IndividualUnitValues; onChange: (patch: Partial<IndividualUnitValues>) => void }) {
  return <Card style={styles.unitCard}>
    <AppText variant="subtitle">Unidad {index + 1}</AppText>
    <ConditionPicker value={unit.condition} onChange={(condition) => onChange({
      condition,
      isSealed: condition === 'NEW_SEALED',
      isComplete: !['USED_INCOMPLETE', 'DAMAGED'].includes(condition),
    })} />
    <View style={styles.switches}>
      <IndividualBooleanField label="Sellada" value={unit.isSealed} onChange={(isSealed) => onChange({ isSealed })} />
      <IndividualBooleanField label="Con caja" value={unit.hasBox} onChange={(hasBox) => onChange({ hasBox })} />
      <IndividualBooleanField label="Con manual" value={unit.hasManual} onChange={(hasManual) => onChange({ hasManual })} />
      <IndividualBooleanField label="Completa" value={unit.isComplete} onChange={(isComplete) => onChange({ isComplete })} />
    </View>
    {unit.hasBox ? <BoxConditionPicker value={unit.boxCondition} onChange={(boxCondition) => onChange({ boxCondition })} /> : null}
    {!unit.isComplete || ['USED_INCOMPLETE', 'DAMAGED'].includes(unit.condition) ? <FormField label="Piezas faltantes o daño" value={unit.missingPiecesNotes} onChangeText={(missingPiecesNotes) => onChange({ missingPiecesNotes })} multiline /> : null}
    <FormField label="Nombre personalizado" value={unit.customName} onChangeText={(customName) => onChange({ customName })} />
    <FormField label="Precio de compra" value={unit.purchasePrice} onChangeText={(purchasePrice) => onChange({ purchasePrice })} keyboardType="decimal-pad" placeholder="Opcional" />
    <PurchaseDateField value={unit.purchaseDate} onChange={(purchaseDate) => onChange({ purchaseDate })} />
    <FormField label="Tienda" value={unit.purchaseStore} onChangeText={(purchaseStore) => onChange({ purchaseStore })} />
    <FormField label="URL de compra" value={unit.purchaseUrl} onChangeText={(purchaseUrl) => onChange({ purchaseUrl })} keyboardType="url" autoCapitalize="none" />
    <FormField label="Notas" value={unit.notes} onChangeText={(notes) => onChange({ notes })} multiline />
    <PhotoPicker urls={unit.customImageUrls} onChange={(customImageUrls) => onChange({ customImageUrls })} />
  </Card>;
}

type BooleanName = 'isSealed' | 'hasBox' | 'hasManual' | 'isComplete' | 'sameData';
function BooleanField({ control, name, label }: { control: ReturnType<typeof useForm<InventoryFormValues>>['control']; name: BooleanName; label: string }) { const theme = useAppTheme(); return <Controller control={control} name={name} render={({ field }) => <View style={styles.switchRow}><AppText>{label}</AppText><Switch value={field.value} onValueChange={field.onChange} trackColor={{ true: theme.colors.primary }} /></View>} />; }

function IndividualBooleanField({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) { const theme = useAppTheme(); return <View style={styles.switchRow}><AppText>{label}</AppText><Switch value={value} onValueChange={onChange} trackColor={{ true: theme.colors.primary }} /></View>; }

function PurchaseDateField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const theme = useAppTheme();
  const [visible, setVisible] = useState(false);
  const label = value
    ? new Date(`${value}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Seleccionar fecha (opcional)';

  return <View style={styles.dateField}>
    <AppText variant="label">Fecha de compra</AppText>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Seleccionar fecha de compra"
      onPress={() => setVisible(true)}
      style={[styles.dateButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.line }]}
    >
      <AppText style={{ color: value ? theme.colors.text : theme.colors.muted, flex: 1 }}>{label}</AppText>
      <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
    </Pressable>
    <DatePickerSheet visible={visible} value={value} onClose={() => setVisible(false)} onChange={onChange} />
  </View>;
}

type TextName = 'purchasePrice' | 'purchaseCurrency' | 'purchaseStore' | 'purchaseUrl' | 'storageLocation' | 'customName' | 'notes' | 'missingPiecesNotes' | 'valuationAdjustment' | 'manualValue' | 'manualValueCurrency';
function ControlledText({ form, name, ...props }: { form: ReturnType<typeof useForm<InventoryFormValues>>; name: TextName } & Omit<React.ComponentProps<typeof FormField>, 'value' | 'onChangeText'>) { return <Controller control={form.control} name={name} render={({ field, fieldState }) => <FormField {...props} value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />} />; }

const styles = StyleSheet.create({ searchResults: { gap: spacing.sm }, form: { gap: spacing.md, paddingBottom: spacing.md }, selected: { gap: spacing.sm }, switches: { gap: spacing.sm }, switchRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, units: { gap: spacing.md }, unitCard: { gap: spacing.md }, dateField: { gap: spacing.xs }, dateButton: { minHeight: 52, borderWidth: 1, borderRadius: 16, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm } });
