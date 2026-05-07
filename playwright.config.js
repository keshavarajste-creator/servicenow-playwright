// @ts-check

const { defineConfig } = require('@playwright/test');

require('dotenv').config({
  path: './config/qa.env'
});

module.exports = defineConfig({

  testDir: './tests',

  timeout: 60000,

  retries: 1,

  reporter: [
    ['html'],
    ['allure-playwright']
  ],

  use: {

    baseURL: process.env.BASE_URL,

    storageState: 'auth/auth.json',

    browserName: 'chromium',

    headless: false,

    screenshot: 'only-on-failure',

    video: 'retain-on-failure',

    trace: 'retain-on-failure'
  }
});