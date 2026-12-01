require('dotenv').config();
const app = require('./app');
const { pool, useDummyDb } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  if (!useDummyDb && pool) {
    try {
      await pool.query('SELECT 1');
      console.log('Connected to PostgreSQL.');
    } catch (err) {
      console.error('Failed to connect to PostgreSQL:', err.message);
      process.exit(1);
    }
  } else {
    console.log('Running with dummy JSON backend store (backend/data/hotels.json).');
  }

  app.listen(PORT, () => {
    console.log(`Hotel API server listening on http://localhost:${PORT}`);
  });
}

startServer();
