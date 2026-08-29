import * as cheerio from 'cheerio';
import { BaseAdapter, ScrapedProductOffer } from './AdapterInterface.ts';

export class AmazonAdapter implements BaseAdapter {
  providerId = 'amazon';

  canHandle(url: string): boolean {
    return url.includes('amazon.com') || url.includes('amazon.nl') || url.includes('amazon.de');
  }

  async fetchOffer(url: string): Promise<ScrapedProductOffer> {
    // In production, pass requests through a proxy router (e.g., ScrapingBee/ScraperAPI)
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!response.ok) {
      throw new Error(`Amazon fetch failed with status: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const title = $('#productTitle').text().trim();
    const priceWhole = $('.a-price-whole').first().text().replace(/[^0-9]/g, '');
    const priceFraction = $('.a-price-fraction').first().text().replace(/[^0-9]/g, '');
    
    if (!title || !priceWhole) {
      throw new Error('Failed to parse Amazon product elements from HTML structure.');
    }

    const price = parseFloat(`${priceWhole}.${priceFraction || '00'}`);

    return {
      providerId: this.providerId,
      title,
      price,
      currency: 'EUR',
      deepLink: url,
      inStock: !$('#outOfStock').length,
    };
  }
}
