import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    // The tests run against the deployed site by default.
    // To test another copy, e.g. a local one:
    //   npx cypress run --config baseUrl=http://localhost:5173 --expose API_URL=http://localhost:3000/api
    baseUrl: "https://prompt-valut.netlify.app",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: "cypress/support/e2e.js",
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
