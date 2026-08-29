import { DataSourceAdapter, Offer } from '@deal-sniper/types';

export class AmazonAdapter implements DataSourceAdapter {
  providerId = 'amazon_us';
  supportsRegion = ['US'];
  supportsCurrency = ['USD'];
  rateLimitProfile = { minIntervalMs: 1000, burst: 5 };

  async fetchOffer(productId: string): Promise<Offer> {
    // Simulated API response for MVP
    return {
      providerId: this.providerId,
      productId,
      price: 299.99,
      currency: 'USD',
      shipping: 0.0,
      taxEstimate: 24.0,
      inStock: true,
      deepLink: `https://amazon.com/dp/${productId}?tag=dealsniper-20`,
      fetchedAt: new Date()
    };
  }

  async verify(offer: Offer): Promise<boolean> {
    const diffMinutes = (Date.now() - new Date(offer.fetchedAt).getTime()) / 1000 / 60;
    return diffMinutes <= 5; // Invariant I1 compliance
  }

  async healthcheck() {
    const start = Date.now();
    return { ok: true, latencyMs: Date.now() - start };
  }
}
