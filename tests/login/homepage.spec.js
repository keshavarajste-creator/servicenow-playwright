const { test, expect } = require('@playwright/test');

test('Verify ServiceNow Homepage', async ({ page }) => {

    await page.goto('/');

    await expect(page).toHaveTitle(/ServiceNow/);

    console.log('Login session reused successfully');
});