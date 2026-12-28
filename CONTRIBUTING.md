# Contributing

Thank you for helping maintain the Capital Partners website. This is a small, single-file static site, so keep changes focused and minimal.

## Getting Started

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Serve the site locally:

   ```bash
   npm run serve
   ```

3. Open `http://127.0.0.1:4173`.

## Making Changes

- The entire site lives in `index.html`. Edit only the sections relevant to your change.
- Use the CSS custom properties in `:root` (`--gold`, `--navy`, `--border`, `--transition`, etc.) instead of hardcoding colours or timings.
- Keep the page dependency-free beyond Google Fonts and the existing Vercel Analytics snippet.
- Update tests when behaviour, markup, or external endpoints change.
- Do not weaken tests to make a failing check pass. If an external endpoint or CORS configuration is wrong, fix the configuration or report it.

## Testing

Run both suites before opening a pull request:

```bash
npm test
```

Or run them separately:

```bash
PLAYWRIGHT_CHANNEL=chrome npm run test:app
npm run test:external
```

`npm run test:external` checks live endpoints. If it fails on CORS, confirm the site origin is listed in the Market Bias backend's `ALLOWED_ORIGINS`.

## Pull Requests and CI

- Create a branch from `main`, make your change, and open a pull request.
- Keep commit messages concise and in the imperative mood (for example, `fix: correct mobile nav breakpoint`).
- GitLab CI must pass the `app-functionality` and `external-routing` jobs before merging.
- Pushes to GitHub `main` are mirrored to GitLab `main` by GitHub Actions.

## Design and Project Notes

Architecture, design tokens, JavaScript behaviour, and the production readiness checklist are documented in [`CLAUDE.md`](CLAUDE.md).

## License

By contributing, you agree that your contributions become part of this proprietary repository and are subject to the terms in [`LICENSE`](LICENSE).
