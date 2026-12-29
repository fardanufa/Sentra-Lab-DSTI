const { Pool } = require('pg');

function buildPoolConfig() {
  const baseConfig = {
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  };

  if (process.env.DATABASE_URL) {
    return {
      ...baseConfig,
      connectionString: process.env.DATABASE_URL,
    };
  }

  return {
    ...baseConfig,
    host: process.env.POSTGRES_HOST || 'localhost',
    port: Number(process.env.POSTGRES_PORT || 5432),
    database: process.env.POSTGRES_DB || 'sentra_lab',
    user: process.env.POSTGRES_USER || 'sentra',
    password: process.env.POSTGRES_PASSWORD,
  };
}

const pool = new Pool(buildPoolConfig());

pool.on('error', (err) => {
  console.error(`[DB] Koneksi pool bermasalah: ${err.message}`);
});

async function query(text, params) {
  return pool.query(text, params);
}

async function closePool() {
  await pool.end();
}

module.exports = {
  pool,
  query,
  closePool,
};
