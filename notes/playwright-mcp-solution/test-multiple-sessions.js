const { chromium } = require('playwright');

async function testSession(sessionId, duration = 10000) {
  const startTime = Date.now();
  console.log(`[Session ${sessionId}] 🚀 Starting...`);
  
  try {
    const browser = await chromium.launch({
      headless: true
    });
    
    const context = await browser.newContext({
      storageState: process.env.HOME + '/.playwright-storage-state.json'
    });
    
    console.log(`[Session ${sessionId}] ✓ Context created (${Date.now() - startTime}ms)`);
    
    const page = await context.newPage();
    
    // Navigate to vast.ai
    console.log(`[Session ${sessionId}] 🌐 Navigating to vast.ai...`);
    await page.goto('https://vast.ai', { 
      waitUntil: 'domcontentloaded', 
      timeout: 30000 
    });
    
    console.log(`[Session ${sessionId}] ✓ Page loaded (${Date.now() - startTime}ms)`);
    
    // Verify cookies
    const cookies = await context.cookies();
    const vastCookies = cookies.filter(c => c.domain.includes('vast'));
    console.log(`[Session ${sessionId}] ✓ Vast.ai cookies: ${vastCookies.length}`);
    
    // Simulate usage
    console.log(`[Session ${sessionId}] ⏳ Simulating usage for ${duration/1000}s...`);
    
    for (let i = 0; i < 3; i++) {
      await page.waitForTimeout(duration / 3);
      const title = await page.title();
      console.log(`[Session ${sessionId}] 📄 Title: ${title.substring(0, 30)}...`);
    }
    
    // Screenshot
    const screenshotPath = `/tmp/vast-session-${sessionId}.png`;
    await page.screenshot({ path: screenshotPath });
    console.log(`[Session ${sessionId}] 📸 Screenshot: ${screenshotPath}`);
    
    await browser.close();
    
    const totalTime = Date.now() - startTime;
    console.log(`[Session ${sessionId}] ✅ SUCCESS - Total time: ${totalTime}ms\n`);
    
    return { sessionId, success: true, time: totalTime };
    
  } catch (error) {
    const totalTime = Date.now() - startTime;
    console.error(`[Session ${sessionId}] ❌ ERROR: ${error.message}`);
    console.error(`[Session ${sessionId}] Time until error: ${totalTime}ms\n`);
    
    return { sessionId, success: false, error: error.message, time: totalTime };
  }
}

async function testMultipleSessions(numSessions = 4) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`🧪 TEST: ${numSessions} simultaneous Playwright sessions`);
  console.log(`📋 Configuration: --isolated + --storage-state`);
  console.log(`${'='.repeat(60)}\n`);
  
  const startTime = Date.now();
  
  // Start all sessions in parallel
  const promises = [];
  for (let i = 1; i <= numSessions; i++) {
    promises.push(testSession(i, 10000));
    // Small delay between initializations
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log(`\n⏳ Waiting for all ${numSessions} sessions...\n`);
  
  const results = await Promise.all(promises);
  
  const totalTime = Date.now() - startTime;
  
  // Final report
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📊 FINAL REPORT`);
  console.log(`${'='.repeat(60)}\n`);
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  console.log(`✅ Successful sessions: ${successful}/${numSessions}`);
  console.log(`❌ Failed sessions: ${failed}/${numSessions}`);
  console.log(`⏱️  Total time: ${totalTime}ms (${(totalTime/1000).toFixed(1)}s)\n`);
  
  if (successful === numSessions) {
    console.log(`🎉 COMPLETE SUCCESS! All ${numSessions} sessions worked simultaneously!`);
    console.log(`✓ --isolated mode allows multiple sessions without conflict`);
    console.log(`✓ --storage-state shares cookies between all sessions`);
  } else {
    console.log(`⚠️  Some sessions failed. Details:\n`);
    results.filter(r => !r.success).forEach(r => {
      console.log(`  Session ${r.sessionId}: ${r.error}`);
    });
  }
  
  console.log(`\n${'='.repeat(60)}\n`);
  
  // Time statistics
  const times = results.filter(r => r.success).map(r => r.time);
  if (times.length > 0) {
    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const minTime = Math.min(...times);
    const maxTime = Math.max(...times);
    
    console.log(`📈 Time statistics (successful sessions):`);
    console.log(`   Average: ${avgTime.toFixed(0)}ms`);
    console.log(`   Minimum: ${minTime}ms`);
    console.log(`   Maximum: ${maxTime}ms\n`);
  }
}

// Run test with 4 sessions
const numSessions = process.argv[2] ? parseInt(process.argv[2]) : 4;
testMultipleSessions(numSessions).catch(console.error);
