# Capital Partners Website

Marketing website for **Capital Partners**, a South African strategic trading group. The site is a single static page with inline CSS and JavaScript, deployed on GitHub Pages and mirrored to GitLab.

## Live Site

- GitHub Pages: <https://mustakeemlee.github.io/capital-partners-website/>
- Planned custom domain: <https://capitalpartners.co.za>
- Market Bias app: <https://market-bias-app.vercel.app/login>

## Tech Stack

- Single-file static site (`index.html`) with inline CSS/JS
- Google Fonts: Playfair Display and Inter
- Web3Forms for the lead capture form
- Market Bias status API for live instrument counts (with static fallback)
- Playwright for browser tests
- Node.js built-in test runner for external routing checks
- GitLab CI for testing; GitHub Actions mirrors `main` to GitLab

## Repository Layout

| Path | Purpose |
|---|---|
| `index.html` | Entire website: markup, styles, and behaviour |
| `tests/app.spec.js` | Playwright browser tests for UI and form behaviour |
| `tests/external-routing.test.js` | Live checks for external endpoints and CORS |
| `tests/static-server.js` | Local static server used by the Playwright config |
| `playwright.config.js` | Playwright test configuration |
| `.gitlab-ci.yml` | GitLab CI pipeline (`app-functionality` and `external-routing`) |
| `.github/workflows/mirror-to-gitlab.yml` | Mirrors GitHub `main` to GitLab `main` |
| `CLAUDE.md` | Architecture notes, design tokens, and production checklist |

## Local Development

There is no build step. Serve the repository root with either:

```bash
npm run serve
# or
python -m http.server 8080
```

Then open `http://127.0.0.1:4173` (or `http://localhost:8080`).

## Testing

Install dependencies once:

```bash
npm ci
```

Run the suites:

```bash
npm run test:app      # Playwright browser tests
npm run test:external # Live external routing checks
npm test              # Both suites
```

To reuse an installed Chrome locally instead of downloading Playwright browsers:

```bash
PLAYWRIGHT_CHANNEL=chrome npm run test:app
```

## CI/CD

- **GitLab CI** runs both test jobs on merge requests and on every push to the default branch. The `external-routing` job checks that the live Market Bias status API allows the site origin listed in `SITE_ORIGIN`.
- **GitHub Actions** mirrors pushes on `main` to GitLab `main` using the `GITLAB_TOKEN` secret (a GitLab personal access token with `write_repository` scope, or a deploy token plus `GITLAB_USERNAME`).

The Market Bias backend's `ALLOWED_ORIGINS` must include the current site origin:

```text
https://market-bias-app.vercel.app
https://mustakeemlee.github.io
```

When the site moves to the custom domain, add `https://capitalpartners.co.za` to `ALLOWED_ORIGINS` and update `SITE_ORIGIN` in `.gitlab-ci.yml` (or override it with a project CI/CD variable).

## Production Checklist

See [`CLAUDE.md`](CLAUDE.md) for outstanding launch tasks (Web3Forms key, WhatsApp/Instagram links, legal copy, and domain/hosting checks).

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md).

## License

Proprietary — all rights reserved. See [`LICENSE`](LICENSE).
