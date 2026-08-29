import * as cheerio from 'cheerio';
import { BaseAdapter, ScrapedProductOffer } from './AdapterInterface.ts';

export class BolAdapter implements BaseAdapter {
  providerId = 'bol';

  canHandle(url: string): boolean {
    return url.includes('bol.com');
  }

  async fetchOffer(url: string): Promise<ScrapedProductOffer> {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      },
    });

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract JSON-LD structured data embedded in script tags
    let offerData: any = null;
    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const json = JSON.parse($(el).html() || '{}');
        if (json['@type'] === 'Product' || json['@type'] === 'IndividualProduct') {
          offerData = json;
        }
      } catch (e) {
        // ignore malformed JSON tags
      }
    });

    if (offerData && offerData.offers) {
      const offer = Array.isArray(offerData.offers) ? offerData.offers[0] : offerData.offers;
      return {
        providerId: this.providerId,
        title: offerData.name || $('h1[data-test="title"]').text().trim(),
        price: parseFloat(offer.price),
        currency: offer.priceCurrency || 'EUR',
        gtin: offerData.gtin13 || offerData.gtin,
        deepLink: url,
        inStock: offer.availability?.includes('InStock') ?? true,
      };
    }

    // Fallback: Parse DOM elements
    const priceText = $('[data-test="price"]').text().replace(/[^0-9,.]/g, '').replace(',', '.');
    return {
      providerId: this.providerId,
      title: $('h1[data-test="title"]').text().trim() || 'Bol Product',
      price: parseFloat(priceText) || 0,
      currency: 'EUR',
      deepLink: url,
      inStock: true,
    };
  }
}
