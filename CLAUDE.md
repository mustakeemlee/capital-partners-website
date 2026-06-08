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

Three inline behaviours at the bottom of `index.html`:

1. **Nav scroll** — adds `.scrolled` class to `#mainNav` after 60px scroll
2. **Fade-in** — `IntersectionObserver` adds `.visible` to `.fade-in` elements at 12% threshold
3. **Form submit** — `handleSubmit()` prevents default, swaps button to a success state (no backend integration yet)

## Contact / Brand

- Email in footer: `info@capitalpartners.co.za`
- Domain implies South African market; testimonials reference Johannesburg, Cape Town, Durban
