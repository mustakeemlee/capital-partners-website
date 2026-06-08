# Make It Work — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire up the contact form (Web3Forms), add a full-screen mobile nav overlay, and fix all broken footer links (coming-soon badges, WhatsApp/Instagram placeholders, legal modals) — all inside `index.html`.

**Architecture:** Single static HTML file — no build step, no dependencies. CSS goes in the existing `<style>` block in `<head>`. New HTML blocks go just before `</body>`. JS additions go in the existing `<script>` block at the bottom. Each task is self-contained and verifiable by opening `index.html` in a browser.

**Tech Stack:** Vanilla HTML, CSS, JS. Web3Forms API (free, no backend).

---

## Task 1: Web3Forms Contact Form

**Files:**
- Modify: `index.html` — form HTML (~line 996) and `handleSubmit()` function (~line 1094)

### Step 1.1 — Add hidden fields and honeypot to the form

Find the opening `<form class="book-form" onsubmit="handleSubmit(event)">` tag (around line 996) and insert these three lines immediately after it:

```html
<form class="book-form" onsubmit="handleSubmit(event)">
  <input type="hidden" name="access_key" value="YOUR_WEB3FORMS_KEY" />
  <input type="hidden" name="subject" value="New Consultation Request — Capital Partners" />
  <input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off" />
```

- [ ] Make this edit in `index.html`.

### Step 1.2 — Add error message element below the submit button

Find `<p class="book-note">No obligation...` (after the submit button, around line 1012) and insert the error paragraph before it:

```html
        <p id="form-error" style="display:none;color:#ff453a;font-size:13px;text-align:center;margin-top:8px;">
          Something went wrong — please email us at <a href="mailto:info@capitalpartners.co.za" style="color:var(--gold);">info@capitalpartners.co.za</a>
        </p>
        <p class="book-note">No obligation. We respond within 24 hours. Your information is never shared.</p>
```

- [ ] Make this edit in `index.html`.

### Step 1.3 — Replace `handleSubmit()` with async Web3Forms version

In the `<script>` block at the bottom, find and replace the existing `handleSubmit` function:

**Remove this:**
```js
    function handleSubmit(e) {
      e.preventDefault();
      const btn = e.target.querySelector('.book-submit');
      btn.textContent = '✓ Request Received — We\'ll be in touch soon.';
      btn.style.background = 'linear-gradient(135deg, #1d6a35, #34c759)';
      btn.style.color = '#fff';
      btn.disabled = true;
    }
```

**Replace with this:**
```js
    async function handleSubmit(e) {
      e.preventDefault();
      const form = e.target;
      const btn  = form.querySelector('.book-submit');
      const errorEl = document.getElementById('form-error');
      const originalText = btn.textContent;

      btn.textContent = 'Sending…';
      btn.disabled = true;
      errorEl.style.display = 'none';

      try {
        const res  = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: new FormData(form) });
        const data = await res.json();
        if (data.success) {
          btn.textContent = '✓ Request Received — We\'ll be in touch soon.';
          btn.style.background = 'linear-gradient(135deg, #1d6a35, #34c759)';
          btn.style.color = '#fff';
        } else {
          throw new Error(data.message || 'Submission failed');
        }
      } catch {
        btn.textContent = originalText;
        btn.disabled = false;
        errorEl.style.display = 'block';
      }
    }
```

- [ ] Make this edit in `index.html`.

### Step 1.4 — Verify in browser

- [ ] Open `index.html` in a browser and scroll to the "Book a Consultation" section.
- [ ] Submit the form without filling required fields — browser validation should block it.
- [ ] Fill all required fields and submit. Because `YOUR_WEB3FORMS_KEY` is a placeholder, the API will return a failure — confirm the red error message appears and the button resets.
- [ ] Check the browser console — no JS errors.

### Step 1.5 — Commit

```bash
git add index.html
git commit -m "feat: wire contact form to Web3Forms API"
```

- [ ] Run the commit.

---

## Task 2: Mobile Navigation — Full-Screen Overlay

**Files:**
- Modify: `index.html` — `<style>` block, `<nav>` element, new `<div id="mobileMenu">` after `</nav>`, `<script>` block

### Step 2.1 — Add CSS for hamburger and mobile menu

In the `<style>` block, find the `/* ─── RESPONSIVE ───` comment and insert a new section **before** it:

