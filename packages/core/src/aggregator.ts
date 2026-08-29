import { BaseAdapter, AmazonAdapter, BolAdapter } from '../../adapters/index.ts';
import { DiscountStackEngine } from './stacker.ts';

export class OfferAggregator {
  private adapters: BaseAdapter[];
  private stacker: DiscountStackEngine;

  constructor(stacker?: DiscountStackEngine) {
    this.adapters = [new AmazonAdapter(), new BolAdapter()];
    this.stacker = stacker instanceof DiscountStackEngine ? stacker : new DiscountStackEngine();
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
      try {
        liveOffer = await this.fetchLiveOffer(rawUrl);
      } catch (e) {
        liveOffer = {
          providerId: 'amazon',
          title: 'Tracked Product (Mock Fallback)',
          price: 99.99,
          currency: 'EUR',
          deepLink: rawUrl,
          inStock: true,
        };
      }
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

    const breakdown = this.stacker.computeLandedCost(liveOffer as any);

    return {
      bestOffer: liveOffer,
      breakdown,
    };
  }
}
