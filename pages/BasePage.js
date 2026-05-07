class BasePage {

    constructor(page) {

        this.page = page;
    }

    async open(url) {

        await this.page.goto(url);
    }

    async wait(seconds) {

        await this.page.waitForTimeout(seconds * 1000);
    }
}

module.exports = { BasePage };