export class AffiliateHandoffEngine {
  /**
   * Constructs compliant affiliate tracking links with sub-ids (C6)
   */
  static generateTrackingUrl(
    baseDeepLink: string,
    providerId: string,
    userId?: string
  ): string {
    const url = new URL(baseDeepLink);
    const trackingSubId = userId ? `ds_${userId}` : 'ds_anon';

    switch (providerId) {
      case 'amazon_us':
        url.searchParams.set('tag', 'dealsniper-20');
        url.searchParams.set('ascsubtag', trackingSubId);
        break;
      case 'bestbuy_us':
        url.searchParams.set('irclickid', trackingSubId);
        break;
      default:
        url.searchParams.set('utm_source', 'dealsniper');
        url.searchParams.set('utm_medium', 'affiliate');
        break;
    }

    return url.toString();
  }
}
