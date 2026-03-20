require('dotenv').config() 
const path = require('path')
const { defineConfig } = require('@playwright/test')


module.exports = defineConfig({
  testDir: './tests',
  timeout: 10_000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: 'https://github.com',
    headless: true,
    viewport: { width: 1280, height: 720 },
    storageState: process.env.GITHUB_STORAGE_STATE,
  },
  reporter: [['list']],
})
