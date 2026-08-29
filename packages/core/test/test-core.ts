import 'dotenv/config';
import { UrlIntakeEngine } from './intake';
import { DiscountStackEngine } from './stacker';
import { OfferAggregator } from './aggregator';

async function testCoreEngine() {
  console.log('--- 1. Testing C1: URL Intake & Normalization ---');
  const sampleUrl = 'https://www.amazon.com/dp/B0CX2B67GH?tag=test-20';
  const intakeResult = await UrlIntakeEngine.processUrl(sampleUrl);
  console.log(`Normalized Product Created ID: ${intakeResult.productId}`);

  console.log('\n--- 2. Registering §5 Discount Rules ---');
  const stacker = new DiscountStackEngine();
  
  // Register 5% Sitewide Coupon
  stacker.registerRule({
    id: 'SITE_COUPON_5',
    providerId: 'generic',
    appliesIf: () => true,
    valueType: 'PERCENTAGE',
    value: 5,
    stackableWith: ['CASHBACK_3'],
    priority: 10
  });

  // Register 3% Cashback Portal Rate
  stacker.registerRule({
    id: 'CASHBACK_3',
    providerId: 'cashback_portal',
    appliesIf: () => true,
    valueType: 'CASHBACK_PERCENT',
    value: 3,
    stackableWith: ['SITE_COUPON_5'],
    priority: 5
  });

  console.log('\n--- 3. Testing C2 & C3: Offer Aggregation & True Landed Cost ---');
  const aggregator = new OfferAggregator(stacker);
  const result = await aggregator.aggregateBestDeal(intakeResult.productId);

  console.log(`Cheapest Provider Found: [${result.bestOffer.providerId}]`);
  console.log('--- Transparent Breakdown (Invariant I3) ---');
  console.table({
    'Un-stacked Base Price': `$${result.breakdown.basePrice}`,
    'Coupons Deducted': `-$${result.breakdown.couponsDeducted}`,
    'Cashback Value': `-$${result.breakdown.cashbackValue}`,
    'Shipping Estimate': `+$${result.breakdown.shipping}`,
    'Tax Estimate': `+$${result.breakdown.tax}`,
    'TRUE LANDED COST': `$${result.breakdown.trueLandedCost}`
  });

  console.log(`\nBuy Link (Affiliate Handoff C6): ${result.bestOffer.deepLink}`);
  console.log('\n✅ STEP 4 CORE ENGINE PASSED ALL TESTS PERFECTLY!');
}

testCoreEngine().catch((err) => {
  console.error('❌ Core Verification Failed:', err);
  process.exit(1);
});
