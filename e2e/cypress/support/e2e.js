// Shared helpers for the PromptVault end-to-end tests.

// Screenshots show what is on screen. A full-page capture repeats the sticky navbar
// in every section it stitches together.
Cypress.Screenshot.defaults({ capture: "viewport" });

// The API lives on the same site under /api, unless API_URL is set (e.g. for a local server).
export function apiUrl(path) {
  const base = Cypress.expose("API_URL") || `${Cypress.config("baseUrl")}/api`;
  return `${base}${path}`;
}

// Deletes a test account through the API if it still exists.
// The member journey deletes its account through the page; this is the safety net
// that keeps the live database clean if a step fails before that point.
Cypress.Commands.add("deleteAccountIfExists", (email, password) => {
  cy.request({
    method: "POST",
    url: apiUrl("/auth/login"),
    body: { email, password },
    failOnStatusCode: false,
  }).then((login) => {
    if (login.status !== 200) return; // already deleted
    cy.request({
      method: "DELETE",
      url: apiUrl("/users/profile"),
      headers: { Authorization: `Bearer ${login.body.token}` },
      body: { password },
    });
  });
});

// The navbar link with the given accessible name (e.g. "Users", "My profile").
Cypress.Commands.add("navLink", (name) => cy.get(`header nav a[aria-label="${name}"]`));
