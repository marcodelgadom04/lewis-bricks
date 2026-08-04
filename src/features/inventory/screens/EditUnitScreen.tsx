import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { DatePickerSheet } from '@/components/ui/DatePickerSheet';
import { FormField } from '@/components/ui/FormField';
import { ErrorState, LoadingState } from '@/components/ui/StateView';
import { useAuthStore } from '@/stores/auth-store';
import { spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { BoxConditionPicker, ConditionPicker, PhotoPicker, toInventoryUnitInput } from '../components/InventoryUnitControls';
import { refreshCollectionQueries } from '../hooks/useInventory';
import { inventorySchema, type InventoryFormValues } from '../schemas/inventory-schema';
import { inventoryService } from '../services/inventory-service';

export function EditUnitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['inventory', 'unit', id],
    queryFn: () => inventoryService.detail(id),
    enabled: Boolean(id),
  });
  if (query.isLoading) return <AppScreen><LoadingState /></AppScreen>;
  if (query.isError || !query.data) return <AppScreen><ErrorState onRetry={() => void query.refetch()} /></AppScreen>;
  return <EditForm id={id} unit={query.data} />;
}

function EditForm({ id, unit }: { id: string; unit: Awaited<ReturnType<typeof inventoryService.detail>> }) {
  const preferredCurrency = useAuthStore((state) => state.session?.user.preferredCurrency?.toUpperCase() || 'MXN');
  const client = useQueryClient();
  const form = useForm<InventoryFormValues>({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      quantity: 1,
      sameData: true,
      condition: unit.condition,
      purchasePrice: unit.purchasePrice ?? '',
      purchaseCurrency: unit.purchaseCurrency ?? preferredCurrency,
      purchaseDate: unit.purchaseDate?.slice(0, 10) ?? '',
      purchaseStore: unit.purchaseStore ?? '',
      purchaseUrl: unit.purchaseUrl ?? '',
      storageLocation: '',
      customName: unit.customName ?? '',
      notes: unit.notes ?? '',
      missingPiecesNotes: unit.missingPiecesNotes ?? '',
      boxCondition: normalizeBoxCondition(unit.boxCondition),
      valuationAdjustment: unit.valuationAdjustment ?? '',
      manualValue: unit.manualValue ?? '',
      manualValueCurrency: unit.manualValueCurrency ?? unit.purchaseCurrency ?? preferredCurrency,
      customImageUrls: unit.customImageUrls ?? [],
      isSealed: unit.isSealed,
      hasBox: unit.hasBox,
      hasManual: unit.hasManual,
      isComplete: unit.isComplete,
    },
  });
  const condition = useWatch({ control: form.control, name: 'condition' });
  const hasBox = useWatch({ control: form.control, name: 'hasBox' });
  const boxCondition = useWatch({ control: form.control, name: 'boxCondition' });
  const isComplete = useWatch({ control: form.control, name: 'isComplete' });
  const mutation = useMutation({
    mutationFn: inventoryService.update.bind(null, id),
    onSuccess: async () => {
      await Promise.all([
        refreshCollectionQueries(client, unit.productId),
        client.invalidateQueries({ queryKey: ['inventory', 'unit', id] }),
      ]);
      router.back();
    },
    onError: (error: Error) => Alert.alert('No pudimos actualizar', error.message),
  });
  const submit = form.handleSubmit((values) => mutation.mutate(toInventoryUnitInput(values)));

  return <AppScreen>
    <AppHeader title="Editar unidad" />
    <View style={styles.form}>
      <ConditionPicker value={condition} onChange={(value) => {
        form.setValue('condition', value, { shouldValidate: true });
        form.setValue('isSealed', value === 'NEW_SEALED');
        form.setValue('isComplete', !['USED_INCOMPLETE', 'DAMAGED'].includes(value));
        if (value === 'NEW_SEALED') form.setValue('boxCondition', 'MINT');
      }} />
      <Card style={styles.switches}>
        <BooleanField form={form} name="isSealed" label="Sellada" />
        <BooleanField form={form} name="hasBox" label="Con caja" />
        <BooleanField form={form} name="hasManual" label="Con manual" />
        <BooleanField form={form} name="isComplete" label="Completa" />
      </Card>
      {hasBox ? <BoxConditionPicker value={boxCondition} onChange={(value) => form.setValue('boxCondition', value)} /> : null}
      {!isComplete || ['USED_INCOMPLETE', 'DAMAGED'].includes(condition) ? <TextField form={form} name="missingPiecesNotes" label="Piezas faltantes o daño" multiline /> : null}
      <TextField form={form} name="customName" label="Nombre personalizado" placeholder="Opcional" />
      <TextField form={form} name="purchasePrice" label="Precio de compra" keyboardType="decimal-pad" placeholder="Opcional" />
      <Controller control={form.control} name="purchaseDate" render={({ field }) => <PurchaseDateField value={field.value} onChange={field.onChange} />} />
      <TextField form={form} name="purchaseStore" label="Tienda" placeholder="Opcional" />
      <TextField form={form} name="purchaseUrl" label="URL de compra" placeholder="https://..." keyboardType="url" autoCapitalize="none" />
      <TextField form={form} name="notes" label="Notas" multiline />
      <Controller control={form.control} name="customImageUrls" render={({ field }) => <PhotoPicker urls={field.value} onChange={field.onChange} />} />
      <AppButton title="Guardar cambios" onPress={() => void submit()} loading={mutation.isPending} icon="checkmark" />
    </View>
  </AppScreen>;
}

