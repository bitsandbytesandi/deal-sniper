import 'dotenv/config';

async function testFullSystemIntegration() {
  console.log('--- 1. Testing API Health Endpoint ---');
  const healthRes = await fetch('http://127.0.0.1:3001/health');
  const health = await healthRes.json();
  console.log('Healthcheck Response:', health);

  console.log('\n--- 2. Testing End-to-End Deal Analysis Pipeline ---');
  const analyzeRes = await fetch('http://127.0.0.1:3001/api/deals/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: 'https://amazon.com/dp/B0CX2B67GH?tag=test',
      userId: 'test_user_step6'
    })
  });
  const analyzeData = await analyzeRes.json();
  console.log('Analyze API Response:', analyzeData);

  if (!analyzeData.productId) {
    throw new Error(`Analyze API failed: ${JSON.stringify(analyzeData)}`);
  }

  console.log('\n--- 3. Testing Price History API Endpoint ---');
  const historyRes = await fetch(
    `http://127.0.0.1:3001/api/products/${analyzeData.productId}/history`
  );
  const historyData = await historyRes.json();
  console.log('History API Response:', historyData);

  console.log('\n✅ STEP 6 FULL SYSTEM INTEGRATION TEST PASSED PERFECTLY!');
}

testFullSystemIntegration().catch((err) => {
  console.error('❌ Step 6 Integration Test Failed:', err);
  process.exit(1);
});