```css
    /* ─── HAMBURGER ────────────────────────────────────────────────── */
    .hamburger {
      display: none;
      background: none; border: none; cursor: pointer;
      color: var(--gold); font-size: 24px; padding: 4px 8px;
      line-height: 1;
    }
    @media (max-width: 768px) {
      .hamburger { display: block; }
    }

    /* ─── MOBILE MENU ───────────────────────────────────────────────── */
    .mobile-menu {
      position: fixed; inset: 0; z-index: 200;
      background: rgba(8,8,16,0.98);
      backdrop-filter: blur(16px);
      display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 48px;
      opacity: 0; pointer-events: none;
      transition: opacity 0.3s ease;
    }
    .mobile-menu.open { opacity: 1; pointer-events: auto; }
    .mobile-close {
      position: absolute; top: 24px; right: 32px;
      background: none; border: none; cursor: pointer;
      color: var(--gold); font-size: 26px; line-height: 1;
      transition: opacity var(--transition);
    }
    .mobile-close:hover { opacity: 0.7; }
    .mobile-nav-links {
      display: flex; flex-direction: column; align-items: center; gap: 36px;
    }
    .mobile-nav-links a {
      font-family: 'Playfair Display', serif;
      font-size: 28px; font-weight: 600; color: #fff;
      letter-spacing: 0.04em; transition: color var(--transition);
    }
    .mobile-nav-links a:hover { color: var(--gold-light); }
    .mobile-book-btn { font-size: 13px !important; }
```

- [ ] Make this edit in `index.html`.

### Step 2.2 — Add hamburger button to the nav

Find the `<div class="nav-cta">` block inside `<nav>` and add the hamburger button after it (still inside `<div class="nav-inner">`):

```html
      <div class="nav-cta">
        <a href="#book" class="btn btn-outline" style="padding:10px 24px;font-size:11px;">Book a Call</a>
      </div>
      <button class="hamburger" id="hamburger" aria-label="Open menu">&#9776;</button>
```

- [ ] Make this edit in `index.html`.

### Step 2.3 — Add mobile menu overlay HTML

Find the closing `</nav>` tag and insert the overlay div immediately after it:

```html
  </nav>

  <!-- ─── MOBILE MENU OVERLAY ──────────────────────────────────── -->
  <div class="mobile-menu" id="mobileMenu" role="dialog" aria-modal="true" aria-label="Navigation menu">
    <button class="mobile-close" id="mobileClose" aria-label="Close menu">&#10005;</button>
    <nav class="mobile-nav-links">
      <a href="#about">About</a>
      <a href="#methodology">Methodology</a>
      <a href="#platform">Platform</a>
      <a href="#testimonials">Members</a>
    </nav>
    <a href="#book" class="btn btn-gold mobile-book-btn">Book a Call</a>
  </div>
```

- [ ] Make this edit in `index.html`.

### Step 2.4 — Add mobile menu JS

In the `<script>` block, add after the smooth-scroll block and before `handleSubmit`:

```js
    // Mobile menu
    const mobileMenu  = document.getElementById('mobileMenu');
    const hamburger   = document.getElementById('hamburger');
    hamburger.addEventListener('click', () => mobileMenu.classList.add('open'));
    document.getElementById('mobileClose').addEventListener('click', () => mobileMenu.classList.remove('open'));
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => mobileMenu.classList.remove('open'));
    });
```

- [ ] Make this edit in `index.html`.

### Step 2.5 — Verify in browser

- [ ] Open `index.html` in a browser. On a desktop, confirm no hamburger icon is visible and nav looks unchanged.
- [ ] Open DevTools and set viewport to 375px wide (or resize window to mobile width).
- [ ] Confirm nav links disappear and `☰` hamburger appears top-right.
- [ ] Tap `☰` — full-screen overlay fades in with four nav links and "Book a Call" button.
- [ ] Tap `✕` — overlay fades out.
- [ ] Tap a nav link — overlay closes and page scrolls to the correct section.
- [ ] Tap "Book a Call" — overlay closes and page scrolls to the form.

### Step 2.6 — Commit

```bash
git add index.html
git commit -m "feat: add full-screen mobile navigation overlay"
```

- [ ] Run the commit.

---

## Task 3: Footer — Coming-Soon CSS and Resource Links

**Files:**
- Modify: `index.html` — `<style>` block and the Resources footer column HTML

### Step 3.1 — Add coming-soon CSS

In the `<style>` block, add after the `.footer-legal` rule:

