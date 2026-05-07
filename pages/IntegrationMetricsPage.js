const { expect } = require('@playwright/test');

class IntegrationMetricsPage {

    constructor(page) {

        this.page = page;
    }

  async openMetrics(requestNumber) {

        console.log(`Searching Integration Metrics for ${requestNumber}`);

        // Updated ServiceNow encoded query with correct field names and logic
        const query =
            `u_interface_nameLIKEOutbound_REQUEST_CLOSED` +
            `^u_request_payloadLIKE${requestNumber}`;

        // Build final URL
        const url =
            `${process.env.BASE_URL}` +
            `/x_ktsp_intx_integration_metrics_list.do` +
            `?sysparm_query=${query}`;

        console.log('Final URL:', url);

        // Open page
        await this.page.goto(url, {
            waitUntil: 'domcontentloaded'
        });

        // Wait for list/table
        await this.page.waitForTimeout(5000);

        console.log('Integration Metrics page opened');
}
    async openFirstRecord() {

        console.log('Looking for matching integration record');

        // Find all matching records
        const recordLinks = this.page.locator('a[href*="x_ktsp_intx_integration_metrics.do"]');
        const count = await recordLinks.count();
        console.log(`Found ${count} integration metric record(s)`);

        if (count === 0) {
            // Log page content for debugging
            const pageContent = await this.page.content();
            console.error('No integration metric records found. Page content:');
            console.error(pageContent);
            throw new Error('No integration metric records found on the page.');
        }

        const recordLink = recordLinks.first();
        await expect(recordLink).toBeVisible({
            timeout: 30000
        });

        console.log('Matching integration record found');

        // Extract href
        const href = await recordLink.getAttribute('href');

        console.log('Record href:', href);

        // Open directly
        await this.page.goto(
            `${process.env.BASE_URL}/${href}`
        );

        await this.page.waitForLoadState('networkidle');

        console.log('Integration record opened');
    }

    async extractETA() {

        console.log('Extracting ETA');

        const payloadField = this.page.getByRole('textbox', { name: /Request Payload/i });
        await expect(payloadField).toBeVisible({ timeout: 30000 });
        const payload = await payloadField.inputValue();
        const match = payload.match(/"eta"\s*:\s*"([^"]+)"/);
        if (match) {
            console.log('ETA Found:', match[1]);
            // Print the date
            console.log('ETA Date:', match[1]);
            return match[1];
        }
        console.log('ETA not found');
        return null;
    }
}

module.exports = { IntegrationMetricsPage };