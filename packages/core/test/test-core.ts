import { UrlIntakeEngine } from '../src/intake.ts';
import { DiscountStackEngine } from '../src/stacker.ts';
import { OfferAggregator } from '../src/aggregator.ts';

async function testCoreEngine() {
  console.log('--- 1. Testing C1: URL Intake & Normalization ---');
  const intake = await UrlIntakeEngine.processUrl('https://www.amazon.com/dp/B08N5WRWNW');
  console.log('Normalized Product ID:', intake.productId);

  console.log('--- 2. Registering Discount Rules ---');
  // Declare stacker FIRST so it is in scope for the whole function
  const stacker = new DiscountStackEngine();

  // Optionally register rules if needed
  if (typeof stacker.registerRule === 'function') {
    stacker.registerRule({
      id: 'rule-fixed-5',
      name: '$5 Off',
      valueType: 'FIXED',
      value: 5,
      priority: 10,
      appliesIf: () => true,
    } as any);
  }

  const aggregator = new OfferAggregator(stacker);

  console.log('--- 3. Testing C2 & C3: Offer Aggregation & True Landed Cost ---');
  const result = await aggregator.aggregateBestDeal(intake.productId, 'https://www.amazon.com/dp/B08N5WRWNW');

  if (!result || !result.bestOffer) {
    throw new Error('Core Verification Failed: Invalid aggregate response');
  }

  console.log('✅ Core Engine Verification Passed Successfully!');
  console.log('Result:', JSON.stringify(result, null, 2));
}

testCoreEngine().catch((err) => {
  console.error('❌ Core Verification Failed:', err);
  process.exit(1);
});