```css
    /* ─── COMING SOON ───────────────────────────────────────────────── */
    .footer-link-soon {
      font-size: 13px; color: var(--text-muted);
      display: flex; align-items: center; gap: 6px; cursor: default;
    }
    .footer-soon-tag {
      font-size: 9px; font-weight: 600;
      letter-spacing: 0.12em; text-transform: uppercase;
      color: var(--gold-dim); border: 1px solid var(--border);
      padding: 2px 6px; border-radius: 2px; flex-shrink: 0;
    }
    .footer-link-social {
      font-size: 13px; color: var(--text-muted);
      display: flex; align-items: center; gap: 6px;
      transition: color var(--transition);
    }
    .footer-link-social:hover { color: var(--text-body); }
```

- [ ] Make this edit in `index.html`.

### Step 3.2 — Convert resource links to coming-soon spans

Find the Resources footer column. It currently reads:

```html
        <div>
          <div class="footer-col-title">Resources</div>
          <ul class="footer-links">
            <li><a href="#">Market Analysis</a></li>
            <li><a href="#">Trading Guides</a></li>
            <li><a href="#">Economic Calendar</a></li>
            <li><a href="#">News &amp; Insights</a></li>
          </ul>
        </div>
```

Replace the four `<li>` items with coming-soon spans:

```html
        <div>
          <div class="footer-col-title">Resources</div>
          <ul class="footer-links">
            <li><span class="footer-link-soon">Market Analysis <span class="footer-soon-tag">Soon</span></span></li>
            <li><span class="footer-link-soon">Trading Guides <span class="footer-soon-tag">Soon</span></span></li>
            <li><span class="footer-link-soon">Economic Calendar <span class="footer-soon-tag">Soon</span></span></li>
            <li><span class="footer-link-soon">News &amp; Insights <span class="footer-soon-tag">Soon</span></span></li>
          </ul>
        </div>
```

- [ ] Make this edit in `index.html`.

### Step 3.3 — Verify in browser

- [ ] Open `index.html` and scroll to the footer.
- [ ] Confirm all four resource links show a gold "Soon" badge and are not clickable (cursor stays default, nothing happens on click).

### Step 3.4 — Commit

```bash
git add index.html
git commit -m "feat: add coming-soon badges to footer resource links"
```

- [ ] Run the commit.

---

## Task 4: Footer — WhatsApp and Instagram Links

**Files:**
- Modify: `index.html` — Connect footer column HTML

### Step 4.1 — Replace WhatsApp and Instagram links

Find the Connect footer column. It currently reads:

```html
        <div>
          <div class="footer-col-title">Connect</div>
          <ul class="footer-links">
            <li><a href="#book">Book a Consultation</a></li>
            <li><a href="mailto:info@capitalpartners.co.za">Contact Us</a></li>
            <li><a href="#">WhatsApp Community</a></li>
            <li><a href="#">Instagram</a></li>
          </ul>
        </div>
```

Replace the WhatsApp and Instagram `<li>` items:

```html
        <div>
          <div class="footer-col-title">Connect</div>
          <ul class="footer-links">
            <li><a href="#book">Book a Consultation</a></li>
            <li><a href="mailto:info@capitalpartners.co.za">Contact Us</a></li>
            <li>
              <!-- PLACEHOLDER: replace 27000000000 with real number (international format, no + or spaces) -->
              <a href="https://wa.me/27000000000" target="_blank" rel="noopener" class="footer-link-social">
                WhatsApp <span class="footer-soon-tag">Soon</span>
              </a>
            </li>
            <li>
              <!-- PLACEHOLDER: replace capitalpartners with real Instagram handle -->
              <a href="https://instagram.com/capitalpartners" target="_blank" rel="noopener" class="footer-link-social">
                Instagram <span class="footer-soon-tag">Soon</span>
              </a>
            </li>
          </ul>
        </div>
```

- [ ] Make this edit in `index.html`.

### Step 4.2 — Verify in browser

- [ ] Open `index.html` and scroll to the Connect column in the footer.
- [ ] Confirm WhatsApp and Instagram show the "Soon" badge.
- [ ] Right-click the WhatsApp link → "Copy link address" — confirm it shows `https://wa.me/27000000000`.
- [ ] Right-click the Instagram link → "Copy link address" — confirm it shows `https://instagram.com/capitalpartners`.

### Step 4.3 — Commit

```bash
git add index.html
git commit -m "feat: add functional WhatsApp and Instagram links with soon badges"
```

- [ ] Run the commit.

---

## Task 5: Legal Modals — Privacy, Terms, Disclaimer

**Files:**
- Modify: `index.html` — `<style>` block, modal HTML before `</body>`, footer legal links, `<script>` block

### Step 5.1 — Add modal CSS

In the `<style>` block, add after the `.footer-soon-tag` rules (from Task 3):

