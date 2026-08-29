import 'dotenv/config';
import express, { Request, Response } from 'express';
import { db } from '@deal-sniper/db';

import { UrlIntakeEngine } from '../../../packages/core/src/intake.ts';
import { DiscountStackEngine } from '../../../packages/core/src/stacker.ts';
import { OfferAggregator } from '../../../packages/core/src/aggregator.ts';
import { PriceHistoryEngine } from '../../../packages/core/src/history.ts';
import { AlertPipelineEngine } from '../../../packages/core/src/alerts.ts';

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;
const stacker = new DiscountStackEngine();
const aggregator = new OfferAggregator(stacker);

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'deal-sniper-api', timestamp: new Date() });
});

app.post('/api/deals/analyze', async (req: Request, res: Response) => {
  try {
    const { url, userId } = req.body;
    if (!url) {
      return res.status(400).json({ error: 'Missing required field: url' });
    }

    const intake = await UrlIntakeEngine.processUrl(url);
    const deal = await aggregator.aggregateBestDeal(intake.productId, url);

    await PriceHistoryEngine.recordSnapshot(
      intake.productId,
      deal.bestOffer,
      deal.breakdown
    );

    const monetizedLink = `${deal.bestOffer.deepLink}&subId=${userId || 'anonymous'}`;

    const triggeredAlerts = await AlertPipelineEngine.evaluateAlerts(
      intake.productId,
      deal.breakdown,
      monetizedLink
    );

    res.json({
      success: true,
      productId: intake.productId,
      providerId: deal.bestOffer.providerId,
      breakdown: deal.breakdown,
      buyUrl: monetizedLink,
      alertsTriggered: triggeredAlerts.length,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

app.get('/api/products/:id/history', async (req: Request, res: Response) => {
  try {
    const productId = req.params.id;
    const metrics = await PriceHistoryEngine.getProductMetrics(productId);

    if (!metrics) {
      return res.status(404).json({ error: 'No history found for product' });
    }

    res.json({ success: true, metrics });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Deal Sniper API Server running on port ${PORT}`);
});
