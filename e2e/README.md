# End-to-end tests (Cypress)

These tests open PromptVault in a real browser and use it the way a person would:
they click links, fill in forms and check what appears on the page.
By default they run against the deployed site, https://prompt-valut.netlify.app.

## Running the tests

Requirements: Node.js 22 or newer, and Google Chrome.

```bash
cd e2e
npm install          # the first install also downloads the Cypress app (about 200 MB)
npm run e2e          # runs every test in Chrome without a window and records a video
npm run e2e:open     # opens the Cypress window, to watch the tests and pick one to run
```

If Chrome is not installed, `npm run e2e:electron` uses the browser built into Cypress,
and `npx cypress run --browser edge` uses Microsoft Edge.

To test a copy running on your own computer instead of the deployed site
(client on port 5173, API on port 3000):

```bash
npx cypress run --browser chrome --config baseUrl=http://localhost:5173 --expose API_URL=http://localhost:3000/api
```

## What is tested

| File | Tests |
|---|---|
| `cypress/e2e/01-visitor.cy.js` | Landing page with the site name, team logo and prompt list; visitor navigation and the highlighted current page; search; category filter; prompt detail; members-only pages send visitors to Sign In; the page fits a phone screen. |
| `cypress/e2e/02-member-journey.cy.js` | Sign up → member navigation (Users, Create prompt, My profile, Sign out) → create a prompt → edit it → find it with search → My Profile → Users page and member page → update the account name → delete the prompt → sign out and sign in → wrong password is rejected → delete the account. |

The member journey creates a new account with a unique `@example.com` email, and deletes the
prompt and the account again at the end. If a step fails before that, the `after` hook deletes
the account through the API, so a run never leaves test data on the live site.

The visitor tests only read data.

## Output

Each run writes these files (they are not committed):

- `cypress/videos/`: one video per test file
- `cypress/screenshots/`: the named screenshots taken during the tests, plus a screenshot of any failure

The recording and screenshots used as project evidence are in `docs/testing/cypress/`.

## Bug found by these tests

Signing out from a members-only page (for example My Profile) opened the Sign In page instead of
Explore. React Router runs `navigate()` as a transition, so it happened after `signOut()`, and the
page redirected to Sign In first. Fixed in `client/src/components/Navbar.jsx` by running both in
one `startTransition`.
