const { chromium } = require('playwright');

async function exportStorageState() {
  // Update these paths for your system
  const userDataDir = process.env.HOME + '/.playwright-mcp-profile';
  const outputFile = process.env.HOME + '/.playwright-storage-state.json';
  
  console.log('Exporting cookies from existing profile...');
  console.log(`Profile directory: ${userDataDir}`);
  console.log(`Output file: ${outputFile}`);
  
  try {
    const browser = await chromium.launchPersistentContext(userDataDir, {
      headless: true
    });
    
    // Navigate to a site to ensure cookies are loaded
    const page = await browser.newPage();
    await page.goto('https://vast.ai', { 
      waitUntil: 'domcontentloaded', 
      timeout: 30000 
    });
    
    // Save the storage state
    await browser.storageState({ path: outputFile });
    await browser.close();
    
    console.log(`\n✅ Cookies saved successfully to: ${outputFile}`);
    
    // Show statistics
    const fs = require('fs');
    const state = JSON.parse(fs.readFileSync(outputFile, 'utf8'));
    console.log(`\nStatistics:`);
    console.log(`  - Total cookies: ${state.cookies.length}`);
    console.log(`  - Origins: ${state.origins.length}`);
    
    const domains = [...new Set(state.cookies.map(c => c.domain))];
    console.log(`  - Unique domains: ${domains.length}`);
    console.log(`\nTop domains:`);
    domains.slice(0, 5).forEach(d => console.log(`  - ${d}`));
    
  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`);
    process.exit(1);
  }
}

exportStorageState().catch(console.error);
