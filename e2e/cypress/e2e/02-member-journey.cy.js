import { apiUrl } from "../support/e2e";

// The full life of a member, in order: sign up, create, read, update and delete a prompt,
// use the navigation, update the profile, sign out and in, and finally delete the account.
// The steps share one browser session, so each test continues where the last one stopped.
// Everything the test creates is deleted again, so the live database is left as it was.

const stamp = Date.now();
const member = {
  name: `Cypress Tester ${String(stamp).slice(-5)}`,
  email: `cypress.${stamp}@example.com`,
  password: `Cypress-${stamp}`,
};
const prompt = {
  title: `Cypress test prompt ${stamp}`,
  updatedTitle: `Cypress test prompt ${stamp} (edited)`,
  description: "Created by the Cypress end-to-end test. It is deleted at the end of the run.",
  category: "Coding",
  content: "Explain [topic] to a beginner in three short steps, with one example.",
  tags: "cypress, e2e",
};
let promptId;

describe("Member journey", { testIsolation: false }, () => {
  after(() => {
    // Safety net: if a step failed before the account was deleted, delete it here.
    cy.deleteAccountIfExists(member.email, member.password);
  });

  it("signs up for a new account", () => {
    cy.visit("/");
    cy.contains("header a", "Sign up").click();
    cy.location("pathname").should("eq", "/register");
    cy.contains("h1", "Create your account");
    cy.get('input[name="name"]').type(member.name);
    cy.get('input[name="email"]').type(member.email);
    cy.get('input[name="password"]').type(member.password, { log: false });
    cy.contains("button", "Create account").click();

    // Signed in and back on Explore, with the member navigation.
    cy.location("pathname").should("eq", "/");
    cy.get("header .user-name").should("have.text", member.name);
    cy.navLink("Users").should("be.visible");
    cy.navLink("Create prompt").should("be.visible");
    cy.navLink("My profile").should("be.visible");
    cy.get('header button[aria-label="Sign out"]').should("contain", "Sign out");
    cy.contains("header a", "Sign In").should("not.exist");
    cy.get(".prompt-card").should("have.length.greaterThan", 0);
    // Clicking the button scrolled the form; start the screenshot from the top of Explore.
    cy.scrollTo("top");
    cy.screenshot("10-member-signed-in-navigation");
  });

  it("creates a prompt", () => {
    cy.navLink("Create prompt").click().should("have.class", "active");
    cy.location("pathname").should("eq", "/create");
    cy.get('input[name="title"]').type(prompt.title);
    cy.get('textarea[name="description"]').type(prompt.description);
    cy.get('select[name="category"]').select(prompt.category);
    cy.get('textarea[name="content"]').type(prompt.content);
    cy.get('input[name="tags"]').type(prompt.tags);
    cy.screenshot("11-member-create-prompt-form");
    cy.contains("button", "Publish prompt").click();

    // The new prompt opens, and its author can edit or delete it.
    cy.location("pathname")
      .should("match", /^\/prompts\/[a-f0-9]{24}$/)
      .then((path) => {
        promptId = path.split("/").pop();
      });
    cy.contains("h1", prompt.title).should("be.visible");
    cy.contains(".byline", member.name);
    cy.contains(".tag-list", "#cypress");
    cy.contains("a", "Edit").should("be.visible");
    cy.contains("button", "Delete").should("be.visible");
    cy.screenshot("12-member-prompt-created");
  });

  it("edits the prompt", () => {
    cy.contains("a", "Edit").click();
    cy.location("pathname").should("eq", `/prompts/${promptId}/edit`);
    cy.contains("h1", "Edit prompt");
    cy.get('input[name="title"]').should("have.value", prompt.title).clear().type(prompt.updatedTitle);
    cy.contains("button", "Save changes").click();
    cy.location("pathname").should("eq", `/prompts/${promptId}`);
    cy.contains("h1", prompt.updatedTitle).should("be.visible");
    cy.screenshot("13-member-prompt-edited");
  });

  it("finds the prompt on Explore with the search box", () => {
    cy.navLink("Explore").click().should("have.class", "active");
    cy.get('input[placeholder^="Search prompts"]').type(String(stamp));
    cy.get(".prompt-card").should("have.length", 1);
    cy.contains(".prompt-card h3", prompt.updatedTitle).should("be.visible");
    cy.contains(".prompt-card", `By ${member.name}`);
  });

  it("shows the member's details and prompts on My Profile", () => {
    cy.navLink("My profile").click().should("have.class", "active");
    cy.location("pathname").should("eq", "/profile");
    cy.contains("h1", member.name);
    cy.get(".profile-details").should("contain", member.email);
    cy.get(".owned-prompt").should("have.length", 1).and("contain", prompt.updatedTitle);
    cy.screenshot("14-member-my-profile");
  });

  it("lists the member on the Users page and opens their page", () => {
    cy.navLink("Users").click().should("have.class", "active");
    cy.location("pathname").should("eq", "/users");
    cy.contains("h1", "People sharing what works");
    cy.contains(".member-card", member.name).should("contain", "1 prompt").click();
    cy.location("pathname").should("match", /^\/users\/[a-f0-9]{24}$/);
    cy.contains("h1", member.name);
    cy.contains(".result-count", "1 prompt");
    cy.contains(".prompt-card h3", prompt.updatedTitle).should("be.visible");
    cy.screenshot("15-member-users-page");
  });

  it("updates the account name", () => {
    const newName = `${member.name} Updated`;
    cy.navLink("My profile").click();
    cy.contains("a", "Account settings").click();
    cy.location("pathname").should("eq", "/account");
    cy.get('input[name="name"]').should("have.value", member.name).clear().type(newName);
    cy.contains("button", "Save changes").click();
    cy.contains(".alert.success", "Your profile has been updated.").should("be.visible");
    cy.get("header .user-name").should("have.text", newName);
    cy.screenshot("16-member-account-updated");
    member.name = newName;
  });

  it("deletes the prompt", () => {
    cy.on("window:confirm", (text) => {
      expect(text).to.contain("Delete this prompt?");
      return true;
    });
    cy.navLink("My profile").click();
    cy.contains(".owned-prompt", prompt.updatedTitle).contains("button", "Delete").click();
    cy.contains("h3", "You have not published any prompts").should("be.visible");
    // The API no longer has it either.
    cy.then(() =>
      cy.request({ url: apiUrl(`/prompts/${promptId}`), failOnStatusCode: false })
        .its("status")
        .should("eq", 404),
    );
    cy.screenshot("17-member-prompt-deleted");
  });

  it("signs out and signs back in", () => {
    cy.get('header button[aria-label="Sign out"]').click();
    cy.location("pathname").should("eq", "/");
    cy.contains("header a", "Sign In").should("be.visible");
    cy.navLink("My profile").should("not.exist");

    cy.contains("header a", "Sign In").click();
    cy.get('input[name="email"]').type(member.email);
    cy.get('input[name="password"]').type(member.password, { log: false });
    cy.contains("button", "Log in").click();
    cy.location("pathname").should("eq", "/");
    cy.get("header .user-name").should("have.text", member.name);
  });

  it("rejects a wrong password", () => {
    cy.get('header button[aria-label="Sign out"]').click();
    cy.visit("/login");
    cy.get('input[name="email"]').type(member.email);
    cy.get('input[name="password"]').type("wrong-password-123", { log: false });
    cy.contains("button", "Log in").click();
    cy.get('.alert.error[role="alert"]').should("be.visible");
    cy.location("pathname").should("eq", "/login");
    cy.screenshot("18-member-wrong-password");

    // Sign in properly for the last step.
    cy.get('input[name="password"]').clear().type(member.password, { log: false });
    cy.contains("button", "Log in").click();
    cy.get("header .user-name").should("have.text", member.name);
  });

  it("deletes the account", () => {
    cy.on("window:confirm", (text) => {
      expect(text).to.contain("Delete your account");
      return true;
    });
    cy.navLink("My profile").click();
    cy.contains("a", "Account settings").click();
    cy.get(".danger-card").within(() => {
      cy.get('input[type="password"]').type(member.password, { log: false });
      cy.contains("button", "Delete my account").click();
    });

    // Back on Explore as a visitor, and the account can no longer sign in.
    cy.location("pathname").should("eq", "/");
    cy.contains("header a", "Sign In").should("be.visible");
    cy.then(() =>
      cy.request({
        method: "POST",
        url: apiUrl("/auth/login"),
        body: { email: member.email, password: member.password },
        failOnStatusCode: false,
      })
        .its("status")
        .should("eq", 401),
    );
    cy.get(".prompt-card").should("have.length.greaterThan", 0);
    cy.screenshot("19-member-account-deleted");
  });
});
