import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert, StyleSheet, Switch, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { ErrorState, LoadingState } from '@/components/ui/StateView';
import { spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { BoxConditionPicker, ConditionPicker, PhotoPicker, toInventoryUnitInput } from '../components/InventoryUnitControls';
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
  const theme = useAppTheme();
  const client = useQueryClient();
  const form = useForm<InventoryFormValues>({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      quantity: 1,
      sameData: true,
      condition: unit.condition,
      purchasePrice: unit.purchasePrice ?? '',
      purchaseCurrency: unit.purchaseCurrency ?? 'MXN',
      purchaseDate: unit.purchaseDate?.slice(0, 10) ?? '',
      purchaseStore: unit.purchaseStore ?? '',
      purchaseUrl: unit.purchaseUrl ?? '',
      storageLocation: unit.storageLocation ?? '',
      customName: unit.customName ?? '',
      notes: unit.notes ?? '',
      missingPiecesNotes: unit.missingPiecesNotes ?? '',
      boxCondition: normalizeBoxCondition(unit.boxCondition),
      valuationAdjustment: unit.valuationAdjustment ?? '',
      manualValue: unit.manualValue ?? '',
      manualValueCurrency: unit.manualValueCurrency ?? unit.purchaseCurrency ?? 'MXN',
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
        client.invalidateQueries({ queryKey: ['inventory'] }),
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
      {!isComplete || ['USED_INCOMPLETE', 'DAMAGED'].includes(condition) ? <TextField form={form} name="missingPiecesNotes" label="Piezas faltantes o dano" multiline /> : null}
      <TextField form={form} name="customName" label="Nombre personalizado" placeholder="Opcional" />
      <TextField form={form} name="purchasePrice" label="Precio de compra" keyboardType="decimal-pad" placeholder="Opcional" />
      <TextField form={form} name="purchaseCurrency" label="Moneda" autoCapitalize="characters" />
      <TextField form={form} name="purchaseDate" label="Fecha de compra" placeholder="AAAA-MM-DD" />
      <TextField form={form} name="purchaseStore" label="Tienda" placeholder="Opcional" />
      <TextField form={form} name="purchaseUrl" label="URL de compra" placeholder="https://..." keyboardType="url" autoCapitalize="none" />
      <TextField form={form} name="storageLocation" label="Ubicacion fisica" placeholder="Ej. Estante A" />
      <TextField form={form} name="notes" label="Notas" multiline />
      <Card style={styles.advanced}>
        <AppText variant="label">Valuacion personalizada</AppText>
        <AppText variant="caption" style={{ color: theme.colors.muted }}>Deja estos campos vacios para conservar la valuacion automatica.</AppText>
        <TextField form={form} name="valuationAdjustment" label="Multiplicador de ajuste" placeholder="Ej. 0.85" keyboardType="decimal-pad" />
        <TextField form={form} name="manualValue" label="Valor manual" keyboardType="decimal-pad" placeholder="Opcional" />
        <TextField form={form} name="manualValueCurrency" label="Moneda del valor manual" autoCapitalize="characters" />
      </Card>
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

type TextName = 'purchasePrice' | 'purchaseCurrency' | 'purchaseDate' | 'purchaseStore' | 'purchaseUrl' | 'storageLocation' | 'customName' | 'notes' | 'missingPiecesNotes' | 'valuationAdjustment' | 'manualValue' | 'manualValueCurrency';
function TextField({ form, name, ...props }: { form: ReturnType<typeof useForm<InventoryFormValues>>; name: TextName } & Omit<React.ComponentProps<typeof FormField>, 'value' | 'onChangeText'>) {
  return <Controller control={form.control} name={name} render={({ field, fieldState }) => <FormField {...props} value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />} />;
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
  advanced: { gap: spacing.md },
});
