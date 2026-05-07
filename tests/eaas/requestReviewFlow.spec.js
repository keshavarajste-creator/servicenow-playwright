const { test } = require('@playwright/test');

const { RITMPage } = require('../../pages/RITMPage');
const { SCTaskPage } = require('../../pages/SCTaskPage');
const { IntegrationMetricsPage } = require('../../pages/IntegrationMetricsPage');

test('EaaS Request Review Flow', async ({ page }) => {

    const requestNumber =
        process.env.REQUEST_NUMBER || 'REQ0071153';

    const ritmPage = new RITMPage(page);

    const scTaskPage = new SCTaskPage(page);

    const metricsPage = new IntegrationMetricsPage(page);

    // Open RITM
    await ritmPage.openRITMFromREQ(requestNumber);

    // Open Request Review Task
    await ritmPage.openTask(
    'Request review',
    requestNumber
);
    // EaaS updates
    await scTaskPage.openTab('EaaS');

    await scTaskPage.setDropdown(
        'Sourcing Factory',
        'Local DC'
    );

    // Address Validation
    await scTaskPage.openTab('Address Details');

    const validAddress =
        await scTaskPage.validateAddress();

    if (validAddress) {

        await scTaskPage.openTab('EaaS');

        await scTaskPage.checkAddressValidation();

        await scTaskPage.updateTask();
    }

    // Close Task
    await scTaskPage.closeTask();

    // Integration Metrics
    await metricsPage.openMetrics(requestNumber);

    await metricsPage.openFirstRecord();

    const eta = await metricsPage.extractETA();

    console.log('ETA:', eta);
});