```css
    /* ─── MODALS ────────────────────────────────────────────────────── */
    .modal-backdrop {
      position: fixed; inset: 0; z-index: 300;
      background: rgba(0,0,0,0.75);
      display: flex; align-items: center; justify-content: center;
      padding: 24px;
      opacity: 0; pointer-events: none;
      transition: opacity 0.3s ease;
    }
    .modal-backdrop.open { opacity: 1; pointer-events: auto; }
    .modal-panel {
      background: var(--navy-2); border: 1px solid var(--border-mid);
      border-radius: var(--radius-lg);
      width: 100%; max-width: 680px; max-height: 80vh;
      display: flex; flex-direction: column; overflow: hidden;
    }
    .modal-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 24px 28px; border-bottom: 1px solid var(--border); flex-shrink: 0;
    }
    .modal-title {
      font-family: 'Playfair Display', serif;
      font-size: 22px; font-weight: 700; color: #fff;
    }
    .modal-close {
      background: none; border: none; cursor: pointer;
      color: var(--text-muted); font-size: 20px; line-height: 1;
      transition: color var(--transition);
    }
    .modal-close:hover { color: var(--gold); }
    .modal-body {
      padding: 28px; overflow-y: auto;
      color: var(--text-body); font-size: 14px; line-height: 1.8;
    }
    .modal-body h4 {
      font-family: 'Playfair Display', serif;
      font-size: 16px; color: #fff; margin: 20px 0 8px;
    }
    .modal-body p { margin-bottom: 12px; }
    .modal-body a { color: var(--gold); }
    .modal-body strong { color: #fff; }
```

- [ ] Make this edit in `index.html`.

### Step 5.2 — Add three modal HTML blocks before `</body>`

Find `</body>` and insert all three modals immediately before it:

```html
  <!-- ─── LEGAL MODALS ──────────────────────────────────────────── -->

  <!-- Privacy Policy -->
  <div class="modal-backdrop" id="modal-privacy" onclick="closeModal('privacy')">
    <div class="modal-panel" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3 class="modal-title">Privacy Policy</h3>
        <button class="modal-close" onclick="closeModal('privacy')" aria-label="Close">&#10005;</button>
      </div>
      <div class="modal-body">
        <p><strong>Last updated: June 2026</strong></p>
        <p>Capital Partners ("we", "us", "our") is committed to protecting your personal information in accordance with the Protection of Personal Information Act (POPIA) of South Africa.</p>
        <h4>Information We Collect</h4>
        <p>We collect information you provide directly to us, including your name, email address, phone number, and trading experience level when you submit a consultation request.</p>
        <h4>How We Use Your Information</h4>
        <p>We use the information we collect to respond to your consultation request, communicate with you about our services, and improve our offerings. We do not sell or share your personal information with third parties.</p>
        <h4>Data Security</h4>
        <p>We implement appropriate technical and organisational measures to protect your personal information against unauthorised access, alteration, disclosure, or destruction.</p>
        <h4>Your Rights</h4>
        <p>Under POPIA, you have the right to access, correct, or request deletion of your personal information. To exercise these rights, contact us at <a href="mailto:info@capitalpartners.co.za">info@capitalpartners.co.za</a>.</p>
      </div>
    </div>
  </div>

  <!-- Terms of Service -->
  <div class="modal-backdrop" id="modal-terms" onclick="closeModal('terms')">
    <div class="modal-panel" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3 class="modal-title">Terms of Service</h3>
        <button class="modal-close" onclick="closeModal('terms')" aria-label="Close">&#10005;</button>
      </div>
      <div class="modal-body">
        <p><strong>Last updated: June 2026</strong></p>
        <p>By accessing and using the Capital Partners website and services, you agree to be bound by these Terms of Service.</p>
        <h4>Services</h4>
        <p>Capital Partners provides trading education, mentorship, and market intelligence tools. Our services are intended for educational purposes and do not constitute financial advice.</p>
        <h4>Eligibility</h4>
        <p>You must be 18 years or older to use our services. By accessing our website, you confirm that you meet this requirement.</p>
        <h4>Intellectual Property</h4>
        <p>All content, methodologies, tools, and materials provided by Capital Partners are proprietary and may not be reproduced, distributed, or used without express written permission.</p>
        <h4>Limitation of Liability</h4>
        <p>Capital Partners shall not be liable for any financial losses incurred as a result of using our educational content or market intelligence tools. Use of our services is entirely at your own risk.</p>
        <h4>Governing Law</h4>
        <p>These terms are governed by the laws of the Republic of South Africa. Any disputes shall be subject to the jurisdiction of South African courts.</p>
      </div>
    </div>
  </div>

  <!-- Disclaimer -->
  <div class="modal-backdrop" id="modal-disclaimer" onclick="closeModal('disclaimer')">
    <div class="modal-panel" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3 class="modal-title">Disclaimer</h3>
        <button class="modal-close" onclick="closeModal('disclaimer')" aria-label="Close">&#10005;</button>
      </div>
      <div class="modal-body">
        <p><strong>Financial Services Disclaimer</strong></p>
        <p>Capital Partners is an educational trading group and does not hold a Financial Services Provider (FSP) licence under the Financial Advisory and Intermediary Services (FAIS) Act of South Africa.</p>
        <p>All content, analysis, market bias indicators, and information provided by Capital Partners — including but not limited to our Market Intelligence Platform, trading methodology, and mentorship sessions — are for <strong>educational and informational purposes only</strong>.</p>
        <p>Nothing on this website or within our services constitutes financial advice, investment advice, trading advice, or any other form of advice. You should not treat any content as such.</p>
        <p><strong>Trading financial instruments involves significant risk of loss and is not suitable for all investors.</strong> Past performance is not indicative of future results. You are solely responsible for your own trading decisions and any financial outcomes that result from them.</p>
        <p>Always consult a licensed financial advisor before making any investment decisions.</p>
      </div>
    </div>
  </div>

</body>
```

