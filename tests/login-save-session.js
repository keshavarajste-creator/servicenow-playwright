const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

    await page.goto('https://lenovoeaasstage.service-now.com/',
        {
            timeout: 60000, waitUntil: 'load'
        });

  console.log("👉 Please login manually and complete MFA...");

  // Wait for you to login manually (1 minute)
  await page.waitForTimeout(60000);

  // Save session
  await context.storageState({ path: 'auth.json' });

  console.log("✅ Session saved successfully!");

  await browser.close();
})();