type BooleanName = 'isSealed' | 'hasBox' | 'hasManual' | 'isComplete';
function BooleanField({ form, name, label }: { form: ReturnType<typeof useForm<InventoryFormValues>>; name: BooleanName; label: string }) {
  const theme = useAppTheme();
  return <Controller control={form.control} name={name} render={({ field }) => <View style={styles.switchRow}><AppText>{label}</AppText><Switch value={field.value} onValueChange={field.onChange} trackColor={{ true: theme.colors.primary }} /></View>} />;
}

type TextName = 'purchasePrice' | 'purchaseStore' | 'purchaseUrl' | 'customName' | 'notes' | 'missingPiecesNotes';
function TextField({ form, name, ...props }: { form: ReturnType<typeof useForm<InventoryFormValues>>; name: TextName } & Omit<React.ComponentProps<typeof FormField>, 'value' | 'onChangeText'>) {
  return <Controller control={form.control} name={name} render={({ field, fieldState }) => <FormField {...props} value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />} />;
}

function PurchaseDateField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const theme = useAppTheme();
  const [visible, setVisible] = useState(false);
  const formatted = value
    ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T12:00:00`))
    : 'Seleccionar fecha';
  return <View style={styles.dateField}>
    <AppText variant="label">Fecha de compra</AppText>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Seleccionar fecha de compra"
      onPress={() => setVisible(true)}
      style={[styles.dateButton, { borderColor: theme.colors.line, backgroundColor: theme.colors.surface }]}
    >
      <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
      <AppText style={{ flex: 1, color: value ? theme.colors.text : theme.colors.muted }}>{formatted}</AppText>
      <Ionicons name="chevron-forward" size={18} color={theme.colors.muted} />
    </Pressable>
    <DatePickerSheet visible={visible} value={value} onChange={onChange} onClose={() => setVisible(false)} />
  </View>;
}

function normalizeBoxCondition(value: string): InventoryFormValues['boxCondition'] {
  return ['MINT', 'GOOD', 'FAIR', 'DAMAGED', 'NONE', 'UNKNOWN'].includes(value)
    ? value as InventoryFormValues['boxCondition']
    : 'UNKNOWN';
}

const styles = StyleSheet.create({
  form: { gap: spacing.md, paddingBottom: spacing.md },
  switches: { gap: spacing.sm },
  switchRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateField: { gap: spacing.xs },
  dateButton: { minHeight: 54, borderWidth: 1, borderRadius: 16, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
