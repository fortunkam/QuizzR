const { defineConfig, devices } = require('@playwright/test');

const baseURL = 'http://127.0.0.1:5187';

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : {},
  },
  webServer: {
    command: 'dotnet run --project ../QuizExperiment.Admin/Server/QuizExperiment.Admin.Server.csproj --artifacts-path ./artifacts --no-launch-profile --urls http://127.0.0.1:5187',
    env: { ASPNETCORE_ENVIRONMENT: 'Development' },
    url: baseURL,
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
