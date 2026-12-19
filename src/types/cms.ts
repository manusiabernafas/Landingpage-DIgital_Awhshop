export type CatalogCategory =
  | 'Digital Product'
  | 'Advertising'
  | 'Apps Premium'
  | 'Coffee Vouchers';

export type StageColor = '#A3E635' | '#D97706' | '#E879F9' | '#FB7185';

export type OrderStatus = 'NEW' | 'PROCESSING' | 'DONE';

export type BackendProvider = 'localStorage' | 'sqlite' | 'sheets' | 'supabase' | 'firebase';

export interface HeroLine {
  text: string;
  outlined: boolean;
}

export interface HeroConfig {
  brandName: string;
  badgeText: string;
  headlineLines: [HeroLine, HeroLine, HeroLine, HeroLine];
  subtitle: string;
  scriptAccent: string;
  ctaLabel: string;
  bottomBanner: string;
}

export interface CatalogItem {
  id: string;
  title: string;
  category: CatalogCategory;
  brand: string;
  price: number;
  originalPrice?: number;
  description: string;
  stock: number;
  active: boolean;
  stageColor: StageColor;
  codeTag: string;
}

export interface TraitOption {
  id: string;
  label: string;
  sublabel: string;
  value: string;
  swatchHex?: string;
}

export interface CustomizerTraits {
  colors: TraitOption[];
  outfits: TraitOption[];
  attitudes: TraitOption[];
}

export interface CmsData {
  hero: HeroConfig;
  catalog: CatalogItem[];
  traits: CustomizerTraits;
  updatedAt: string;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  contact: string;
  itemId: string;
  itemTitle: string;
  category: string;
  quantity: number;
  totalAmount: number;
  notes: string;
  createdAt: string;
  status: OrderStatus;
  source?: string;
}

export interface SheetsConfig {
  baseUrl: string;
  cmsSheetName: string;
  ordersSheetName: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface SqliteConfig {
  apiBaseUrl: string;
}

export interface BackendConfig {
  provider: BackendProvider;
  sqlite: SqliteConfig;
  sheets: SheetsConfig;
  supabase: SupabaseConfig;
  firebase: FirebaseConfig;
}

export interface SyncResponse<T> {
  data: T;
  providerUsed: BackendProvider;
  fallbackUsed: boolean;
  message: string;
  syncedAt: string;
}
