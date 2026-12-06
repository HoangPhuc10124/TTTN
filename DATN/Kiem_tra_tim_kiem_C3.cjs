/* Chạy từ thư mục dự án: node Kiem_tra_tim_kiem_C3.cjs
   Chỉ đọc mảng products. Không sửa dữ liệu, không cần kết nối MySQL. */
const fs = require('node:fs');
const crypto = require('node:crypto');
const { resolve } = require('node:path');
const file = resolve(process.argv[2] || 'database/db.json');
const bytes = fs.readFileSync(file);
const { products } = JSON.parse(bytes.toString('utf8'));
const lower = s => s.toLowerCase().trim();
const fold = s => lower(s).normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
function find(q, f) {
  return products.filter(p => [p.name, p.description, p.sku].some(s => f(s || '').includes(f(q))));
}
console.log('So san pham:', products.length);
console.log('SHA-256:', crypto.createHash('sha256').update(bytes).digest('hex'));
console.table(['Nike','NIKE','NK-VP16-PRO-TF','nhân tạo','nhan tao','đế','de','zzzz-000'].map(q => ({
  tu_khoa:q, hien_tai:find(q,lower).length, thu_bo_dau:find(q,fold).length
})));
