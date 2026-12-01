// Small in-memory, fixed-window rate limiter keyed by IP address.
// Fine for one small server instance; resets when the server restarts.

export interface RateLimiter {
  allow(key: string): boolean;
}

export function createRateLimiter(
  max: number,
  windowMs: number,
  now: () => number = Date.now,
): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return {
    allow(key: string): boolean {
      const t = now();
      // Keep memory bounded if lots of different IPs show up.
      if (hits.size > 10_000) {
        for (const [k, v] of hits) if (v.resetAt <= t) hits.delete(k);
      }
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= t) {
        hits.set(key, { count: 1, resetAt: t + windowMs });
        return true;
      }
      entry.count += 1;
      return entry.count <= max;
    },
  };
}
