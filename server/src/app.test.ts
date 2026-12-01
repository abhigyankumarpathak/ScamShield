import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createApp, type ServerConfig } from './app.js';
import { createRateLimiter } from './rateLimit.js';

const base: ServerConfig = {
  allowedOrigins: ['https://scamshield.example'],
  rateLimitMax: 3,
  rateLimitWindowMs: 60_000,
};

const post = (app: ReturnType<typeof createApp>, body: unknown, headers: Record<string, string> = {}) =>
  app.request('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.1', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

describe('server', () => {
  it('GET /health is ok', async () => {
    const res = await createApp(base).request('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });

  it('returns 501 when no API key is set', async () => {
    const res = await post(createApp(base), { text: 'hello' });
    assert.equal(res.status, 501);
  });

  it('still returns 501 with a key until the model is connected', async () => {
    const res = await post(createApp({ ...base, apiKey: 'test', model: 'test-model' }), { text: 'hi' });
    assert.equal(res.status, 501);
  });

  it('rejects empty, missing, and too-long text', async () => {
    const app = createApp({ ...base, rateLimitMax: 100 });
    assert.equal((await post(app, { text: '' })).status, 400);
    assert.equal((await post(app, {})).status, 400);
    assert.equal((await post(app, { text: 'x'.repeat(4001) })).status, 400);
    assert.equal((await post(app, 'not json')).status, 400);
  });

  it('rate limits by IP', async () => {
    const app = createApp(base);
    for (let i = 0; i < 3; i++) assert.notEqual((await post(app, { text: 'a' })).status, 429);
    assert.equal((await post(app, { text: 'a' })).status, 429);
    // A different IP is not affected.
    assert.notEqual((await post(app, { text: 'a' }, { 'x-forwarded-for': '10.0.0.2' })).status, 429);
  });

  it('only allows CORS from our web domain', async () => {
    const app = createApp(base);
    const ok = await app.request('/api/analyze', {
      method: 'OPTIONS',
      headers: { Origin: 'https://scamshield.example', 'Access-Control-Request-Method': 'POST' },
    });
    assert.equal(ok.headers.get('access-control-allow-origin'), 'https://scamshield.example');
    const bad = await app.request('/api/analyze', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'POST' },
    });
    assert.equal(bad.headers.get('access-control-allow-origin'), null);
  });
});

describe('rate limiter', () => {
  it('resets after the window', () => {
    let t = 0;
    const rl = createRateLimiter(1, 1000, () => t);
    assert.equal(rl.allow('a'), true);
    assert.equal(rl.allow('a'), false);
    t = 1001;
    assert.equal(rl.allow('a'), true);
  });
});
