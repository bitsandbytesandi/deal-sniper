import { registry } from './index';

async function verifyAdapters() {
  console.log('--- 1. Testing Adapter Registration ---');
  const adapters = registry.getAll();
  console.log(`Registered Adapters: ${adapters.map(a => a.providerId).join(', ')}`);

  if (adapters.length < 2) {
    throw new Error('FAILED: Expected at least 2 registered adapters.');
  }

  console.log('\n--- 2. Running Adapter Healthchecks ---');
  const healthResults = await registry.healthcheckAll();
  console.table(healthResults);

  console.log('\n--- 3. Testing Offer Fetching & Verification Contract (I1) ---');
  for (const adapter of adapters) {
    const offer = await adapter.fetchOffer('PROD-12345');
    const isVerified = await adapter.verify(offer);

    console.log(`[${adapter.providerId}] Price: $${offer.price} | Verified (I1 <= 5min): ${isVerified}`);
    console.log(`[${adapter.providerId}] Deep Link: ${offer.deepLink}`);

    if (!isVerified) {
      throw new Error(`FAILED: Freshly fetched offer for ${adapter.providerId} failed verification!`);
    }
  }

  console.log('\n✅ ALL STEP 3 ADAPTER CONTRACTS PASSED PERFECTLY!');
}

verifyAdapters().catch((err) => {
  console.error('❌ Verification Failed:', err);
  process.exit(1);
});
