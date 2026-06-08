# Design: Capital Partners Website — Make It Work

**Date:** 2026-06-08  
**Scope:** Three functional gaps in `index.html` — contact form, mobile navigation, footer links  
**File changed:** `index.html` only (plus three new `<div>` modal blocks inside it)

---

## 1. Contact Form — Web3Forms Integration

### What changes
The existing `handleSubmit()` function is replaced with a real `fetch()` POST to the Web3Forms API. The form HTML gains two hidden fields and one honeypot field.

### Implementation details

**Hidden fields added inside `<form>`:**
```html
<input type="hidden" name="access_key" value="YOUR_WEB3FORMS_KEY" />
<input type="hidden" name="subject" value="New Consultation Request — Capital Partners" />
<input type="checkbox" name="botcheck" style="display:none" />
```

**New `handleSubmit()` logic:**
1. `e.preventDefault()`
2. Set button to "Sending…" + disabled state
3. `fetch('https://api.web3forms.com/submit', { method: 'POST', body: new FormData(form) })`
4. On success (`data.success === true`): swap button to green "✓ Request Received — We'll be in touch soon." (existing UX preserved)
5. On failure: swap button back to original text, show inline red error message beneath form: "Something went wrong — please email us at info@capitalpartners.co.za"

**Placeholder to replace:** `YOUR_WEB3FORMS_KEY` — user gets this from web3forms.com (free, no credit card).

**Spam:** Web3Forms honeypot field (`botcheck`) handles bot filtering automatically.

---

## 2. Mobile Navigation — Full-Screen Overlay

### Breakpoint
Activates at `max-width: 768px` (matches existing responsive breakpoint where `.nav-links { display: none }` is already set).

### Visual design
- Hamburger `☰` icon appears in top-right of nav bar on mobile (replaces the hidden links)
- Tapping opens a `position: fixed; inset: 0; z-index: 200` overlay
- Background: `rgba(8,8,16,0.98)` with `backdrop-filter: blur(16px)`
- Content: four nav links centred vertically in Playfair Display, large (24px), spaced generously
- Gold `✕` close button top-right
- Gold "Book a Call" button at bottom of link list
- Smooth open/close: CSS `opacity 0→1` + `pointer-events: none→auto`, `0.3s ease`

### State
A single boolean toggled by hamburger click and `✕` click. Clicking any nav link also closes the menu and scrolls to the section.

### New HTML
One `<div id="mobileMenu">` added after `<nav>`. All styling inline in the existing `<style>` block under a new `/* ─── MOBILE MENU ───` section.

### New JS (~25 lines)
```js
const mobileMenu = document.getElementById('mobileMenu');
const hamburger  = document.getElementById('hamburger');
hamburger.addEventListener('click', () => mobileMenu.classList.add('open'));
document.getElementById('mobileClose').addEventListener('click', () => mobileMenu.classList.remove('open'));
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));
```

---

## 3. Footer Links

### 3a. Resource links — "Coming Soon"

**Affected links:** Market Analysis, Trading Guides, Economic Calendar, News & Insights

**Change:** Convert `<a href="#">` to `<span class="footer-link-soon">`. Add `.footer-link-soon` CSS:
```css
.footer-link-soon {
  font-size: 13px; color: var(--text-muted);
  display: flex; align-items: center; gap: 6px; cursor: default;
}
.footer-link-soon::after {
  content: 'Soon'; font-size: 9px; font-weight: 600;
  letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--gold-dim); border: 1px solid var(--border);
  padding: 2px 6px; border-radius: 2px;
}
```

### 3b. WhatsApp link — Functional code, "Coming Soon" badge

**Link:** `https://wa.me/27000000000` (placeholder number `+27 00 000 0000`)  
**Opens:** WhatsApp chat directly in app or web  
**Display:** Anchor tag styled as footer link, with same "Soon" badge as above  
**To activate:** Replace `27000000000` with real number in international format (no `+`, no spaces)

```html
<a href="https://wa.me/27000000000" target="_blank" rel="noopener" class="footer-link-soon-anchor">
  WhatsApp Community <span class="footer-soon-tag">Soon</span>
</a>
```

### 3c. Instagram link — Functional code, "Coming Soon" badge

**Link:** `https://instagram.com/capitalpartners` (placeholder handle)  
**Display:** Same anchor + badge treatment as WhatsApp  
**To activate:** Replace `capitalpartners` with real Instagram username

### 3d. Legal modals — Privacy Policy, Terms of Service, Disclaimer

**Trigger:** Clicking footer legal links opens a modal instead of navigating

**Modal structure (shared):**
- `position: fixed; inset: 0; z-index: 300` backdrop (`rgba(0,0,0,0.7)`)
- Centred panel: `max-width: 680px`, `max-height: 80vh`, scrollable, navy background, gold border
- Header with title + `✕` close button
- Body with placeholder legal text (appropriate boilerplate for a South African trading advisory)
- Close on `✕` click or backdrop click

**Three modal divs** added to `index.html` (hidden by default):
- `#modal-privacy` — Privacy Policy
- `#modal-terms` — Terms of Service  
- `#modal-disclaimer` — Disclaimer (financial advice disclaimer, important for a trading group)

**Footer links become:**
```html
<a href="#" onclick="openModal('privacy'); return false;">Privacy Policy</a>
<a href="#" onclick="openModal('terms'); return false;">Terms of Service</a>
<a href="#" onclick="openModal('disclaimer'); return false;">Disclaimer</a>
```

**JS (~15 lines):**
```js
function openModal(id) {
  document.getElementById('modal-' + id).classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById('modal-' + id).classList.remove('open');
  document.body.style.overflow = '';
}
```

---

## Files Changed

| File | Change |
|------|--------|
| `index.html` | Form submission logic, mobile menu HTML+CSS+JS, footer link markup, 3 modal divs |

No new files. No build tools. No dependencies added.

---

## What the User Needs to Do After Implementation

1. **Web3Forms key:** Sign up at web3forms.com → get access key → replace `YOUR_WEB3FORMS_KEY` in `index.html`
2. **WhatsApp number:** Replace `27000000000` with real number
3. **Instagram handle:** Replace `capitalpartners` with real handle
