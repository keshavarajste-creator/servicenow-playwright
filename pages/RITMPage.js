const { expect } = require('@playwright/test');

class RITMPage {

    constructor(page) {

        this.page = page;
    }

    async openRITMFromREQ(reqNumber) {

        console.log(`Opening RITM for ${reqNumber}`);

        // Open filtered RITM list
        await this.page.goto(
            `/sc_req_item_list.do?sysparm_query=request.number=${reqNumber}`
        );

        // Wait for table to load
        await this.page.waitForLoadState('networkidle');

        // Wait for first RITM link
        const ritmLink = this.page
            .locator('a[href*="sc_req_item.do"]')
            .first();

        await expect(ritmLink).toBeVisible({
            timeout: 30000
        });

        // Extract href
        const href = await ritmLink.getAttribute('href');

        console.log('RITM Link:', href);

        // Build full URL
        const fullUrl =
            `https://lenovoeaasstage.service-now.com/${href}`;

        // Open directly in form view
        await this.page.goto(fullUrl);

        // Wait for form page
        await this.page.waitForLoadState('networkidle');

        console.log('RITM form opened successfully');
    }

    async openTask(taskName, requestNumber) {

    console.log(`Opening SC Task: ${taskName}`);

    // Direct SC Task query
    const taskUrl =
        `/sc_task_list.do?sysparm_query=` +
        `request_item.request.number=${requestNumber}` +
        `^short_descriptionLIKE${taskName}`;

    await this.page.goto(taskUrl);

    // Wait for list load
    await this.page.waitForLoadState('networkidle');

    // Locate first task link
    const taskLink = this.page
        .locator('a[href*="sc_task.do"]')
        .first();

    await taskLink.waitFor({
        state: 'visible',
        timeout: 30000
    });

    console.log('SC Task found');

    // Extract href
    const href = await taskLink.getAttribute('href');

    console.log('Task href:', href);

    // Open directly
    await this.page.goto(
        `${process.env.BASE_URL}/${href}`
    );

    await this.page.waitForLoadState('networkidle');

    console.log('SC Task form opened');
}
}

module.exports = { RITMPage };