const { test, expect } = require('@playwright/test');

const STATUS_API = 'https://market-bias-app.onrender.com/api/status';
const WEB3FORMS_API = 'https://api.web3forms.com/submit';
const LOGIN_URL = 'https://market-bias-app.vercel.app/login';
const ACCESS_KEY = '210c86cc-7a4b-4105-a8a7-e1fe171734eb';

test.beforeEach(async ({ page }) => {
  // Keep functional tests deterministic and offline: no real Render, Web3Forms or font calls.
  await page.route(STATUS_API, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ instruments: 17, timeframes: ['5M'], live: true, email_configured: true }),
    })
  );
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('renders core sections, local assets, and valid anchors without browser errors', async ({ page, request }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });

  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page).toHaveTitle(/Capital Partners/);

  for (const selector of ['#mainNav', '#hero', '#about', '#methodology', '#platform', '#testimonials', '#faq', '#book', 'footer']) {
    await expect(page.locator(selector)).toBeVisible();
  }

  for (const asset of ['/favicon.ico', '/apple-touch-icon.png', '/og-image.png']) {
    const assetResponse = await request.get(asset);
    expect(assetResponse.status(), asset).toBe(200);
    expect((await assetResponse.body()).length, asset).toBeGreaterThan(0);
  }

  const linkAudit = await page.evaluate(() => {
    const hrefs = [...document.querySelectorAll('a[href^="#"]')]
      .map((a) => a.getAttribute('href'))
      .filter((href) => href && href.length > 1);
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    return {
      missingAnchors: [...new Set(hrefs.filter((href) => !document.querySelector(href)))],
      duplicateIds: [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))],
    };
  });
  expect(linkAudit.missingAnchors).toEqual([]);
  expect(linkAudit.duplicateIds).toEqual([]);

  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
});

test('Member Login buttons route to the Market Bias login page', async ({ page }) => {
  await page.goto('/');

  for (const scope of ['#mainNav .nav-cta', '#platform']) {
    const link = page.locator(`${scope} a`, { hasText: 'Member Login' });
    await expect(link).toHaveCount(1);
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', LOGIN_URL);
    await expect(link).toHaveAttribute('target', '_blank');
    expect(((await link.getAttribute('rel')) || '').split(/\s+/)).toEqual(
      expect.arrayContaining(['noopener', 'noreferrer'])
    );
  }

  const mobileLink = page.locator('#mobileMenu a', { hasText: 'Member Login' });
  await expect(mobileLink).toHaveCount(1);
  await expect(mobileLink).toHaveAttribute('href', LOGIN_URL);
  await expect(mobileLink).toHaveAttribute('target', '_blank');
  expect(((await mobileLink.getAttribute('rel')) || '').split(/\s+/)).toEqual(
    expect.arrayContaining(['noopener', 'noreferrer'])
  );
});

test('live instrument counts update from the Market Bias status API', async ({ page }) => {
  await page.route(STATUS_API, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ instruments: 23, timeframes: ['5M', '15M'], live: true, email_configured: true }),
    })
  );

  const requestPromise = page.waitForRequest((req) => req.url() === STATUS_API);
  await page.goto('/');
  const request = await requestPromise;
  expect(request.method()).toBe('GET');

  await expect(page.locator('#mockup-instrument-count')).toHaveText('23 INSTRUMENTS TRACKED');
  await expect
    .poll(() => page.locator('#hero-instrument-count').evaluate((el) => el.firstChild.textContent))
    .toBe('23');
});

test('instrument counts fall back to the static values when the status API fails', async ({ page }) => {
  await page.route(STATUS_API, (route) => route.fulfill({ status: 503, body: 'unavailable' }));

  await page.goto('/');
  await page.waitForLoadState('networkidle');

  await expect(page.locator('#mockup-instrument-count')).toHaveText('17 INSTRUMENTS TRACKED');
  await expect(page.locator('#hero-instrument-count')).toHaveText('17+');
});

test('navigation gains its scrolled style after 60px', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('#mainNav');

  await expect(nav).not.toHaveClass(/scrolled/);
  await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
  await expect(nav).toHaveClass(/scrolled/);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(nav).not.toHaveClass(/scrolled/);
});

test('in-page navigation scrolls to the target section', async ({ page }) => {
  await page.goto('/');
  await page.locator('#mainNav .nav-links a[href="#about"]').click();

  await expect
    .poll(() => page.evaluate(() => Math.abs(document.querySelector('#about').getBoundingClientRect().top)))
    .toBeLessThan(20);
});

test('fade-in elements become visible when scrolled into view', async ({ page }) => {
  await page.goto('/');
  const element = page.locator('#about .fade-in').first();

  await expect(element).not.toHaveClass(/visible/);
  await element.scrollIntoViewIfNeeded();
  await expect(element).toHaveClass(/visible/);
});

test('FAQ accordion opens one answer at a time and toggles closed', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('.faq-item').nth(0);
  const second = page.locator('.faq-item').nth(1);

  await first.locator('.faq-question').scrollIntoViewIfNeeded();
  await first.locator('.faq-question').click();
  await expect(first).toHaveClass(/open/);
  await expect.poll(() => first.locator('.faq-answer').evaluate((el) => el.style.maxHeight)).not.toBe('');

  await second.locator('.faq-question').click();
  await expect(second).toHaveClass(/open/);
  await expect(first).not.toHaveClass(/open/);
  await expect.poll(() => first.locator('.faq-answer').evaluate((el) => el.style.maxHeight)).toBe('');

  await second.locator('.faq-question').click();
  await expect(second).not.toHaveClass(/open/);
  await expect.poll(() => second.locator('.faq-answer').evaluate((el) => el.style.maxHeight)).toBe('');
});

