# CI/CD demonstration (SCRUM-61)

PromptVault is deployed with continuous deployment from GitHub to Netlify:

- The Netlify project `prompt-valut` is connected to this repository.
- For every pull request, Netlify builds a **deploy preview** and runs its checks (header rules,
  redirect rules, changed pages), and posts the results on the pull request.
- When a pull request is merged into `main`, Netlify builds and publishes the **production** site,
  https://prompt-valut.netlify.app, using the settings in [`netlify.toml`](../../netlify.toml).
  No manual upload is needed.

## The demo (5 December 2026, 10:17 to 10:22 pm)

The change: one line in `client/src/pages/Home.jsx`, in the home page headline.

```diff
-            <span>Unlock the idea.</span>
+            <span>Unlock the idea(CI/CD Demo).</span>
```

| Step | What happened | Screenshot |
|---|---|---|
| 1 | The live home page **before** the update: "Unlock the idea." | `01-before-home-page.png` |
| 2 | The headline is edited in `Home.jsx` | `02-edit-home-page.png` |
| 3 | The change is committed to a **new branch**, `feature/CICD-Demo` (commit `1ec9f1d`) | `03-new-branch-commit.png` |
| 4 | A pull request is opened from `feature/CICD-Demo` into `main` | `04-open-pull-request.png` |
| 5 | PR #17: Netlify builds a deploy preview and all checks pass | `05-pull-request-checks.png` |
| 6 | PR #17 is **merged into `main`** (merge commit `8f7f861`) | `06-pull-request-merged.png` |
| 7 | Netlify deploys the merge to production automatically: **Published** at 10:22 pm | `07-netlify-deploy-published.png` |
| 8 | The live home page **after** refreshing: "Unlock the idea(CI/CD Demo)." | `08-after-home-page.png` |

From the merge to the updated live site took under a minute.

## Before and after

| Before | After |
|---|---|
| ![Home page before the update](screenshots/01-before-home-page.png) | ![Home page after the update](screenshots/08-after-home-page.png) |

The same pipeline published every other change in this release, for example
PR #12 (performance), PR #14 (Cypress tests and the sign-out fix) and PR #16 (cleanup script and health check).
