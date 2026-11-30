export type Platform = 'PS5' | 'XBOX';

export type TierKey = 'BRONZE' | 'SILVER' | 'GOLD' | 'VIP';

export type AuthProviderType = 'google' | 'kakao' | null;

export interface TierInfo {
  name: TierKey;
  rate: number;
  minSpend: number;
  minSpendLabel: string;
  desc: string;
}

export interface Game {
  id: number;
  title: string;
  genre: string;
  platforms: Platform[];
  price: number;
  size: string;
  releaseYear: string;
  developer: string;
  edition: string;
  tagline: string;
  description: string;
  cardImg: string;
  heroImg?: string;
  heroKicker?: string;
  heroDescription?: string;
}

export interface CartItem {
  gameId: number;
  selectedPlatform: Platform;
}

export interface LibraryItem {
  id: number;
  title: string;
  platform: Platform;
  key: string;
  size: string;
  purchasedAt: string;
  cardImg: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  provider: AuthProviderType;
  consolePreference: string;
  tier: TierKey;
  points: number;
  totalSpent: number;
}
