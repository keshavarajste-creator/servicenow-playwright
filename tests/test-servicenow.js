const { chromium } = require('playwright');

(async () => {

    // 🔹 CONFIG
    const SN_URL = 'https://lenovoeaasstage.service-now.com';

    // 👉 Pass request number from CMD
    const REQUEST_NUMBER = process.env.REQUEST_NUMBER || 'REQ0071153';

    const browser = await chromium.launch({
        headless: false,
        args: ['--start-maximized'],
        slowMo: 100
    });

    // ✅ Use saved session (no MFA)
    const context = await browser.newContext({
        storageState: 'auth.json',
        viewport: null
    });

    const page = await context.newPage();

    // 🚀 STEP 1: Open ServiceNow
    await page.goto(SN_URL);
    await page.waitForTimeout(5000);

    console.log("✅ Logged in");

    // 🚀 STEP 2: Open RITM list filtered by REQ
    await page.goto(`${SN_URL}/sc_req_item_list.do?sysparm_query=request.number=${REQUEST_NUMBER}`);
    await page.waitForTimeout(5000);

    console.log("🔍 Searching for RITM linked to:", REQUEST_NUMBER);

    // 🚀 STEP 3: Click correct RITM record
    // click "Open Record" button
    // STEP 3: Click RITM number (this opens preview panel)
    await page.locator('a[href*="sc_req_item.do"]').first().click();
    await page.waitForTimeout(3000);
    console.log("📄 Preview panel opened");

    // STEP 4: Click "Open Record" inside preview panel
    const openRecordBtn = page.locator('text=Open Record');

    await openRecordBtn.waitFor({ timeout: 10000 });
    await openRecordBtn.click();

    await page.waitForTimeout(5000);

    console.log("📄 Full RITM record opened");

    // 🚀 STEP 5: Find SC Task using Short Description

    try {
        console.log("🔍 Looking for SC Task with Short Description: Request review");

        // scroll down (important for ServiceNow lazy loading)
        for (let i = 0; i < 6; i++) {
            await page.mouse.wheel(0, 800);
            await page.waitForTimeout(1000);
        }

        // locate row containing "Request review"
        const row = page.locator('tr', {
            has: page.locator('text=Request review')
        }).first();

        if (await row.isVisible()) {
            console.log("✅ Request review task row found");

            // click the link inside that row (this opens SC Task)
            await row.locator('a').first().click();
            await page.waitForTimeout(3000);

            // handle preview panel if it opens
            const openBtn = page.getByText('Open Record');

            if (await openBtn.isVisible()) {
                await openBtn.click();
                await page.waitForTimeout(3000);
            }

            console.log("📄 SC Task opened successfully");
        } else {
            console.log("⚠️ Request review task not found");
        }

    } catch (e) {
        console.log("⚠️ Error in SC Task handling:", e.message);
    }
    try {
        console.log("🔍 Opening EaaS tab");

        await page.getByRole('tab', { name: /EaaS/i }).click();
        await page.waitForTimeout(3000);

    } catch (e) {
        console.log("⚠️ EaaS tab not found");
    }
    try {
        console.log("🔍 Checking Sourcing Factory");

        const sourcing = page.getByLabel(/Sourcing Factory/i);

        if (await sourcing.isVisible()) {
            const val = await sourcing.inputValue();

            if (!val.includes('Local DC')) {
                await sourcing.click();
                await page.getByText('Local DC').click();
                console.log("✅ Sourcing Factory set to Local DC");
            } else {
                console.log("✅ Already Local DC");
            }
        }

    } catch (e) {
        console.log("⚠️ Sourcing Factory not found");
    }
    try {
        console.log("🔍 Opening Address Details tab");

        await page.getByRole('tab', { name: /Address Details/i }).click();
        await page.waitForTimeout(3000);

    } catch (e) {
        console.log("⚠️ Address Details tab not found");
    }
    try {
        console.log("🔍 Checking RPS Validation");

        const rps = page.getByLabel(/Ship-to RPS Validation Result/i);

        if (await rps.isVisible()) {
            const val = await rps.inputValue();

            if (!val || !val.includes('No Match')) {
                await rps.click();
                await page.getByText('No Match').click();
                console.log("✅ RPS set to No Match");
            } else {
                console.log("✅ RPS already correct");
            }
        }

    } catch (e) {
        console.log("⚠️ RPS field not found");
    }
    let addressValid = false;

    try {
        console.log("🔍 Validating address fields");

        // wait for city (anchor field)
        await page.locator('input[name="sc_task.u_city"]').waitFor({ timeout: 10000 });

        const city = await page.locator('input[name="sc_task.u_city"]').inputValue();

        // ✅ Correct way for lookup fields (visible textbox)
        let country = '';
        let state = '';

        try {
            const countryField = page.locator('#sys_display\\.sc_task\\.u_country_ref');
            await countryField.waitFor({ timeout: 10000 });
            country = await countryField.inputValue();
        } catch (e) {
            console.log("⚠️ Country not found");
        }

        try {
            const stateField = page.locator('#sys_display\\.sc_task\\.u_state_ref');
            await stateField.waitFor({ timeout: 10000 });
            state = await stateField.inputValue();
        } catch (e) {
            console.log("⚠️ State not found");
        }

        // 🔥 flexible zip selector
        let zip = '';
        const zipField = page.locator(
            'input[name="sc_task.u_zip"], input[name="sc_task.u_postal_code"]'
        );

        if (await zipField.first().isVisible()) {
            zip = await zipField.first().inputValue();
        }

        console.log("City:", city);
        console.log("Country:", country);
        console.log("State:", state);
        console.log("Zip:", zip);

        if (city && country && state && zip) {
            addressValid = true;
            console.log("✅ Address fields valid");
        } else {
            console.log("⚠️ Address fields missing");
        }

    } catch (e) {
        console.log("⚠️ Address validation error:", e.message);
    }
    if (addressValid) {
        try {
            console.log("🔍 Navigating to EaaS tab");

            await page.getByRole('tab', { name: /EaaS/i }).click();
            await page.waitForTimeout(3000);

            console.log("🔍 Checking Address validation passed checkbox");

            // ✅ Visible checkbox label
            const checkbox = page.locator(
                'label.checkbox-label[for="ni.sc_task.u_address_validation_passed"]'
            );

            await checkbox.waitFor({ timeout: 10000 });

            // 🔥 Check current state using hidden input value
            const hiddenValue = await page
                .locator('#sc_task\\.u_address_validation_passed')
                .getAttribute('value');

            if (hiddenValue === 'true') {
                console.log("✅ Checkbox already selected → no action needed");
            } else {
                await checkbox.click();
                console.log("✅ Checkbox was false → now checked");
            }

            // ✅ Update form (common step)
            // capture current SC Task URL before update
            const currentUrl = page.url();

            await page.locator('#sysverb_update').click();

            console.log("💾 Update clicked");

            // wait for either reload OR redirect
            await page.waitForTimeout(5000);

            // 🔍 Check if we are still on SC Task page
            if (!page.url().includes('sc_task.do')) {
                console.log("↩️ Redirect detected → returning to SC Task");

                await page.goto(currentUrl);
                await page.waitForTimeout(5000);
            } else {
                console.log("✅ Stayed on same SC Task page");
            }
            // Scroll to top to find Close Task button
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.waitForTimeout(1500);

        } catch (e) {
            console.log("⚠️ Error in checkbox/update step:", e.message);
        }
    }
    // ================= CLOSE TASK =================
    let closed = false;

    try {
        console.log("🔍 Checking 'Close Task' button");

        const closeBtn = page.locator('button:has-text("Close Task"), button:has-text("Close")');

        if (await closeBtn.count() > 0) {
            await closeBtn.first().click();
            await page.waitForTimeout(5000);
            closed = true;
            console.log("✅ Close Task clicked");
        } else {
            console.log("ℹ️ Close Task not available");
        }

    } catch (e) {
        console.log("⚠️ Error while clicking Close Task:", e.message);
    }


    // ================= OPEN INTEGRATION METRICS =================
    try {
        console.log("🔄 Resetting ServiceNow UI");

        await page.goto(`${SN_URL}/nav_to.do?uri=home.do`);
        await page.waitForTimeout(5000);

        console.log("🔍 Opening Integration Metrics");

        const query = `request_payloadLIKE${REQUEST_NUMBER}^interface_name=EaaS%20-%20Standard%20Outbound_REQUEST_CLOSED`;

        await page.goto(
            `${SN_URL}/now/nav/ui/classic/params/target/x_ktsp_intx_integration_metrics_list.do?sysparm_query=${query}`
        );

        await page.waitForTimeout(5000);

        console.log("✅ Integration Metrics opened");

    } catch (e) {
        console.log("⚠️ Error opening Integration Metrics:", e.message);
    }


    // ================= HANDLE TABLE =================
    try {
        const frame = page.frameLocator('#gsft_main');

        await frame.locator('table tbody tr').first().waitFor({ timeout: 15000 });

        console.log("✅ Integration record found");

        await frame.locator('table tbody tr td a').first().click();
        await page.waitForTimeout(5000);

        console.log("📄 Integration record opened");

    } catch (e) {
        console.log("⚠️ No integration records found:", e.message);
    }


    // ================= EXTRACT ETA =================
    try {
        const payload = await page.locator('textarea[name="request_payload"]').inputValue();

        const match = payload.match(/"eta"\s*:\s*"([^"]+)"/);

        if (match) {
            console.log("📅 ETA:", match[1]);
        } else {
            console.log("⚠️ ETA not found");
        }

    } catch (e) {
        console.log("⚠️ Error extracting ETA:", e.message);
    }
    console.log("🎉 Automation completed for:", REQUEST_NUMBER);

    await browser.close();

})();