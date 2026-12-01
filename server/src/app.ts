import { getConnInfo } from '@hono/node-server/conninfo';
import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';

import { createRateLimiter } from './rateLimit.js';
import { analyzeRequestSchema, MAX_TEXT_LENGTH } from './schema.js';

export interface ServerConfig {
  apiKey?: string;
  model?: string;
  allowedOrigins: string[];
  rateLimitMax: number;
  rateLimitWindowMs: number;
}

export function configFromEnv(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const origins = (env.ALLOWED_ORIGIN ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (env.NODE_ENV !== 'production') origins.push('http://localhost:8081');
  return {
    apiKey: env.ANTHROPIC_API_KEY || undefined,
    model: env.ANALYZER_MODEL || undefined,
    allowedOrigins: origins,
    rateLimitMax: Number(env.RATE_LIMIT_MAX ?? 20),
    rateLimitWindowMs: Number(env.RATE_LIMIT_WINDOW_MS ?? 60_000),
  };
}

function clientIp(c: Context): string {
  // Render puts the real client IP first in x-forwarded-for.
  const forwarded = c.req.header('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  try {
    return getConnInfo(c).remote.address ?? 'unknown';
  } catch {
    return 'unknown';
  }
}

export function createApp(config: ServerConfig) {
  const app = new Hono();
  const limiter = createRateLimiter(config.rateLimitMax, config.rateLimitWindowMs);

  app.use('*', secureHeaders());
  app.use(
    '/api/*',
    cors({
      origin: (origin) => (config.allowedOrigins.includes(origin) ? origin : null),
      allowMethods: ['POST', 'OPTIONS'],
      allowHeaders: ['Content-Type'],
      maxAge: 600,
    }),
  );

  app.get('/health', (c) => c.json({ ok: true }));

  app.post(
    '/api/analyze',
    bodyLimit({
      maxSize: 16 * 1024,
      onError: (c) => c.json({ error: 'too_large' }, 413),
    }),
    async (c) => {
      if (!limiter.allow(clientIp(c))) {
        return c.json({ error: 'rate_limited', message: 'Too many checks. Try again in a minute.' }, 429);
      }

      let body: unknown;
      try {
        body = await c.req.json();
      } catch {
        return c.json({ error: 'invalid_json' }, 400);
      }

      const parsed = analyzeRequestSchema.safeParse(body);
      if (!parsed.success) {
        return c.json(
          {
            error: 'invalid_input',
            message: `Text must be between 1 and ${MAX_TEXT_LENGTH.toLocaleString('en-US')} characters.`,
          },
          400,
        );
      }

      if (!config.apiKey || !config.model) {
        return c.json(
          { error: 'not_implemented', message: 'Server analysis is not turned on yet.' },
          501,
        );
      }

      // TODO: connect analyzer model
      // Send parsed.data.text to config.model with the fixed system prompt,
      // validate the reply with riskReportSchema, and return it.
      // The text must never be logged or stored.
      return c.json(
        { error: 'not_implemented', message: 'Server analysis is not connected yet.' },
        501,
      );
    },
  );

  app.notFound((c) => c.json({ error: 'not_found' }, 404));

  // Log only that something failed, never the request body.
  app.onError((err, c) => {
    console.error(`request failed: ${err.name}`);
    return c.json({ error: 'server_error' }, 500);
  });

  return app;
}
