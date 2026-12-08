export type ItemType = 'set' | 'fig' | 'part';
export type Condition = 'nuevo' | 'usado';
export type Presentation = 'sellado' | 'armado' | 'desarmado';
export type Integrity = 'completo' | 'incompleto' | 'sin revisar';

export type Item = { searchAliases?: string; bricklinkId?: string | null; traits?: string | null; id: string; code: string; type: ItemType; name: string; nameEs: string | null; theme: string; year: number | null; pieces: number | null; minifigCount: number; imgUrl: string | null; color: string | null; colorHex: string | null };
export type Price = { condition: Condition; avg: number | null; min: number | null; max: number | null; qty: number | null; currency: string; source: 'bricklink'; fetchedAt: string };
/** Precio de lanzamiento en la tienda oficial (Brickset), en su moneda original. */
export type Retail = { amount: number; currency: 'USD' | 'GBP' | 'CAD' | 'EUR'; region: 'US' | 'UK' | 'CA' | 'DE'; firstAvailable: string | null; source: 'brickset'; converted?: number | null; convertedCurrency?: 'MXN' | 'USD' };
/** Estimación de nuestro catálogo de precios (IA + búsqueda web). No es precio oficial. */
export type MarketEstimate = { low: number | null; avg: number | null; high: number | null; currency: string; usd: { low: number | null; avg: number | null; high: number | null }; sourceCount: number; sources: { title: string; url: string }[]; fetchedAt: string };
export type OwnEstimate = { avg: number; users: number; sales: number; basis: 'referencia' | 'lanzamiento' | 'comunidad' | 'mixto'; lastData: string | null; refMonth?: string | null };
export type ItemDetail = Item & { estimate?: { nuevo: OwnEstimate | null; usado: OwnEstimate | null; history: { nuevo: { month: string; avg: number | null; users: number }[]; usado: { month: string; avg: number | null; users: number }[] } } | null; prices: { nuevo: Price | null; usado: Price | null }; retail?: Retail | null; community?: { nuevo: { avg: number; count: number } | null; usado: { avg: number; count: number } | null;
    /** Historial propio (foto diaria), ya convertido a la moneda del usuario. */
    history?: { nuevo: { day: string; avg: number | null; users: number }[]; usado: { day: string; avg: number | null; users: number }[] } }; market?: { nuevo: MarketEstimate | null; usado: MarketEstimate | null; stale: boolean } | null; currency?: 'MXN' | 'USD'; minifigs: (Item & { quantity: number })[]; sets: Item[]; accessories: string[] };

export type Copy = {
  cid: string; catalogId: string; type: ItemType; condition: Condition; note: string; paid: number | null; paidCurrency?: string; purchasedAt?: string | null; addedAt: string; updatedAt?: string; sold?: { at: string; price: number | null; currency: string } | null;
  presentation?: Presentation; integrity?: Integrity; missing?: string; hasBox?: boolean; hasManual?: boolean; minifigsHave?: string[];
  accessoriesHave?: string[]; fromSetId?: string | null; details?: string; quantity?: number; color?: string;
  item: Item; valuation: { amount: number | null; source: string | null; fetchedAt?: string; currency?: 'MXN' | 'USD'; estimated?: boolean; status?: 'vigente' | 'actualizando' | 'sin_precio' };
};
/** Minifigura que el usuario tiene dentro de uno de sus sets (no es un ejemplar suelto). */
export type SetFig = { key: string; item: Item; condition: Condition; fromSet: { cid: string; id: string; code: string; name: string } };
export type CollectionResponse = { items: Copy[]; setFigs?: SetFig[]; sold?: Copy[]; summary: { total: number; soldCount?: number; currency: string; sets: number; minifigs: number; looseMinifigs?: number; setMinifigs?: number; parts: number; priced: number; pending?: number; estimated?: boolean;
  retail?: { total: number; count: number; of: number }; paid?: { total: number; count: number; of: number } } };

export type Settings = {
  theme: 'system' | 'light' | 'dark'; accent: 'ambar' | 'cobalto' | 'ladrillo' | 'grafito'; currency?: 'MXN' | 'USD'; language?: 'es' | 'en'; onboarded?: boolean;
  notifications: { enabled: boolean; valueChanges: boolean; community: boolean; releases: boolean; missingReminders: boolean };
  privacy: { showInCommunity: boolean; showMinifigs: boolean; showItemState: boolean; showValuations: boolean };
};
export type User = { needsAppleGrant?: boolean; id: string; email: string; name: string; username: string; bio: string; avatarColor: string; since: string; role: 'user' | 'admin'; hasPassword: boolean; settings: Settings };
export type AdminUser = { id: string; email: string; name: string; username: string; role: 'user' | 'admin'; status: 'active' | 'disabled'; createdAt: string; providers: string[]; copies: number };

export type PublicProfile = { username: string; name: string; bio: string; avatarColor: string; since: string; counts: { sets: number; minifigs: number; posts: number } };
export type Collector = PublicProfile & { preview: Item[] };
export type PublicCopy = { item: Item; type: ItemType; condition?: Condition; presentation?: Presentation | null; integrity?: Integrity | null; valuation?: number | null };
export type Post = { id: string; note: string; createdAt: string; item: Item; author: { username: string; name: string; avatarColor: string; counts: PublicProfile['counts'] }; state: { condition: Condition; presentation: Presentation | null; integrity: Integrity | null } | null; valuation: number | null };
export type Recognition = { items: { score: number; externalId: string; name: string; imgUrl: string | null; setCodes?: string[]; match: Item | null }[] };

/** Cambios a un ejemplar. sold: { price } lo marca como vendido; null lo regresa a la colección. */
export type CopyUpdate = { purchasedAt?: string | null; condition?: Condition; note?: string; paid?: number | null; presentation?: Presentation; integrity?: Integrity; missing?: string; hasBox?: boolean; hasManual?: boolean;
  minifigsHave?: string[]; accessoriesHave?: string[]; fromSetId?: string | null; details?: string; quantity?: number; sold?: { price: number | null } | null };

export type NewCopy =
  | { type: 'set'; purchasedAt?: string | null; catalogId: string; condition: Condition; presentation: Presentation; integrity: Integrity; missing: string; hasBox: boolean; hasManual: boolean; minifigsHave: string[]; note: string }
  | { type: 'fig'; purchasedAt?: string | null; catalogId: string; condition: Condition; integrity: Integrity; accessoriesHave: string[]; fromSetId: string | null; details: string; note: string }
  | { type: 'part'; purchasedAt?: string | null; catalogId: string; condition: Condition; quantity: number; note: string };

/** Anuncios activos de eBay (bajo demanda, no se guardan). shipping: ok = envío a México confirmado · no = sin envío · unk = no verificado. */
export type EbayListing = { id: string; title: string; price: string; currency: string; condition: string | null; url: string; shipping: 'ok' | 'no' | 'unk'; shippingCost: string | null; shippingCurrency: string | null; image: string | null };
export type EbayResult = { status: 'ok'; fetchedAt: string; query: string; condition: 'nuevo' | 'usado'; items: EbayListing[] };
