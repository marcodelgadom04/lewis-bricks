// Moneda en la que el usuario ve los precios (ajuste en Perfil, MXN por defecto).
// El servidor convierte los importes (recibe la moneda en el encabezado X-Currency) y la app solo da formato.
export type Currency = 'MXN' | 'USD';
let current: Currency = 'MXN';
export const getCurrency = () => current;
export const setCurrency = (c: Currency | undefined | null) => { current = c === 'USD' ? 'USD' : 'MXN'; };
