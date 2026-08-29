export interface ScrapedProductOffer {
  providerId: string;
  title: string;
  price: number;
  originalPrice?: number;
  currency: string;
  deepLink: string;
  inStock: boolean;
  sellerName?: string;
  gtin: string;
}

export interface BaseAdapter {
  providerId: string;
  canHandle(url: string): boolean;
  fetchOffer(url: string): Promise<ScrapedProductOffer>;
}
