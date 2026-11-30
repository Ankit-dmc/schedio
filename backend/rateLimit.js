// Shared MongoDB-backed fixed-window rate limiter.
//
// Counters live in MongoDB because the production deployment is serverless
// and in-memory state is not shared between instances. There is deliberately
// no in-memory fallback: when the limit cannot be enforced, callers fail
// closed (503) instead of pretending a per-process limit is global.
//
// Each consumer passes a getDb() reader for its own connection plus an
// optional connect() used to retry a dead connection in the background.
// Buckets are keyed per caller (e.g. `paidapi:<mail>`, `signin:<ip>`) and
// share one TTL-indexed collection so entries expire automatically.
const RATE_LIMIT_EPOCH = new Date(0);

const createRateLimiter = ({
  getDb,
  connect,
  collectionName = 'apiRateLimits',
  reconnectTimeoutMs = 3000,
  reconnectIntervalMs = 5000,
} = {}) => {
  if (typeof getDb !== 'function') {
    throw new Error('createRateLimiter requires a getDb function');
  }
  let indexPromise = null;
  let indexReady = false;
  let reconnectPromise = null;
  let lastReconnectAttempt = 0;

  // Returns a live db handle, retrying a dead connection in the background.
  // Never rejects and never leaves an unhandled rejection; callers wait at
  // most reconnectTimeoutMs before failing closed.
  const ensureDb = async () => {
    if (getDb()) return getDb();
    if (typeof connect !== 'function') return getDb();
    const now = Date.now();
    if (now - lastReconnectAttempt < reconnectIntervalMs) {
      return getDb();
    }
    lastReconnectAttempt = now;
    if (!reconnectPromise) {
      reconnectPromise = Promise.resolve()
        .then(() => connect())
        .then(
          () => {},
          (error) => {
            console.error('Rate limiter reconnect failed:', error.message);
          }
        )
        .finally(() => {
          reconnectPromise = null;
        });
    }
    const timeout = new Promise((resolve) =>
      setTimeout(resolve, reconnectTimeoutMs)
    );
    await Promise.race([reconnectPromise, timeout]);
    return getDb();
  };

  // Resolves true once the TTL index exists. A failure is NOT cached: the next
  // call retries, and until it succeeds callers fail closed (503) so the
  // collection can never grow unbounded without expiry.
  const ensureRateLimitIndex = (db) => {
    if (indexReady) return Promise.resolve(true);
    if (!indexPromise) {
      indexPromise = db
        .collection(collectionName)
        .createIndex({ resetAt: 1 }, { expireAfterSeconds: 0 })
        .then(
          () => {
            indexReady = true;
            return true;
          },
          (error) => {
            console.error('Failed to create rate limit index:', error.message);
            indexPromise = null;
            return false;
          }
        );
    }
    return indexPromise;
  };

  const takeRateLimit = async (key, max, windowMs) => {
    const db = await ensureDb();
    if (!db) return { unavailable: true };

    try {
      if (!(await ensureRateLimitIndex(db))) return { unavailable: true };
      const collection = db.collection(collectionName);
      const now = new Date();
      const resetAt = new Date(now.getTime() + windowMs);

      // Single atomic upsert: reset the bucket when the window has elapsed,
      // otherwise increment it. A read-then-write would let concurrent
      // requests all reset to count=1 at the window boundary.
      const bucket = await collection.findOneAndUpdate(
        { _id: key },
        [
          {
            $set: {
              count: {
                $cond: [
                  { $lte: [{ $ifNull: ['$resetAt', RATE_LIMIT_EPOCH] }, now] },
                  1,
                  { $add: [{ $ifNull: ['$count', 0] }, 1] },
                ],
              },
              resetAt: {
                $cond: [
                  { $lte: [{ $ifNull: ['$resetAt', RATE_LIMIT_EPOCH] }, now] },
                  resetAt,
                  '$resetAt',
                ],
              },
            },
          },
        ],
        { upsert: true, returnDocument: 'after' }
      );
      if (!bucket) return { unavailable: true };

      if (bucket.count > max) {
        const resetMs = bucket.resetAt?.getTime?.() ?? resetAt.getTime();
        return {
          allowed: false,
          retryAfter: Math.max(1, Math.ceil((resetMs - Date.now()) / 1000)),
        };
      }
      return { allowed: true };
    } catch (error) {
      console.error('Rate limit store error:', error.message);
      return { unavailable: true };
    }
  };

  const enforceRateLimit = async (res, key, max, windowMs) => {
    const result = await takeRateLimit(key, max, windowMs);
    if (result.allowed) return true;
    if (result.unavailable) {
      res.status(503).json({ error: 'Rate limiting unavailable, try again shortly' });
      return false;
    }

    res.set('Retry-After', String(result.retryAfter));
    res.status(429).json({ error: 'Too many requests, please try again later' });
    return false;
  };

  return { takeRateLimit, enforceRateLimit };
};

module.exports = { createRateLimiter };
