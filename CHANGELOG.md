# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

Nothing yet.

## [1.0.0] - 2026-12-28

### Added

- Market Bias **Member Login** buttons in the desktop nav, mobile menu, and platform section.
- Responsive mobile menu actions and tighter header/nav sizing across breakpoints.
- Playwright app test suite covering page structure, navigation, FAQ accordion, legal modals, booking form Web3Forms flows, Market Bias login links, and responsive header overflow.
- External routing checks for the Market Bias status API and CORS, Market Bias login page and auth bundle, Web3Forms, and Google Fonts.
- GitLab CI pipeline running app functionality and external routing jobs on merge requests and default-branch pushes.
- GitHub Actions workflow mirroring `main` to GitLab using a free GitLab personal access token or deploy token.
- Repository documentation: README, CONTRIBUTING, CHANGELOG, CITATION.cff, and proprietary LICENSE.

### Changed

- External routing checks target the live GitHub Pages origin (`https://mustakeemlee.github.io`) and allow longer Render cold starts.

### Removed

- Obsolete `docs/superpowers/` planning documents.
