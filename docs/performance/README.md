# Performance check and improvement (SCRUM-47, SCRUM-59)

Tool: Lighthouse 12.8 (Chrome, headless), run against https://prompt-valut.netlify.app/.
Each check was run 3 times; the middle result is reported, because scores move a little between runs.

## Before (live site, 6 December 2026, commit 4cdb7f1)

| | Performance | Accessibility | Best Practices | SEO | First Contentful Paint | Largest Contentful Paint | Layout shift (CLS) |
|---|---|---|---|---|---|---|---|
| Mobile | 95 | 100 | 100 | 92 | 1.9 s | 2.0 s | 0.084 |
| Desktop | 98 | 100 | 100 | 92 | 0.8 s | 0.8 s | 0.041 |

Full reports: `lighthouse-before-mobile.html`, `lighthouse-before-desktop.html`.

What Lighthouse flagged:

1. **Render-blocking fonts.** `styles.css` loaded Google Fonts with `@import`, so the browser had to fetch the CSS, then Google's CSS, then the font files before it could paint (about 0.8 s of chained requests).
2. **Oversized logo.** `promptvault-logo.png` is 88 KB at 440×240, but it is shown at 88×48 (navbar) and 180×98 (home page). It is also PNG instead of a modern format.
3. **Logo without width and height.** The page moved down when the logo finished loading (most of the 0.084 layout shift).
4. **Unused JavaScript.** Every page was in one 220 KB bundle, including pages the visitor had not opened.
5. **`robots.txt` not valid** (the whole SEO deduction). The site had no robots.txt, so Netlify returned the React page for it.

## Changes

| Problem | Change | Files |
|---|---|---|
| 1 | Fonts are self-hosted from the Fontsource packages (Latin, variable weight, one file per font) instead of Google Fonts. | `client/src/styles.css`, `client/package.json` |
| 2 | WebP copies of the logo at the displayed size, with a 2x version for sharp screens: 2–10 KB each instead of 88 KB. | `client/src/assets/promptvault-logo-*.webp`, `Navbar.jsx`, `Home.jsx` |
| 3 | `width` and `height` on both logo images, so the browser reserves the space. | `Navbar.jsx`, `Home.jsx` |
| 4 | Pages other than Home are loaded with `React.lazy`, so each page downloads only when it is opened. | `client/src/App.jsx` |
| 5 | Added `client/public/robots.txt`. | `client/public/robots.txt` |
| — | Files in `/assets` have a content hash in their name, so they are cached for a year. | `netlify.toml` |

## Local comparison before merging

Both versions were built the same way as on Netlify (`VITE_API_BASE_URL=/api`), served with `vite preview` on the same machine, and used the live API. Middle of 3 runs:

| | Performance | SEO | First Contentful Paint | Largest Contentful Paint | Page weight |
|---|---|---|---|---|---|
| Mobile, before | 98 | 92 | 1.8 s | 2.3 s | 225 KiB |
| Mobile, after | 98 | 100 | 1.7 s | 2.1 s | 150 KiB |
| Desktop, before | 100 | 92 | 0.7 s | 0.7 s | 225 KiB |
| Desktop, after | 100 | 100 | 0.4 s | 0.4 s | 141 KiB |

The local server is on the same machine, so its times are shorter than the live site's. The live "after" results are added below once this change is deployed.

## After (live site, 6 December 2026, commit fd8295b, PR #12)

Same tool and method as the "before" check, run after Netlify deployed PR #12. Middle of 3 runs.

| | Performance | Accessibility | Best Practices | SEO | First Contentful Paint | Largest Contentful Paint | Layout shift (CLS) | Page weight |
|---|---|---|---|---|---|---|---|---|
| Mobile | 99 | 100 | 100 | 100 | 1.5 s | 1.5 s | 0.004 | 157 KiB |
| Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0.5 s | 0.002 | 148 KiB |

Full reports: `lighthouse-after-mobile.html`, `lighthouse-after-desktop.html`.

## Before and after

| | Before | After | Change |
|---|---|---|---|
| Performance, mobile | 95 | 99 | +4 |
| Performance, desktop | 98 | 100 | +2 |
| SEO | 92 | 100 | +8 |
| Largest Contentful Paint, mobile | 2.0 s | 1.5 s | 25% faster |
| First Contentful Paint, desktop | 0.8 s | 0.5 s | 38% faster |
| Layout shift (CLS), mobile | 0.084 | 0.004 | 95% less |
| Page weight | 232 KiB | 157 KiB | 32% smaller |
