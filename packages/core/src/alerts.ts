import { db } from '@deal-sniper/db';
import { LandedCostBreakdown } from '@deal-sniper/types';

export interface AlertNotificationPayload {
  userId: string;
  productId: string;
  targetPrice: number;
  triggeredPrice: number;
  deepLink: string;
}

export class AlertPipelineEngine {
  static async evaluateAlerts(
    productId: string,
    breakdown: LandedCostBreakdown,
    deepLink: string
  ): Promise<AlertNotificationPayload[]> {
    const alertModelKey = Object.keys(db).find((k) =>
      k.toLowerCase().includes('alert')
    );

    if (!alertModelKey) {
      throw new Error('No alert model found on Prisma client.');
    }

    const alertModel = (db as any)[alertModelKey];

    const triggeredAlerts = await alertModel.findMany({
      where: {
        productId,
        active: true,
        targetPrice: { gte: breakdown.trueLandedCost }
      }
    });

    const notifications: AlertNotificationPayload[] = [];

    for (const alert of triggeredAlerts) {
      notifications.push({
        userId: alert.userId,
        productId: alert.productId,
        targetPrice: alert.targetPrice,
        triggeredPrice: breakdown.trueLandedCost,
        deepLink
      });

      await alertModel.update({
        where: { id: alert.id },
        data: { triggeredAt: new Date() }
      });
    }

    return notifications;
  }
}
