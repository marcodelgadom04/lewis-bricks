import { api } from '@/services/api-client';
import { inventoryService, type InventoryUnitInput } from './inventory-service';

jest.mock('@/services/api-client', () => ({ api: jest.fn() }));
const unit: InventoryUnitInput = { condition: 'NEW_SEALED', isSealed: true, hasBox: true, boxCondition: 'MINT', hasManual: true, isComplete: true };

describe('inventory service', () => {
  beforeEach(() => (api as jest.Mock).mockReset());

  it('envia unidades distintas sin reducirlas a quantity', async () => {
    (api as jest.Mock).mockResolvedValue([]);
    await inventoryService.add({ productId: 'p1', quantity: 2, sameData: false, unit, units: [unit, { ...unit, condition: 'USED_COMPLETE', isSealed: false }] });
    expect(api).toHaveBeenCalledWith('/inventory', expect.objectContaining({ method: 'POST', body: expect.stringContaining('USED_COMPLETE') }));
  });

  it('usa rutas separadas para editar y eliminar una unidad', async () => {
    (api as jest.Mock).mockResolvedValue({});
    await inventoryService.update('u1', unit);
    await inventoryService.remove('u1');
    expect(api).toHaveBeenNthCalledWith(1, '/inventory/units/u1', expect.objectContaining({ method: 'PATCH' }));
    expect(api).toHaveBeenNthCalledWith(2, '/inventory/units/u1', { method: 'DELETE' });
  });

  it('solicita la valuacion en segundo plano despues de agregar una pieza', async () => {
    (api as jest.Mock).mockResolvedValue({ refreshed: 2 });
    await inventoryService.refreshValuation('product-1');
    expect(api).toHaveBeenCalledWith('/products/product-1/valuation/refresh', { method: 'POST' });
  });
});
