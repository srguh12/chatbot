/*\n Middleware: RateLimiter – Calidad: Seguridad/Disponibilidad (proteccion basica DoS).\n*/\nconst { security } = require('../config/appConfig');
const buckets = new Map();

function rateLimiter(req, res, next) {
  const now = Date.now();
  const key = req.ip || req.connection?.remoteAddress || 'anonymous';
  const entry = buckets.get(key);
  const windowMs = security.rateLimit.windowMs;
  const maxRequests = security.rateLimit.maxRequests;

  if (!entry || entry.resetTime <= now) {
    buckets.set(key, { count: 1, resetTime: now + windowMs });
    return next();
  }

  entry.count += 1;
  if (entry.count > maxRequests) {
    const retryAfter = Math.ceil((entry.resetTime - now) / 1000);
    res.set('Retry-After', retryAfter);
    return res.status(429).json({ error: 'Demasiadas solicitudes. Intenta nuevamente en unos segundos.' });
  }
  next();
}

module.exports = rateLimiter;