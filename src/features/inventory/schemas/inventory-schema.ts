import { z } from 'zod';
const optionalUrl = z.string().refine((value) => !value || /^https:\/\//i.test(value), 'Usa una URL https valida');
const optionalNumber = (message: string, max?: number) => z.string().refine((value) => {
  if (!value) return true;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 && (max === undefined || number <= max);
}, message);
export const inventorySchema = z.object({
  quantity: z.number().int().min(1).max(100),
  condition: z.enum(['NEW_SEALED', 'NEW_OPEN_BOX', 'USED_COMPLETE', 'USED_INCOMPLETE', 'DAMAGED', 'UNKNOWN']),
  purchasePrice: optionalNumber('Monto invalido'),
  purchaseCurrency: z.string().length(3),
  purchaseDate: z.string().refine((value) => !value || !Number.isNaN(Date.parse(value)), 'Fecha invalida'),
  purchaseStore: z.string().max(160),
  purchaseUrl: optionalUrl,
  storageLocation: z.string().max(160),
  customName: z.string().max(160),
  notes: z.string().max(2000),
  missingPiecesNotes: z.string().max(1000),
  boxCondition: z.enum(['MINT', 'GOOD', 'FAIR', 'DAMAGED', 'NONE', 'UNKNOWN']),
  valuationAdjustment: optionalNumber('El ajuste debe estar entre 0 y 5', 5),
  manualValue: optionalNumber('Valor manual invalido'),
  manualValueCurrency: z.string().length(3),
  customImageUrls: z.array(z.string().url()).max(8),
  isSealed: z.boolean(), hasBox: z.boolean(), hasManual: z.boolean(), isComplete: z.boolean(), sameData: z.boolean(),
});
export type InventoryFormValues = z.infer<typeof inventorySchema>;

export const individualUnitSchema = inventorySchema.pick({
  condition: true,
  isSealed: true,
  hasBox: true,
  hasManual: true,
  isComplete: true,
  purchasePrice: true,
  purchaseCurrency: true,
  purchaseDate: true,
  purchaseStore: true,
  purchaseUrl: true,
  storageLocation: true,
  customName: true,
  notes: true,
  missingPiecesNotes: true,
  boxCondition: true,
  valuationAdjustment: true,
  manualValue: true,
  manualValueCurrency: true,
  customImageUrls: true,
});
export type IndividualUnitValues = z.infer<typeof individualUnitSchema>;
