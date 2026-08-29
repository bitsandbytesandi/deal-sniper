export interface Offer {
  providerId: string;
  productId: string;
  price: number;
  currency: string;
  shipping: number;
  taxEstimate: number;
  inStock: boolean;
  deepLink: string;
  fetchedAt: Date;
}

export interface DiscountRule {
  id: string;
  providerId: string;
  appliesIf: (offer: Offer) => boolean;
  valueType: 'PERCENTAGE' | 'FIXED' | 'CASHBACK_PERCENT' | 'REWARD_POINTS';
  value: number;
  stackableWith: string[];
  priority: number;
  expiresAt: Date;
}

export interface LandedCostBreakdown {
  basePrice: number;
  shipping: number;
  tax: number;
  couponsDeducted: number;
  cashbackValue: number;
  rewardValue: number;
  trueLandedCost: number;
  appliedRules: string[];
  confidence: 'VERIFIED' | 'ESTIMATED' | 'UNVERIFIED';
}

export interface DataSourceAdapter {
  providerId: string;
  supportsRegion: string[];
  supportsCurrency: string[];
  fetchOffer(productId: string): Promise<Offer>;
  verify(offer: Offer): Promise<boolean>;
  rateLimitProfile: {minIntervalMs: number; burst: number };
  healthcheck(): Promise<{ ok: boolean; lastError?: string; latencyMs: number }>;
}
