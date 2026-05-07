const { test } = require('@playwright/test');

test('Authenticate', async ({ page }) => {

    // Increase timeout to 2 minutes
    test.setTimeout(120000);

    await page.goto('https://lenovoeaasstage.service-now.com/');

    console.log('Complete login and MFA manually');

    // Wait for manual login
    await page.waitForTimeout(90000);

    // Save authenticated session
    await page.context().storageState({
        path: 'auth/auth.json'
    });

    console.log('Authentication saved successfully');
});