# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static marketing website for **Capital Partners**, a South African strategic trading group. The entire site lives in a single file: `index.html`.

## Running Locally

No build step. Open `index.html` directly in a browser, or serve it:

```
npx serve .
# or
python -m http.server 8080
```

## Architecture

Everything is in `index.html` — inline CSS, HTML, and JavaScript in a single file. Sections in order:

| Section | ID | Purpose |
|---|---|---|
| Navigation | `#mainNav` | Fixed top nav with scroll-opacity effect |
| Hero | `#hero` | Headline, CTA buttons, stat badges |
| About | `#about` | SVG chart visual + 4 pillars grid |
| Methodology | `#methodology` | 3-step process cards |
| Platform | `#platform` | Feature list + app mockup with live-bias instruments |
| Testimonials | `#testimonials` | 3 member quotes |
| Book a Call | `#book` | Lead capture form with `handleSubmit()` |
| Footer | — | Links, legal |

## Design System

CSS custom properties defined in `:root` — always use these tokens, never hardcode colours:

- `--gold` / `--gold-light` / `--gold-dim` — primary brand accent
- `--navy` / `--navy-2` / `--navy-3` / `--navy-card` — background layers (darkest to lightest)
- `--border` / `--border-mid` — gold-tinted borders at 18% and 35% opacity
- `--text-muted` / `--text-body` — secondary text colours
- `--transition` — shared `0.35s cubic-bezier` for all hover animations

Typography: `Playfair Display` (serif, headings/numbers) and `Inter` (sans-serif, body/UI). Both loaded from Google Fonts.

## JavaScript Behaviour

Four inline behaviours at the bottom of `index.html`:

1. **Nav scroll** — adds `.scrolled` class to `#mainNav` after 60px scroll
2. **Fade-in** — `IntersectionObserver` adds `.visible` to `.fade-in` elements at 12% threshold
3. **Mobile menu** — `#hamburger` toggles `.open` on `#mobileMenu` (full-screen overlay)
4. **Form submit** — `handleSubmit()` POSTs to Web3Forms API with 15s AbortController timeout; success swaps button to green; failure shows `#form-error`
5. **Legal modals** — `openModal(id)` / `closeModal(id)` toggle `.open` on `#modal-{privacy|terms|disclaimer}` with iOS-safe scroll lock

## Contact / Brand

- Email in footer: `info@capitalpartners.co.za`
- Domain implies South African market; testimonials reference Johannesburg, Cape Town, Durban
- Market Bias platform login: `https://market-bias-app.vercel.app/login` (linked from desktop nav, mobile menu, and `#platform`)

## Testing & CI

- `npm run test:app` — Playwright tests in `tests/app.spec.js` (browser UI, API interception, form routing). Locally use `PLAYWRIGHT_CHANNEL=chrome npm run test:app` to reuse installed Chrome.
- `npm run test:external` — live routing checks in `tests/external-routing.test.js` for the status API, login page, Web3Forms and Google Fonts; `SITE_ORIGIN` defaults to `https://capitalpartners.co.za`.
- `.gitlab-ci.yml` runs both jobs on merge requests and every push to the default branch (merged commits). The Market Bias backend's `ALLOWED_ORIGINS` must include `SITE_ORIGIN`.
- `.github/workflows/mirror-to-gitlab.yml` mirrors pushes to GitHub `main` to GitLab `main`; it uses GitHub Actions secret `GITLAB_TOKEN` (a free GitLab personal access token with `write_repository` scope, or a project deploy token) and optional `GITLAB_USERNAME` (required for deploy tokens; defaults to `oauth2`).

---

## Production Readiness Checklist

The following items must be completed before going live. The frontend code is in place; only configuration and business details need updating.

### 1. Web3Forms — Email Destination
The form currently uses the access key `210c86cc-7a4b-4105-a8a7-e1fe171734eb` which sends submissions to the email associated with that Web3Forms account.

**Action required:**
- Go to [web3forms.com](https://web3forms.com) and sign up / log in with the business email (e.g. `info@capitalpartners.co.za`)
- Generate a new access key from that account
- Replace the `value` of `<input type="hidden" name="access_key" ...>` in the `#book` form section of `index.html`
- Send a test submission to confirm the email lands correctly

### 2. WhatsApp — Real Business Number
The footer currently links to `https://wa.me/27714005671` (a test number).

**Action required:**
- Replace `27714005671` in the WhatsApp `<a href="https://wa.me/...">` with the real business number in international format (country code + number, no `+`, no spaces — e.g. `27820001234`)
- Remove the HTML comment above it: `<!-- PLACEHOLDER: replace ... -->`
- Once the WhatsApp number is confirmed live, remove the `<span class="footer-soon-tag">Soon</span>` badge from that list item

### 3. Instagram — Real Handle
The footer currently links to `https://instagram.com/capitalpartners` (a placeholder).

**Action required:**
- Replace `capitalpartners` in the Instagram `<a href="https://instagram.com/...">` with the real Instagram username
- Remove the HTML comment above it: `<!-- PLACEHOLDER: replace capitalpartners ... -->`
- Once the Instagram account is live, remove the `<span class="footer-soon-tag">Soon</span>` badge from that list item

### 4. Legal Modal Content
The three modals (`#modal-privacy`, `#modal-terms`, `#modal-disclaimer`) contain placeholder boilerplate text.

**Action required:**
- Have a South African legal professional review and replace the content in each modal with properly drafted documents appropriate for a trading advisory business
- Key document: the **Disclaimer** modal is especially important for regulatory compliance — it must clearly state that Capital Partners does not provide licensed financial advice (FSP licence requirements, FSCA regulations)

### 5. Domain & Hosting
- Update footer copyright year if needed
- Ensure the site is served over HTTPS (required for Web3Forms to work correctly in production)
- Add a `<meta name="robots">` tag if the site should not be indexed before launch

### 6. Remove "Soon" Badges When Live
Once WhatsApp and Instagram are active, remove the `<span class="footer-soon-tag">Soon</span>` elements from those two footer links.
