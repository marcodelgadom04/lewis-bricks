import { individualUnitSchema, inventorySchema } from './inventory-schema';

describe('inventory schemas', () => {
  it('acepta una unidad fisica completa', () => {
    expect(inventorySchema.safeParse({
      quantity: 2,
      condition: 'NEW_SEALED',
      purchasePrice: '1299',
      purchaseCurrency: 'MXN',
      purchaseDate: '2026-07-13',
      purchaseStore: 'Tienda',
      purchaseUrl: '',
      storageLocation: 'Estante A',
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
    }).success).toBe(true);
  });

  it('rechaza montos negativos y fechas invalidas por unidad', () => {
    const result = individualUnitSchema.safeParse({ condition: 'USED_COMPLETE', purchasePrice: '-5', purchaseCurrency: 'MXN', purchaseDate: 'ayer', purchaseStore: '', storageLocation: '', notes: '' });
    expect(result.success).toBe(false);
  });

  it('exige una entrada por cada unidad cuando los datos son distintos', () => {
    const units = individualUnitSchema.array().length(3);
    expect(units.safeParse([]).success).toBe(false);
  });
});
