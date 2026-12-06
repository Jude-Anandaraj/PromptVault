import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    // The tests run against the deployed site by default.
    // To test another copy, e.g. a local one:
    //   npx cypress run --config baseUrl=http://localhost:5173 --expose API_URL=http://localhost:3000/api
    baseUrl: "https://prompt-valut.netlify.app",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: "cypress/support/e2e.js",
    setupNodeEvents(on) {
      // Headless browsers start with a small window (1280x720), smaller than the 1280x800 page,
      // so screenshots and videos would show scrollbars. Use a full HD window instead.
      on("before:browser:launch", (browser, launchOptions) => {
        if (browser.family === "chromium" && browser.isHeadless) {
          launchOptions.args.push("--window-size=1920,1080");
        }
        if (browser.name === "electron" && browser.isHeadless) {
          launchOptions.preferences.width = 1920;
          launchOptions.preferences.height = 1080;
        }
        return launchOptions;
      });
    },
  },
  viewportWidth: 1280,
  viewportHeight: 800,
  // The API runs as a Netlify Function, and the first request after a quiet
  // period can take a few seconds while it starts, so allow extra time.
  defaultCommandTimeout: 15000,
  requestTimeout: 20000,
  // Record a video of every spec, so the run can be watched afterwards.
  video: true,
  // Do not retry failed tests: a pass should mean the step worked the first time.
  retries: 0,
});
