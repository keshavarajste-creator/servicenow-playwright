const { test } = require('@playwright/test');
const { FrameHelper } = require('../../utils/FrameHelper');

test('Search RITM', async ({ page }) => {

    await page.goto('/');

    // Filter navigator
    await page.locator('#filter').fill('Requested Items');

    // Open Requested Items module
    await page.getByRole('link', {
        name: /^Requested Items/
    }).first().click();

    // Get ServiceNow iframe
    const frame = FrameHelper.getMainFrame(page);

    // Wait for search box
    const searchBox = frame.getByRole('searchbox', {
        name: 'Search'
    });

    await searchBox.waitFor({
        state: 'visible'
    });

    // Search RITM
    await searchBox.fill('RITM0074361');

    await searchBox.press('Enter');

    console.log('RITM searched successfully');
});