test('legal modals lock scroll, restore position, and close via button and backdrop', async ({ page }) => {
  await page.goto('/');
  const privacyLink = page.locator('footer a', { hasText: 'Privacy Policy' });
  await privacyLink.scrollIntoViewIfNeeded();
  const scrollBeforeOpen = await page.evaluate(() => window.scrollY);
  expect(scrollBeforeOpen).toBeGreaterThan(0);

  await privacyLink.click();
  await expect(page.locator('#modal-privacy')).toHaveClass(/open/);
  await expect.poll(() => page.evaluate(() => document.body.style.position)).toBe('fixed');
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');

  await page.locator('#modal-privacy .modal-close').click();
  await expect(page.locator('#modal-privacy')).not.toHaveClass(/open/);
  await expect.poll(() => page.evaluate(() => document.body.style.position)).toBe('');
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('');
  await expect
    .poll(() => page.evaluate((y) => Math.abs(window.scrollY - y), scrollBeforeOpen))
    .toBeLessThanOrEqual(1);

  await page.locator('footer a', { hasText: 'Terms of Service' }).click();
  await expect(page.locator('#modal-terms')).toHaveClass(/open/);
  await page.locator('#modal-terms').click({ position: { x: 5, y: 5 } });
  await expect(page.locator('#modal-terms')).not.toHaveClass(/open/);
});

test('booking form submits through Web3Forms and shows success feedback', async ({ page }) => {
  let payload = '';
  await page.route(WEB3FORMS_API, async (route) => {
    const request = route.request();
    payload = request.postDataBuffer()?.toString('utf8') || request.postData() || '';
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, message: 'Email sent' }),
    });
  });

  await page.goto('/');
  await page.fill('input[name="first_name"]', 'CI');
  await page.fill('input[name="last_name"]', 'Tester');
  await page.fill('input[name="email"]', 'ci.tester@example.com');
  await page.fill('input[name="phone"]', '0820000000');
  await page.selectOption('select[name="trading_level"]', 'intermediate');

  const requestPromise = page.waitForRequest((req) => req.url() === WEB3FORMS_API);
  await page.locator('.book-submit').click();
  const request = await requestPromise;

  expect(request.method()).toBe('POST');
  expect(request.headers()['content-type']).toMatch(/^multipart\/form-data/);

  const submit = page.locator('.book-submit');
  await expect(submit).toContainText('Request Received');
  await expect(submit).toBeDisabled();
  await expect(page.locator('#form-error')).toBeHidden();

  expect(payload).toContain(ACCESS_KEY);
  expect(payload).toContain('ci.tester@example.com');
  expect(payload).toContain('intermediate');
});

test('booking form surfaces an error and recovers when Web3Forms rejects', async ({ page }) => {
  await page.route(WEB3FORMS_API, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Rejected' }),
    })
  );

  await page.goto('/');
  await page.fill('input[name="first_name"]', 'CI');
  await page.fill('input[name="last_name"]', 'Tester');
  await page.fill('input[name="email"]', 'ci.tester@example.com');
  await page.selectOption('select[name="trading_level"]', 'beginner');

  const submit = page.locator('.book-submit');
  await submit.click();

  await expect(page.locator('#form-error')).toBeVisible();
  await expect(submit).toBeEnabled();
  await expect(submit).toHaveText('Request a Consultation →');
});

test('booking form does not call Web3Forms when required fields are empty', async ({ page }) => {
  let called = false;
  await page.route(WEB3FORMS_API, (route) => {
    called = true;
    return route.abort();
  });

  await page.goto('/');
  await page.locator('.book-submit').click();
  await page.waitForTimeout(150);

  expect(called).toBe(false);
  expect(await page.locator('.book-form').evaluate((form) => form.checkValidity())).toBe(false);
});

test.describe('mobile layout', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('mobile menu opens, links close it, and exposes Member Login', async ({ page }) => {
    await page.goto('/');
    const menu = page.locator('#mobileMenu');
    const hamburger = page.locator('#hamburger');

    await expect(hamburger).toBeVisible();
    await expect(page.locator('#mainNav .nav-links')).toBeHidden();
    await expect(page.locator('#mainNav .nav-cta')).toBeHidden();
    await expect(menu).not.toHaveClass(/open/);

    await hamburger.click();
    await expect(menu).toHaveClass(/open/);
    await expect(menu).toBeVisible();

    const login = menu.locator('a', { hasText: 'Member Login' });
    await expect(login).toBeVisible();
    await expect(login).toHaveAttribute('href', LOGIN_URL);
    await expect(login).toHaveAttribute('target', '_blank');

    await page.locator('#mobileClose').click();
    await expect(menu).not.toHaveClass(/open/);
    await expect(menu).toBeHidden();

    await hamburger.click();
    await menu.locator('a[href="#faq"]').click();
    await expect(menu).not.toHaveClass(/open/);
  });
});

test('header fits without overflow across responsive breakpoints', async ({ page }) => {
  await page.goto('/');

  for (const width of [1280, 1024, 960, 901, 900, 768, 375]) {
    await page.setViewportSize({ width, height: 800 });
    const mobileHeader = width <= 900;

    if (mobileHeader) {
      await expect(page.locator('#hamburger'), `hamburger at ${width}px`).toBeVisible();
      await expect(page.locator('#mainNav .nav-cta'), `nav CTA at ${width}px`).toBeHidden();
    } else {
      await expect(page.locator('#hamburger'), `hamburger at ${width}px`).toBeHidden();
      await expect(page.locator('#mainNav .nav-cta'), `nav CTA at ${width}px`).toBeVisible();
    }

    const navOverflow = await page.locator('.nav-inner').evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(navOverflow, `nav overflow at ${width}px`).toBeLessThanOrEqual(0);
  }
});
