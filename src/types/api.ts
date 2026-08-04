export type ApiEnvelope<T> = { success: true; data: T };
export type ProductType = 'SET' | 'MINIFIGURE';
export type Product = {
  id: string; type: ProductType; itemNumber: string; name: string; description?: string;
  imageUrl?: string; additionalImages?: string[]; theme?: string; subtheme?: string;
  releaseYear?: number; piecesCount?: number; minifiguresCount?: number; retailPrice?: string;
  currency?: string; releaseDate?: string; retirementDate?: string; lifecycleStatus: string;
  lifecycleEstimated?: boolean; source: string; sourceUrl?: string; updatedAt: string;
  trendReason?: string; trendSource?: string; estimatedValue?: string | null;
  valuationCurrency?: string | null; variation30d?: number | null;
  dateConfidence?: 'CONFIRMED' | 'ESTIMATED';
  valuations?: Valuation[];
};
export type Valuation = { condition: 'NEW' | 'USED'; estimatedValue: string; lowValue?: string; highValue?: string; currency: string; source: string; confidence: string; method: string; retrievedAt: string; expiresAt: string };
export type User = { id: string; displayName?: string; firstName?: string; lastName?: string; email: string; avatarUrl?: string; preferredCurrency: string; preferredLanguage: string; preferredValuationSources: string[]; notificationsEnabled: boolean; isCollectionPublic: boolean; theme: 'LIGHT' | 'DARK' | 'SYSTEM'; role: 'USER' | 'ADMIN'; status: 'ACTIVE' | 'SUSPENDED' | 'DELETED'; createdAt?: string; identities: { provider: 'GOOGLE' | 'APPLE' | 'PASSWORD' }[] };
export type Session = { user: User; tokens: { accessToken: string; refreshToken: string }; session?: { id: string } };
export type Page<T> = { items: T[]; meta?: { page: number; pageSize: number; total: number }; source?: string | string[]; sources?: string[]; retrievedAt?: string; lastUpdatedAt?: string; isStale?: boolean; providersUnavailable?: string[] };
