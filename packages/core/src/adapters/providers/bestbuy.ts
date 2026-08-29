import { DataSourceAdapter, Offer } from '@deal-sniper/types';

export class BestBuyAdapter implements DataSourceAdapter {
  providerId = 'bestbuy_us';
  supportsRegion = ['US'];
  supportsCurrency = ['USD'];
  rateLimitProfile = { minIntervalMs: 500, burst: 10 };

  async fetchOffer(productId: string): Promise<Offer> {
    return {
      providerId: this.providerId,
      productId,
      price: 289.99,
      currency: 'USD',
      shipping: 5.99,
      taxEstimate: 23.2,
      inStock: true,
      deepLink: `https://bestbuy.com/site/${productId}.p?irclickid=dealsniper`,
      fetchedAt: new Date()
    };
  }

  async verify(offer: Offer): Promise<boolean> {
    const diffMinutes = (Date.now() - new Date(offer.fetchedAt).getTime()) / 1000 / 60;
    return diffMinutes <= 5;
  }

  async healthcheck() {
    const start = Date.now();
    return { ok: true, latencyMs: Date.now() - start };
  }
}
