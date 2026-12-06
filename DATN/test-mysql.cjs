const mysql = require('mysql2/promise');

async function main() {
  const db = await mysql.createConnection({
    host: '127.0.0.1',
    port: 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: 'football_boots_db',
  });

  try {
    const [rows] = await db.execute(
      'SELECT id, size, color, stock FROM product_variants WHERE id = ?',
      ['demo-variant-40-black']
    );
    console.table(rows);
  } finally {
    await db.end();
  }
}

main().catch((err) => {
  console.error(err.code, err.message);
  process.exitCode = 1;
});