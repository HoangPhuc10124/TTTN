type Stock = { stock: number } | { sizes: Record<string, number> };
type Line = {productId: string; size: string; color: string; quantity: number; maxStock?: number};
export function cartColor(color: string) {
  return !color || ['Default', 'Mặc định', 'Tiêu chuẩn'].includes(color) ? 'Tiêu chuẩn' : color;
}
export function fitCart<T extends Line>(lines: T[], stocks: Map<string, Stock>): T[] {
  const merged = new Map<string,T>();
  for (const line of lines) {
    const color = cartColor(line.color);
    const key = JSON.stringify([line.productId, String(line.size), color]);
    const stock = stocks.get(line.productId);
    if (!stock) throw new Error('Chưa đọc được tồn kho.');
    const limit = 'sizes' in stock ? (color === 'Tiêu chuẩn' ? stock.sizes[line.size] ?? 0 : 0) : stock.stock;
    if (!Number.isSafeInteger(limit) || limit < 0) throw new Error('Tồn kho không hợp lệ.');
    if (!limit) continue;
    const old = merged.get(key);
    const qty = Number(line.quantity);
    merged.set(key, {...(old || line), color, maxStock: limit,
      quantity: Math.min(limit, (old?.quantity || 0) + (Number.isSafeInteger(qty) && qty > 0 ? qty : 1))});
  }
  return [...merged.values()];
}
