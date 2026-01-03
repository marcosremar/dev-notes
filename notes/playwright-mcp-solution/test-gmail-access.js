const { chromium } = require('playwright');

async function testGmailAccess() {
  console.log('🧪 Testing Gmail access with storage-state...\n');
  
  try {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      storageState: process.env.HOME + '/.playwright-storage-state.json'
    });
    
    console.log('✓ Browser context created');
    
    const page = await context.newPage();
    console.log('✓ New page opened');
    
    console.log('🌐 Navigating to Gmail...');
    await page.goto('https://mail.google.com/mail/u/0/#inbox', { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 
    });
    
    console.log('✓ Page loaded');
    
    // Wait for page to fully load
    await page.waitForTimeout(3000);
    
    const title = await page.title();
    console.log(`\n📄 Page title: ${title}`);
    
    const url = page.url();
    console.log(`🔗 Current URL: ${url}`);
    
    // Check cookies
    const cookies = await context.cookies();
    const googleCookies = cookies.filter(c => c.domain.includes('google'));
    console.log(`\n🍪 Google cookies loaded: ${googleCookies.length}`);
    
    // Verify login status
    const isLoggedIn = title.includes('Gmail') && !url.includes('accounts.google.com');
    
    if (isLoggedIn) {
      console.log('\n✅ SUCCESS: Logged into Gmail!');
      
      // Extract email from title (format: "Inbox (123) - email@gmail.com - Gmail")
      const emailMatch = title.match(/- ([\w.]+@gmail\.com) -/);
      if (emailMatch) {
        console.log(`📧 Account: ${emailMatch[1]}`);
      }
      
      // Extract unread count
      const unreadMatch = title.match(/Inbox \((\d+,?\d*)\)/);
      if (unreadMatch) {
        console.log(`📬 Unread emails: ${unreadMatch[1]}`);
      }
    } else {
      console.log('\n⚠️  WARNING: Not logged in');
      console.log('   You may need to re-export cookies');
    }
    
    // Take screenshot
    const screenshotPath = '/tmp/gmail-test.png';
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`\n📸 Screenshot saved to: ${screenshotPath}`);
    
    await browser.close();
    console.log('\n✓ Browser closed');
    
  } catch (error) {
    console.error(`\n❌ ERROR: ${error.message}`);
    process.exit(1);
  }
}

testGmailAccess().catch(console.error);
