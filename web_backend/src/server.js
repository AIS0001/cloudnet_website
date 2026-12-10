const config = require('./config');
const app = require('./app');
const { migrate } = require('../migrate');

if (config.jwtSecret.length < 32) {
  console.error('Set JWT_SECRET in web_backend/.env to a random string of at least 32 characters.');
  process.exit(1);
}

migrate()
  .then(() => app.listen(config.port, () => console.log(`CloudNet web API on http://localhost:${config.port}`)))
  .catch((e) => {
    console.error('Startup failed:', e.message);
    console.error(`Database settings in use: ${config.db.user}@${config.db.host}:${config.db.port}/${config.db.database} (from the .env file)`);
    process.exit(1);
  });
