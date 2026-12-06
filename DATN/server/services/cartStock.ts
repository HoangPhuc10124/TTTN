import { createPool, type RowDataPacket } from 'mysql2/promise';
// The optional MySQL checkout manages the standard Nike variant.
const stockPool = process.env.DEMO_MYSQL_CHECKOUT === '1' ? createPool({
  host: '127.0.0.1', port: 3306, database: 'football_boots_db',
  user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '',
  connectionLimit: 2
}) : null;

export type Stock = {stock: number} | {sizes: Record<string, number>};
export async function readStock(product: {id: string; stock?: number}): Promise<Stock> {
  if (!stockPool || product.id !== 'prod-1') return {stock: Number(product.stock ?? 20)};
    const [rows] = await stockPool.execute<RowDataPacket[]>(
      'SELECT size, stock FROM product_variants WHERE productId = ? AND color = ? AND id = ?',
      [product.id, 'Tiêu chuẩn', 'prod-1-40-standard']
    );
    const sizes: Record<string, number> = {};
    for (const row of rows) sizes[String(row.size)] = Number(row.stock);
  return {sizes};
}
