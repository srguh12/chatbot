/*\n Middleware: RequestLogger – Observabilidad (latencia, estado).\n*/\nconst { server } = require('../config/appConfig');

function requestLogger(req, res, next) {
  if (server.environment === 'test') return next();
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
  });
  next();
}
module.exports = requestLogger;