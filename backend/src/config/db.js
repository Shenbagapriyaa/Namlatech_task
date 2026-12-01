const { Pool } = require('pg');

const useDummyDb = process.env.USE_DUMMY_DB !== 'false';

let pool = null;

if (!useDummyDb) {
  pool = new Pool({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT) || 5432,
    database: process.env.PGDATABASE || 'hotel_db',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || '',
  });

  pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL pool error:', err.message);
  });
}

module.exports = {
  pool,
  useDummyDb,
};
