import { db } from '@deal-sniper/db';
import { Offer, LandedCostBreakdown } from '@deal-sniper/types';

export class PriceHistoryEngine {
  /**
   * Records a point-in-time price snapshot (C4 & Invariant I2)
   */
  static async recordSnapshot(
    productId: string,
    offer: Offer,
    breakdown: LandedCostBreakdown
  ) {
    // Access model via db.offerSnapshot or fallback to db.OfferSnapshot
    const snapshotModel = (db as any).offerSnapshot || (db as any).OfferSnapshot;

    if (!snapshotModel) {
      throw new Error('Prisma model OfferSnapshot is not initialized on db instance.');
    }

    return await snapshotModel.create({
      data: {
        productId,
        providerId: offer.providerId,
        rawPrice: offer.price,
        landedCost: breakdown.trueLandedCost,
        inStock: offer.inStock,
        currency: offer.currency,
        timestamp: new Date()
      }
    });
  }

  /**
   * Fetch historical pricing metrics
   */
  static async getProductMetrics(productId: string) {
    const snapshotModel = (db as any).offerSnapshot || (db as any).OfferSnapshot;

    const snapshots = await snapshotModel.findMany({
      where: { productId },
      orderBy: { timestamp: 'desc' },
      take: 50
    });

    if (snapshots.length === 0) return null;

    const prices = snapshots.map((s: any) => s.landedCost);
    const lowestLandedCost = Math.min(...prices);
    const highestLandedCost = Math.max(...prices);
    const averageLandedCost = Number(
      (prices.reduce((a: number, b: number) => a + b, 0) / prices.length).toFixed(2)
    );

    return {
      totalSnapshots: snapshots.length,
      lowestLandedCost,
      highestLandedCost,
      averageLandedCost,
      latestSnapshot: snapshots[0]
    };
  }
}
