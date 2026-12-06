# End-to-end test evidence (SCRUM-58)

Cypress 16.5 in Chrome (headless), run on 6 December 2026 against the deployed site
https://prompt-valut.netlify.app, at commit 8b15b07 (PR #14).
The test code is in [`e2e/`](../../../e2e/README.md).

## Result

**18 of 18 tests passed** in 36 seconds.

| Spec | Tests | Passing | Failing |
|---|---|---|---|
| `01-visitor.cy.js` | 7 | 7 | 0 |
| `02-member-journey.cy.js` | 11 | 11 | 0 |

The full terminal output is in `cypress-run-output.txt`.

## Recordings

| Video | What it shows |
|---|---|
| `videos/01-visitor.cy.js.mp4` | Landing page, navigation, search, category filter, prompt detail, members-only pages, phone layout |
| `videos/02-member-journey.cy.js.mp4` | Sign up, create, edit, search and delete a prompt, My Profile, Users, account update, sign out and in, wrong password, delete account |

## Screenshots

| File | Step |
|---|---|
| `01-visitor-landing-page.png` | Landing page with the site name, team logo and prompt list |
| `02-visitor-search.png` | Search result |
| `03-visitor-category-filter.png` | Category filter |
| `04-visitor-prompt-detail.png` | Prompt detail as a visitor (no Edit or Delete) |
| `05-visitor-mobile.png` | Phone layout |
| `10-member-signed-in-navigation.png` | Navbar after sign up: Users, Create prompt, My profile, Sign out |
| `11-member-create-prompt-form.png` | Create prompt form, filled in |
| `12-member-prompt-created.png` | The new prompt, with Edit and Delete for its author |
| `13-member-prompt-edited.png` | The prompt after editing |
| `14-member-my-profile.png` | My Profile with the member's details and prompt |
| `15-member-users-page.png` | The member's public page, opened from Users |
| `16-member-account-updated.png` | Account settings after changing the name |
| `17-member-prompt-deleted.png` | My Profile after deleting the prompt |
| `18-member-wrong-password.png` | Sign In rejecting a wrong password |
| `19-member-account-deleted.png` | Back on Explore as a visitor after deleting the account |

The test account and prompt use made-up `@example.com` details and were deleted by the test,
so the live site has no test data left.

## Bug found and fixed

The first run of the member journey failed at "signs out and signs back in": signing out on
My Profile opened the Sign In page instead of Explore. The fix (`client/src/components/Navbar.jsx`,
PR #14) runs `signOut()` and `navigate("/")` in one `startTransition`, and the run above passes.
