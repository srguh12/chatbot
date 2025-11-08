# Proyecto Chatbot IA — Re-Arquitecturado

## Requisitos
- Node.js 18 o superior y npm.
- Conexión a Internet (para consultar Crossref, OpenAlex, arXiv, PubMed, DOAJ y Europe PMC).
- Un navegador para abrir el frontend.

## Ejecución paso a paso (local)
1) Abre una terminal (PowerShell) y cambia al backend:
   ```bash
   cd "ProyectoChatbot-main/backend"
   ```
2) Instala dependencias del backend:
   ```bash
   npm install
   ```
3) Inicia la API del chatbot (escucha en `http://localhost:3001`):
   ```bash
   npm start
   ```
   - Deja esta terminal abierta. Deberías ver: `Servidor API listo en http://localhost:3001`.
4) (Opcional) Verifica salud de la API en el navegador:
   - Abre: `http://localhost:3001/health` (responde `{ status: "ok", ... }`).
5) Abre el frontend en el navegador:
   - Opción A (rápida): Abre el archivo `ProyectoChatbot-main/frontend/index.html` con doble clic.
   - Opción B (servidor estático):
     ```bash
     npx serve ProyectoChatbot-main/frontend
     ```
     y visita la URL indicada.
6) Prueba el chatbot en la página abierta:
   - Saludo: `Hola`
   - Small talk: `¿Quién te creó?`, `¿Qué haces?`
   - Opinión con resumen: `¿Qué opinas de la inteligencia artificial?`
   - Referencias (tras una opinión o búsqueda): `Dame las referencias`
   - Búsqueda con filtros: `Busca artículos sobre ingeniería civil en español desde 2019 autor: Pérez`
   - Paginación: `más`

## Variables de entorno (opcional)
Puedes ajustar el comportamiento del backend definiendo estas variables antes de `npm start`:
- `PORT` (por defecto `3001`): Puerto del backend.
- `ALLOWED_ORIGINS` (coma separada): Orígenes permitidos para CORS.
- `SEARCH_PAGE_SIZE` (por defecto `7`): Cantidad de resultados por página.
- `RATE_LIMIT_WINDOW_MS` y `RATE_LIMIT_MAX_REQUESTS` (por defecto `60000` y `60`): Ventana y límite del rate limiter.

## Pruebas unitarias (opcional)
En otra terminal:
```bash
cd "ProyectoChatbot-main/backend"
npm test
```

## Solución de problemas
- 403 CORS: abre el frontend desde `file://` o agrega tu origen a `ALLOWED_ORIGINS`.
- 429 (demasiadas solicitudes): espera unos segundos o aumenta `RATE_LIMIT_MAX_REQUESTS`.
- Sin resultados de opinión/búsqueda: revisa tu conexión a Internet o intenta con otro tema.

## Arquitectura y calidad
- Ver `docs/arquitectura.md` (C4/4+1, SOLID, decisiones, atributos).
- Ver `docs/presentacion.md` (guion y captura de contraste).