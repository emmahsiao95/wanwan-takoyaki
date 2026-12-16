export type ScreenView = 'home' | 'gameplay' | 'settlement' | 'shop';

export type GameMode = 'challenge' | 'free';

export type FillingCategory = 'all' | 'seafood' | 'veggie' | 'cheese';

export type ShopCategory = 'all' | 'filling' | 'sauce' | 'equipment';

export interface FillingItem {
  id: string;
  name: string;
  price: number;
  category: Exclude<FillingCategory, 'all'>;
  color: string;
  bgColor: string;
  dotColor: string;
  iconKey:
    | 'octopus'
    | 'shrimp'
    | 'bacon'
    | 'corn'
    | 'cabbage'
    | 'scallion'
    | 'cheese'
    | 'mochi'
    | 'roe'
    | 'chicken'
    | 'centuryEgg'
    | 'scallop';
  shopId?: string;
}

export interface SauceItem {
  id: string;
  name: string;
  kind: '醬汁' | '撒料';
  color: string;
  pattern: 'drizzle' | 'zigzag' | 'dots' | 'flakes' | 'powder';
  iconKey: 'soy' | 'mayo' | 'mustard' | 'chili' | 'bonito' | 'nori' | 'truffle' | 'mala';
  shopId?: string;
}

export interface ShopItem {
  id: string;
  name: string;
  category: Exclude<ShopCategory, 'all'>;
  categoryLabel: string;
  badge: string;
  description: string;
  price: number;
  iconBg: string;
  iconKey: 'chicken' | 'centuryEgg' | 'scallop' | 'truffle' | 'mala' | 'grill';
}

export interface CustomerProfile {
  id: string;
  name: string;
  avatar: string;
  quotes: string[];
  prefersSpicy?: boolean;
}

export interface CustomerOrder {
  orderNumber: number;
  customer: CustomerProfile;
  quote: string;
  requiredFillings: string[]; // FillingItem ids
  requiredSauces: string[]; // SauceItem ids
  basePrice: number;
}

export interface CompletedOrderReview {
  orderNumber: number;
  customer: CustomerProfile;
  fillingsUsed: string[];
  saucesUsed: string[];
  payout: number;
  baseRevenue: number;
  fillingBonus: number;
  heatTip: number;
  comboBonus: number;
  rating: number; // e.g. 5.0, 4.5, 4.0, 3.0
  statusTag: string;
  accuracy: number; // 0..100
}

export interface RoundSummary {
  roundNumber: number;
  totalRevenue: number;
  baseRevenue: number;
  fillingBonus: number;
  heatTip: number;
  comboBonus: number;
  maxCombo: number;
  averageAccuracy: number;
  averageRating: number;
  grade: 'S' | 'A' | 'B';
  gradeLabel: string;
  headline: string;
  reviews: CompletedOrderReview[];
}

export interface SavedFreeCreation {
  id: string;
  title: string;
  fillings: string[];
  sauces: string[];
  heat: number;
  createdAt: string;
}

export interface PlayerProgress {
  coins: number;
  bestRevenue: number;
  roundsCompleted: number;
  unlockedShopIds: string[];
  activeShopIds: string[];
  savedCreations: SavedFreeCreation[];
  soundEnabled: boolean;
}
