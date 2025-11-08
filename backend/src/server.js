const { server } = require('./config/appConfig');
const { createApp } = require('./app');

function startServer() {
  const app = createApp();
  const instance = app.listen(server.port, () => {
    console.log(`Servidor API listo en http://localhost:${server.port}`);
  });
  return instance;
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };