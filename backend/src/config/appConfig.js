/*
 Componente: Configuracion (Config)
 Patron: External Configuration (puerto, CORS, rate limit, page size).
*/
const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5500',
  'http://localhost:5500',
  'http://localhost:3001'
];

function parseList(value) {
  if (!value) return [];
  return value.split(',').map(s => s.trim()).filter(Boolean);
}

const server = {
  port: Number(process.env.PORT) || 3001,
  environment: process.env.NODE_ENV || 'development'
};

const cors = {
  allowedOrigins: (() => {
    const fromEnv = parseList(process.env.ALLOWED_ORIGINS);
    return fromEnv.length ? fromEnv : DEFAULT_ALLOWED_ORIGINS;
  })()
};

const search = {
  defaultLimit: Number(process.env.SEARCH_PAGE_SIZE) || 7
};

const security = {
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
    maxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 60
  }
};

module.exports = { server, cors, search, security };

