const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const REQUEST_TIMEOUT_MS = 60_000;
const SITE_ORIGIN = process.env.SITE_ORIGIN || 'https://mustakeemlee.github.io';

function extract(pattern, label) {
  const match = html.match(pattern);
  assert.ok(match, `index.html: could not find ${label}`);
  return match[1];
}

const statusApiUrl = extract(/fetch\('(https:\/\/[^']+\/api\/status)'/, 'Market Bias status API URL');
const web3formsUrl = extract(/fetch\('(https:\/\/api\.web3forms\.com\/submit)'/, 'Web3Forms submit URL');
const loginUrl = extract(/href="(https:\/\/market-bias-app\.vercel\.app\/login)"/, 'Market Bias login URL');
const fontsCssUrl = extract(/href="(https:\/\/fonts\.googleapis\.com\/css2\?[^"]+)"/, 'Google Fonts stylesheet URL');

function request(url, options = {}) {
  return fetch(url, {
    redirect: 'follow',
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

test('index.html wires its external integrations to live endpoints', () => {
  const accessKey = html.match(/name="access_key"\s+value="([^"]+)"/);
  assert.ok(accessKey, 'Web3Forms access_key hidden input is missing');
  assert.match(accessKey[1], /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);

  const loginTags = html.match(
    /<a\b[^>]*href="https:\/\/market-bias-app\.vercel\.app\/login"[^>]*>/g
  ) || [];
  assert.ok(loginTags.length >= 3, `expected nav, mobile menu and platform login buttons; found ${loginTags.length}`);
  for (const tag of loginTags) {
    assert.match(tag, /target="_blank"/, `login link must open in a new tab: ${tag}`);
    assert.match(tag, /rel="noopener noreferrer"/, `login link must be safe: ${tag}`);
  }
});

test('Market Bias status API returns the shape the site consumes', async () => {
  const response = await request(statusApiUrl, {
    headers: { Origin: 'https://market-bias-app.vercel.app' },
  });

  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') || '', /application\/json/i);

  const data = await response.json();
  assert.equal(typeof data.instruments, 'number');
  assert.ok(Number.isInteger(data.instruments) && data.instruments > 0, 'instruments must be a positive integer');
  assert.ok(Array.isArray(data.timeframes) && data.timeframes.length > 0, 'timeframes must be a non-empty array');
  assert.equal(typeof data.live, 'boolean');
  assert.equal(typeof data.email_configured, 'boolean');
});

test(`Market Bias status API allows the site origin ${SITE_ORIGIN}`, async () => {
  const response = await request(statusApiUrl, { headers: { Origin: SITE_ORIGIN } });
  assert.equal(response.status, 200);

  const allowOrigin = response.headers.get('access-control-allow-origin');
  assert.equal(
    allowOrigin,
    SITE_ORIGIN,
    `status API did not allow ${SITE_ORIGIN} (Access-Control-Allow-Origin: ${allowOrigin ?? 'missing'}). ` +
      'Add this origin to ALLOWED_ORIGINS on the Market Bias backend (Render), or set the SITE_ORIGIN CI variable to the real production origin.'
  );
});

test('Market Bias login URL serves the SPA and its login route bundle', async () => {
  const response = await request(loginUrl);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') || '', /text\/html/i);

  const loginHtml = await response.text();
  assert.match(loginHtml, /<title>\s*Market Bias Terminal\s*<\/title>/i);

  const scriptPath = loginHtml.match(/<script[^>]+src="([^"]+\.js)"/i)?.[1];
  assert.ok(scriptPath, 'login page should load a JS bundle');

  const bundleResponse = await request(new URL(scriptPath, loginUrl).href);
  assert.equal(bundleResponse.status, 200);
  const bundle = await bundleResponse.text();
  assert.match(bundle, /\/api\/auth\/login/, 'bundle should call the auth login API');
  assert.match(bundle, /path:\s*["']\/login["']/, 'bundle should define the /login route');
});

test('Web3Forms submit endpoint is reachable and rejects a keyless server-side probe', async () => {
  const response = await request(web3formsUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'curl/8.5.0',
    },
    body: new URLSearchParams({ access_key: '', subject: 'CI routing probe - no access key' }).toString(),
  });

  assert.ok(response.status < 500, `expected no server error, got HTTP ${response.status}`);
  const contentType = response.headers.get('content-type') || '';

  if (/application\/json/i.test(contentType)) {
    const data = await response.json();
    assert.equal(data.success, false, 'a keyless probe must not be accepted');
  } else {
    // Cloudflare can answer datacenter IPs with a bot challenge instead of reaching the API.
    // That still proves the routing path is live and guarantees no email was sent.
    assert.equal(response.status, 403);
    assert.equal(response.headers.get('cf-mitigated'), 'challenge');
  }
});

test('Google Fonts stylesheet serves both site font families', async () => {
  const response = await request(fontsCssUrl);

  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') || '', /text\/css/i);

  const css = await response.text();
  assert.match(css, /font-family:\s*['"]?Playfair Display/i);
  assert.match(css, /font-family:\s*['"]?Inter/i);
});
