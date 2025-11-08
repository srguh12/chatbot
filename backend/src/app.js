/*
 Componente: App/Express (Infraestructura)
 Estilo: Capas + seguridad (CORS allowlist, rate limiter, cabeceras).
 Vista C4: Contenedor API y componentes middleware/controlador/servicio/adaptador.
*/
const { server, cors: corsCfg } = require('./config/appConfig');
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const chatRoutes = require('./routes/chatRoutes');
// const requestLogger = require('./middleware/requestLogger');
// const securityHeaders = require('./middleware/securityHeaders');
// const rateLimiter = require('./middleware/rateLimiter');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  // app.use(requestLogger);
  // app.use(securityHeaders);

  const corsOptions = {
    origin(origin, cb) {
      if (!origin || origin === 'null') return cb(null, true);
      try {
        const u = new URL(origin);
        if (['localhost','127.0.0.1'].includes(u.hostname)) return cb(null, true);
      } catch {}
      if (corsCfg.allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('CORS origin denied'));
    },
    credentials: true,
    methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
    allowedHeaders: ['Content-Type','Authorization']
  };
  // CORS robusto (librería + fallback manual para entornos locales)
  app.use((req, res, next) => {
    try {
      const origin = req.headers.origin || '';
      if (origin) {
        try { const u = new URL(origin); if (['localhost','127.0.0.1'].includes(u.hostname)) { res.setHeader('Access-Control-Allow-Origin', origin); } } catch {}
      }
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      if (req.method === 'OPTIONS') return res.status(204).end();
    } catch {}
    return next();
  });
  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));

  app.get('/health', (req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));
  app.use('/api/chat', chatRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);

  app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
  app.use((err, req, res, _next) => {
    console.error('Error no controlado:', err);
    res.status(500).json({ error: 'Ocurrió un error interno.' });
  });
  return app;
}

module.exports = { createApp };
