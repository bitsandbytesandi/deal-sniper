import { db } from '@deal-sniper/db';

export class UrlIntakeEngine {
  /**
   * Normalizes incoming product URL and resolves/creates canonical Product ID (C1)
   */
  static async processUrl(rawUrl: string): Promise<{ productId: string; gtin?: string; title: string }> {
    const url = new URL(rawUrl);
    
    // Extract product identity signature from URL path/params
    const pathSegments = url.pathname.split('/').filter(Boolean);
    let extractedModel = pathSegments[pathSegments.length - 1] || 'generic-item';
    
    // Clean canonical parameters
    url.search = '';
    const cleanUrl = url.toString();

    // Check if URL already maps to a Product
    const existingProduct = await db.product.findFirst({
      where: { rawUrls: { has: cleanUrl } }
    });

    if (existingProduct) {
      return { productId: existingProduct.id, gtin: existingProduct.gtin || undefined, title: existingProduct.title };
    }

    // Upsert canonical product record
    const newProduct = await db.product.create({
      data: {
        brand: 'GenericBrand',
        model: extractedModel,
        title: `Tracked Item (${extractedModel})`,
        rawUrls: [cleanUrl]
      }
    });

    return { productId: newProduct.id, title: newProduct.title };
  }
}
