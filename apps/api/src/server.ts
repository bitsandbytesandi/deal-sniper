import 'dotenv/config';
import express, { Request, Response } from 'express';
import { db } from '../../db';

// Direct file imports to avoid index export mismatches
import { UrlIntakeEngine } from '../../core/intake.ts';
import { DiscountStackEngine } from '../../core/stacker.ts';
import { OfferAggregator } from './aggregator.ts';
import { PriceHistoryEngine } from '../../core/history.ts';
import { AlertPipelineEngine } from '../../core/alerts.ts';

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
    const deal = await aggregator.aggregateBestDeal(intake.productId);

    await PriceHistoryEngine.recordSnapshot(
      intake.productId,
      deal.bestOffer,
      deal.breakdown
    );

    // Monetized fallback tracking link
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
      alertsTriggered: triggeredAlerts.length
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

app.post('/api/alerts', async (req: Request, res: Response) => {
  try {
    const { userId, productId, targetPrice } = req.body;

    const alertModelKey = Object.keys(db).find((k) =>
      k.toLowerCase().includes('alert')
    );

    if (!alertModelKey) {
      return res.status(500).json({ error: 'Alert model not found on DB instance' });
    }

    const alertModel = (db as any)[alertModelKey];

    const alert = await alertModel.create({
      data: {
        userId,
        productId,
        targetPrice: Number(targetPrice),
        active: true,
        type: 'PRICE_BELOW'
      }
    });

    res.json({ success: true, alert });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Deal Sniper API Server running on port ${PORT}`);
});
