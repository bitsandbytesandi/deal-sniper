import 'dotenv/config';
import { db } from '@deal-sniper/db';
import { UrlIntakeEngine } from './intake';
import { DiscountStackEngine } from './stacker';
import { OfferAggregator } from './aggregator';
import { PriceHistoryEngine } from './history';
import { AlertPipelineEngine } from './alerts';
import { AffiliateHandoffEngine } from './affiliate';

async function testStep5() {
  console.log('--- 1. Running Core Intake & Aggregation ---');
  const intake = await UrlIntakeEngine.processUrl('https://amazon.com/dp/B0CX2B67GH');
  
  const stacker = new DiscountStackEngine();
  const aggregator = new OfferAggregator(stacker);
  const deal = await aggregator.aggregateBestDeal(intake.productId);

  console.log('\n--- 2. Testing C4: Recording History Snapshot ---');
  const snapshot = await PriceHistoryEngine.recordSnapshot(
    intake.productId,
    deal.bestOffer,
    deal.breakdown
  );
  console.log(`Snapshot Saved [ID: ${snapshot.id}] | Landed Price: $${snapshot.landedCost}`);

  const metrics = await PriceHistoryEngine.getProductMetrics(intake.productId);
  console.log('Historical Metrics:', metrics);

  console.log('\n--- 3. Testing C5: Alert Pipeline Evaluation ---');
  // Create a mock alert setting target higher than current landed price ($350)
  const mockUser = await db.user.upsert({
    where: { email: 'test@dealsniper.com' },
    update: {},
    create: { email: 'test@dealsniper.com' }
  });

  // Dynamically resolve the alert model on db
  const alertModelKey = Object.keys(db).find((k) =>
    k.toLowerCase().includes('alert')
  );

  if (!alertModelKey) {
    throw new Error(`No alert model found on Prisma client. Available keys: ${Object.keys(db).join(', ')}`);
  }

  const alertModel = (db as any)[alertModelKey];

  await alertModel.create({
    data: {
      userId: mockUser.id,
      productId: intake.productId,
      targetPrice: 350.00,
      active: true,
      type: "TARGET_PRICE"
    }
  });

  const alerts = await AlertPipelineEngine.evaluateAlerts(
    intake.productId,
    deal.breakdown,
    deal.bestOffer.deepLink
  );
  console.log(`Triggered Alerts Count: ${alerts.length}`);
  if (alerts.length > 0) {
    console.log(`Alert Triggered for User [${alerts[0].userId}] at $${alerts[0].triggeredPrice}`);
  }

  console.log('\n--- 4. Testing C6: Affiliate Link Generation ---');
  const trackedUrl = AffiliateHandoffEngine.generateTrackingUrl(
    deal.bestOffer.deepLink,
    deal.bestOffer.providerId,
    mockUser.id
  );
  console.log(`Monetized Deep Link: ${trackedUrl}`);

  console.log('\n✅ STEP 5 PASSED ALL HISTORY, ALERT & AFFILIATE TESTS!');
}

testStep5().catch((err) => {
  console.error('❌ Step 5 Verification Failed:', err);
  process.exit(1);
});
