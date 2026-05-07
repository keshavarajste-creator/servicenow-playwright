const { expect } = require('@playwright/test');

class SCTaskPage {

    constructor(page) {

        this.page = page;
    }

    async openTab(tabName) {

        await this.page.getByRole('tab', {
            name: new RegExp(tabName, 'i')
        }).click();
    }

    async setDropdown(label, value) {

        const field = this.page.getByLabel(label);

        await expect(field).toBeVisible();

        const current = await field.inputValue();

        if (!current.includes(value)) {

            await field.click();

            await this.page.getByText(value, {
                exact: true
            }).click();
        }
    }

    async validateAddress() {

        const city = await this.page
            .locator('input[name="sc_task.u_city"]')
            .inputValue();

        const country = await this.page
            .locator('#sys_display\\.sc_task\\.u_country_ref')
            .inputValue();

        const state = await this.page
            .locator('#sys_display\\.sc_task\\.u_state_ref')
            .inputValue();

        const zip = await this.page
            .locator('input[name="sc_task.u_zip"]')
            .inputValue();

        return !!(city && country && state && zip);
    }

    async checkAddressValidation() {

        const value = await this.page
            .locator('#sc_task\\.u_address_validation_passed')
            .getAttribute('value');

        if (value !== 'true') {

            await this.page
                .locator('label.checkbox-label[for="ni.sc_task.u_address_validation_passed"]')
                .click();
        }
    }

    async updateTask() {

        await this.page.locator('#sysverb_update').click();
    }

    async closeTask() {

        const btn = this.page.locator(
            'button:has-text("Close Task")'
        );

        if (await btn.isVisible()) {

            await btn.click();
        }
    }
}

module.exports = { SCTaskPage };