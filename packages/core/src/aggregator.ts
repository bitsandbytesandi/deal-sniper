import { BaseAdapter, AmazonAdapter, BolAdapter } from './adapters/index';
import { DiscountStackEngine } from './stacker';

export class OfferAggregator {
  private adapters: BaseAdapter[] = [new AmazonAdapter(), new BolAdapter()];
  private stacker: DiscountStackEngine;

  constructor(stacker: DiscountStackEngine) {
    this.stacker = stacker;
  }

  async fetchLiveOffer(url: string) {
    const adapter = this.adapters.find((a) => a.canHandle(url));
    if (!adapter) {
      throw new Error(`No scraper adapter registered for URL: ${url}`);
    }

    return await adapter.fetchOffer(url);
  }

  async aggregateBestDeal(productId: string, rawUrl?: string) {
    let liveOffer;

    if (rawUrl) {
      liveOffer = await this.fetchLiveOffer(rawUrl);
    } else {
      liveOffer = {
        providerId: 'amazon',
        title: 'Tracked Product',
        price: 99.99,
        currency: 'EUR',
        deepLink: 'https://amazon.com',
        inStock: true,
      };
    }

    const breakdown = this.stacker.calculateFinalPrice(liveOffer.price, []);

    return {
      bestOffer: liveOffer,
      breakdown,
    };
  }
}
