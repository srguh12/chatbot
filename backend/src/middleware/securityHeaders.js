/*\n Middleware: SecurityHeaders – Atributo de calidad: Seguridad (cabeceras).\n*/\nfunction securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  next();
}
module.exports = securityHeaders;