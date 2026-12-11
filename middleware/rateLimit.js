const buckets = new Map();
const WINDOW_MS = 10 * 60 * 1000;

// Behind a reverse proxy the last X-Forwarded-For entry is the address the proxy
// actually saw; without the header a local proxy would put every visitor in one bucket.
const clientKey = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    const parts = String(forwarded).split(',').map(s => s.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  const ip = req.socket.remoteAddress || '';
  if (!ip || ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1') return null;
  return ip;
};

const rateLimit = (max) => (req, res, next) => {
  const key = clientKey(req);
  if (!key) return next();

  const now = Date.now();
  const entry = buckets.get(key);

  if (!entry || now >= entry.resetAt) {
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (now >= v.resetAt) buckets.delete(k);
    }
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return next();
  }

  if (entry.count >= max) {
    return res.status(429).json({
      success: false,
      message: 'Too many requests. Please wait a few minutes and try again.'
    });
  }

  entry.count += 1;
  next();
};

module.exports = rateLimit;
