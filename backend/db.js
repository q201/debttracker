import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:54321@localhost:5432/debttracker'
});

export default {
  query: (text, params) => pool.query(text, params),
  pool
};
