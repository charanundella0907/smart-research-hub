import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'smart_research_hub',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

export const query = (text: string, values?: unknown[]) => pool.query(text, values);