- [ ] Make this edit in `index.html`. Note: remove the bare `</body>` that was already there — the block above ends with `</body>`.

### Step 5.3 — Update footer legal links to trigger modals

Find the footer bottom legal links:

```html
        <div class="footer-legal">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
          <a href="#">Disclaimer</a>
        </div>
```

Replace with:

```html
        <div class="footer-legal">
          <a href="#" onclick="openModal('privacy'); return false;">Privacy Policy</a>
          <a href="#" onclick="openModal('terms'); return false;">Terms of Service</a>
          <a href="#" onclick="openModal('disclaimer'); return false;">Disclaimer</a>
        </div>
```

- [ ] Make this edit in `index.html`.

### Step 5.4 — Add modal JS functions to the script block

In the `<script>` block, add these functions after the mobile menu JS block:

```js
    // Legal modals
    function openModal(id) {
      document.getElementById('modal-' + id).classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function closeModal(id) {
      document.getElementById('modal-' + id).classList.remove('open');
      document.body.style.overflow = '';
    }
```

- [ ] Make this edit in `index.html`.

### Step 5.5 — Verify in browser

- [ ] Open `index.html` and scroll to the footer bottom.
- [ ] Click "Privacy Policy" — a modal opens over a dark backdrop, scrollable content visible, styled to match the site.
- [ ] Click the `✕` button — modal closes, scrolling re-enabled on `<body>`.
- [ ] Click "Privacy Policy" again, then click the dark backdrop outside the panel — modal closes.
- [ ] Repeat for "Terms of Service" and "Disclaimer" — each opens its own modal with correct content.
- [ ] Check browser console — no JS errors.

### Step 5.6 — Commit

```bash
git add index.html
git commit -m "feat: add legal modals for Privacy Policy, Terms, and Disclaimer"
```

- [ ] Run the commit.

---

## Post-Implementation Checklist

After all tasks are done, do a final pass:

- [ ] Resize browser to 375px — hamburger visible, mobile menu works end-to-end.
- [ ] Resize to desktop — hamburger gone, standard nav visible, no layout regressions.
- [ ] Submit the consultation form — error message shows (expected until real key is set).
- [ ] All four resource links in footer show "Soon" badge, are not clickable.
- [ ] WhatsApp and Instagram links show "Soon" badge; right-click confirms correct hrefs.
- [ ] All three legal modals open, scroll, and close correctly.
- [ ] No regressions on existing sections (hero, about, methodology, platform, testimonials).

---

## After Implementation — User Actions Required

1. **Web3Forms key** — Sign up at [web3forms.com](https://web3forms.com), copy your access key, replace `YOUR_WEB3FORMS_KEY` in the form's hidden `access_key` input. Test with a real submission.
2. **WhatsApp number** — Replace `27000000000` in `wa.me/27000000000` with your real number in international format (e.g. `27821234567`). Remove the `<!-- PLACEHOLDER -->` comment.
3. **Instagram handle** — Replace `capitalpartners` in `instagram.com/capitalpartners` with your real handle. Remove the `<!-- PLACEHOLDER -->` comment.
4. **Remove "Soon" badges** — Once WhatsApp and Instagram are live, remove the `<span class="footer-soon-tag">Soon</span>` from those two links.
