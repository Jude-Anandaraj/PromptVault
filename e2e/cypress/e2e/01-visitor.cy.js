// What a visitor (not signed in) can see and do.
// These tests only read data, so they never change the live database.

describe("Visitor", () => {
  beforeEach(() => {
    cy.visit("/");
    // Wait until the prompt list has loaded from the API.
    cy.get(".prompt-card").should("have.length.greaterThan", 0);
  });

  it("shows the landing page with the site name, team logo and the list of prompts", () => {
    cy.title().should("contain", "PromptVault");
    cy.get("a.hero-brand img.hero-logo")
      .should("be.visible")
      .and(($img) => expect($img[0].naturalWidth, "logo image loaded").to.be.greaterThan(0));
    cy.contains("h1", "Find the prompt.").should("be.visible");
    cy.contains("h2", "Explore prompts").should("be.visible");
    cy.get(".prompt-card").then((cards) => {
      cy.get(".result-count").should("have.text", `${cards.length} prompts`);
    });
    cy.screenshot("01-visitor-landing-page");
  });

  it("shows the visitor navigation and marks the current page", () => {
    cy.navLink("Explore").should("have.class", "active");
    // Member-only links are hidden until the visitor signs in.
    cy.navLink("Users").should("not.exist");
    cy.navLink("My profile").should("not.exist");
    cy.navLink("Create prompt").should("not.exist");
    cy.contains("header a", "Sign In").should("have.attr", "href", "/login");
    cy.contains("header a", "Sign up").should("have.attr", "href", "/register");
  });

  it("searches the prompts", () => {
    // Search for the title of the first prompt on the page.
    cy.get(".prompt-card h3")
      .first()
      .invoke("text")
      .then((title) => {
        cy.get('input[placeholder^="Search prompts"]').type(title);
        cy.contains(".prompt-card h3", title).should("be.visible");
      });
    cy.screenshot("02-visitor-search");

    // A search with no match shows the empty state, and Reset filters clears it.
    cy.get('input[placeholder^="Search prompts"]').clear().type("zzqx no such prompt");
    cy.contains("h3", "No prompts found").should("be.visible");
    cy.contains("button", "Reset filters").click();
    cy.get('input[placeholder^="Search prompts"]').should("have.value", "");
    cy.get(".prompt-card").should("have.length.greaterThan", 0);
  });

  it("filters the prompts by category", () => {
    // Use the category of the first prompt, so there is at least one result.
    cy.get(".prompt-card .category-pill")
      .first()
      .invoke("text")
      .then((text) => {
        const category = text.trim();
        cy.contains("button.filter", category).click().should("have.class", "active");
        cy.get(".prompt-card .category-pill").each(($pill) => {
          expect($pill.text().trim()).to.equal(category);
        });
      });
    cy.screenshot("03-visitor-category-filter");
  });

  it("opens a prompt and shows its details", () => {
    cy.get(".prompt-card h3")
      .first()
      .invoke("text")
      .then((title) => {
        cy.get(".prompt-card").first().click();
        cy.location("pathname").should("match", /^\/prompts\/[a-f0-9]{24}$/);
        cy.contains("h1", title).should("be.visible");
      });
    cy.get("pre.prompt-content").should("not.be.empty");
    cy.contains("button", "Copy prompt").should("be.visible");
    // Only the author or an admin can edit or delete.
    cy.contains("a", "Edit").should("not.exist");
    cy.contains("button", "Delete").should("not.exist");
    cy.screenshot("04-visitor-prompt-detail");
    cy.contains("a", "Back to Explore").click();
    cy.location("pathname").should("eq", "/");
  });

  it("sends a visitor to Sign In when they open a members-only page", () => {
    for (const page of ["/create", "/profile", "/account"]) {
      cy.visit(page);
      cy.location("pathname").should("eq", "/login");
      cy.contains("h1", "Welcome back").should("be.visible");
    }
  });

  it("fits a phone screen without sideways scrolling", () => {
    cy.viewport("iphone-x");
    cy.get("header").should("be.visible");
    cy.contains("header a", "Sign up").should("be.visible");
    cy.document().then((doc) => {
      expect(doc.documentElement.scrollWidth, "page width").to.be.at.most(doc.documentElement.clientWidth);
    });
    cy.screenshot("05-visitor-mobile");
  });
});
