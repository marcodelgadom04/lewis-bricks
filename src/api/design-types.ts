// Lewis Bricks · modelo de datos
// Regla: el CATÁLOGO es público (vendrá de BrickLink vía backend propio).
// El EJEMPLAR es privado del usuario. Dos ejemplares del mismo modelo son independientes.

export type ItemType = 'set' | 'fig' | 'part';
export type Condition = 'nuevo' | 'usado';
export type Presentation = 'sellado' | 'armado' | 'desarmado';
export type Integrity = 'completo' | 'incompleto' | 'sin revisar';

/* ---------- Catálogo (público) ---------- */
interface CatalogBase {
  id: string;            // código BrickLink: "75192", "sw0001a", "3001"
  type: ItemType;
  name: string;
  theme: string;         // "Star Wars", "Marvel", "Ideas"… (para agrupar)
  year?: number;
  imageUrl?: string;
  refPrice: { nuevo: number; usado: number; currency: 'MXN'; source: 'bricklink'; updatedAt: string };
}
export interface CatalogSet extends CatalogBase { type: 'set'; pieces: number; minifigCount: number; minifigIds: string[] }
export interface CatalogFig extends CatalogBase { type: 'fig'; pieces: number; setIds: string[]; accessories: string[] }
export interface CatalogPart extends CatalogBase { type: 'part'; color: string; colorHex: string } // refPrice por unidad
export type CatalogItem = CatalogSet | CatalogFig | CatalogPart;

/* ---------- Mi ejemplar (privado) ---------- */
interface CopyBase {
  cid: string;
  catalogId: string;
  condition: Condition;
  note?: string;           // nunca público
  paid?: number;           // nunca público
  photos?: string[];       // "Tu foto"
  addedAt: string;
}
export interface SetCopy extends CopyBase {
  type: 'set';
  presentation: Presentation;
  integrity: Integrity;
  missing?: string;        // solo si integrity = 'incompleto'
  hasBox: boolean;
  hasManual: boolean;
  minifigsHave: string[];  // ids de las minifiguras del set que sí vienen (de CatalogSet.minifigIds)
}
export interface FigCopy extends CopyBase {
  type: 'fig';
  integrity: Integrity;
  accessoriesHave: string[];
  fromSetId?: string | null; // null = suelta
  details?: string;          // rayones, desgaste de impresión…
}
export interface PartCopy extends CopyBase { type: 'part'; quantity: number }
export type Copy = SetCopy | FigCopy | PartCopy;

/* ---------- Perfil y ajustes ---------- */
export interface Profile {
  id: string;
  name: string;
  username: string;
  bio?: string;
  avatarColor: string;
  avatarUrl?: string;
  since: string;
}
export interface Settings {
  theme: 'system' | 'light' | 'dark';
  accent: 'ambar' | 'cobalto' | 'ladrillo' | 'grafito';
  notifications: { enabled: boolean; valueChanges: boolean; community: boolean; releases: boolean; missingReminders: boolean };
  privacy: {
    showInCommunity: boolean;  // por defecto false
    showMinifigs: boolean;
    showItemState: boolean;    // condición y presentación
    showValuations: boolean;   // por defecto false
  };
  currency: 'MXN';
}

/* ---------- Comunidad (vista pública calculada en backend) ---------- */
export interface PublicCopy {
  catalogId: string;
  condition?: Condition;         // solo si showItemState
  presentation?: Presentation;   // solo si showItemState
  integrity?: Integrity;         // solo si showItemState
  valuation?: number;            // solo si showValuations
}
export interface PublicCollector {
  profile: Pick<Profile, 'id' | 'name' | 'username' | 'bio' | 'avatarColor' | 'avatarUrl' | 'since'>;
  counts: { sets: number; minifigs: number; posts: number }; // siempre = longitud real de la vitrina
  items: PublicCopy[];
}
export interface Post { id: string; authorId: string; catalogId: string; note: string; createdAt: string; showState: boolean; showValuation: boolean }

/* ---------- Colección: filtros ---------- */
export interface CollectionQuery {
  view: 'grid' | 'list';
  type: 'all' | ItemType;
  condition: 'all' | Condition;
  presentation: 'all' | Presentation;
  integrity: 'all' | Integrity;
  theme: 'all' | string;
  sort: 'recent' | 'name' | 'value' | 'code' | 'year';
  mode: 'all' | 'themes';  // Todo | Temas (carpetas)
  search: string;
}
