import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { createPool } from 'mysql2/promise';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

// Opt-in local checkout demo. Existing JSON orders remain in the legacy flow.
const demoCheckout = process.env.DEMO_MYSQL_CHECKOUT === '1';
const mysql = demoCheckout ? createPool({
  host: '127.0.0.1',
  port: 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'football_boots_db',
  connectionLimit: 4,
}) : null;

export async function listDemoOrders(ownerId?: string, orderKey?: string) {
  if (!mysql) return [];
  const filters: string[] = [];
  const params: string[] = [];
  if (ownerId !== undefined) {
    filters.push('o.userId = ?');
    params.push(ownerId);
  }
  if (orderKey !== undefined) {
    filters.push('(o.id = ? OR o.orderNumber = ?)');
    params.push(orderKey, orderKey);
  }
  const [orders] = await mysql.execute<RowDataPacket[]>(
    'SELECT o.* FROM orders o' + (filters.length ? ' WHERE ' + filters.join(' AND ') : ''),
    params
  );
  const products = initDBStore().products;
  return Promise.all(orders.map(async o => {
    const [items] = await mysql.execute<RowDataPacket[]>(`
      SELECT i.*, v.productId FROM order_items i
      JOIN product_variants v ON v.id = i.variantId
      WHERE i.orderId = ?`, [o.id]);
    return {
      ...o, id: String(o.id), createdAt: new Date(o.createdAt).toISOString(),
      subtotal: Number(o.subtotal), discountAmount: Number(o.discountAmount),
      shippingFee: Number(o.shippingFee), totalAmount: Number(o.totalAmount),
      items: items.map(i => ({
        ...i, price: Number(i.price), total: Number(i.price) * i.quantity,
        productImage: products.find(p => p.id === i.productId)?.primaryImage,
      })),
    };
  }));
}

router.post('/', (req, res, next) =>
  demoCheckout ? authenticateToken(req, res, next) : next(),
async (req: AuthRequest, res, next) => {
  if (!mysql) return next();

  const { items, paymentMethod, couponCode } = req.body ?? {};
  const item = Array.isArray(items) && items.length === 1 ? items[0] : null;
  if (!item || item.productId !== 'prod-1' || String(item.size) !== '40' ||
      item.color !== 'Tiêu chuẩn' || paymentMethod !== 'COD' || couponCode) {
    return res.status(400).json({
      success: false, message: 'Chế độ thử MySQL: chỉ đặt Nike prod-1, size 40, màu Tiêu chuẩn, COD, không dùng mã giảm giá.',
    });
  }

  const quantity = Number(item.quantity);
  const fields = ['customerName', 'customerEmail', 'customerPhone', 'shippingAddress'] as const;
  const limits = [100, 150, 20, 1000];
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000 ||
      fields.some((key, i) => typeof req.body[key] !== 'string' ||
        !req.body[key].trim() || req.body[key].trim().length > limits[i])) {
    return res.status(400).json({ success: false, message: 'Kiểm tra số lượng và thông tin giao hàng.' });
  }

  try {
    // The storefront still gets its catalogue and display prices from JSON.
    const product = initDBStore().products.find(p => p.id === item.productId);
    const price = Number(product?.salePrice || product?.price);
    if (!product || !Number.isSafeInteger(price) || price <= 0) {
      return res.status(409).json({ success: false, message: 'Không tìm thấy sản phẩm hoặc giá không hợp lệ.' });
    }

    const [customerName, customerEmail, customerPhone, shippingAddress] =
      fields.map(key => req.body[key].trim());
    const id = randomUUID();
    const orderNumber = 'FBS-' + id;
    const subtotal = price * quantity;
    const shippingFee = subtotal >= 2000000 ? 0 : 30000;
    const totalAmount = subtotal + shippingFee;
    const notes = typeof req.body.note === 'string' ? req.body.note.trim().slice(0, 1000) : '';
    const order = {
      id, orderNumber, userId: req.user!.id, customerName, customerEmail, customerPhone,
      shippingAddress, status: 'PENDING', paymentStatus: 'PENDING', paymentMethod: 'COD',
      subtotal, discountAmount: 0, shippingFee, totalAmount, notes, createdAt: new Date().toISOString(),
    };
    const variantId = 'prod-1-40-standard';
    const line = {
      id: randomUUID(), orderId: id, variantId, productId: product.id, productName: product.name,
      size: '40', color: 'Tiêu chuẩn', quantity, price, total: subtotal,
    };

    const conn = await mysql.getConnection();
    try {
      await conn.beginTransaction();
      const [updated] = await conn.execute<ResultSetHeader>(`
        UPDATE product_variants SET stock = stock - ?
        WHERE id = ? AND productId = ? AND size = ? AND color = ? AND stock >= ?`,
        [quantity, variantId, line.productId, line.size, line.color, quantity]);
      if (updated.affectedRows !== 1) {
        await conn.rollback();
        return res.status(409).json({ success: false, message: 'Kho không đủ số lượng cho size đã chọn.' });
      }
      await conn.execute(`
        INSERT INTO orders
          (id, orderNumber, userId, customerName, customerEmail, customerPhone, shippingAddress,
           status, paymentStatus, paymentMethod, subtotal, discountAmount, shippingFee, totalAmount, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, orderNumber, order.userId, customerName, customerEmail, customerPhone, shippingAddress,
          order.status, order.paymentStatus, order.paymentMethod, subtotal, 0, shippingFee, totalAmount, notes]);
      await conn.execute(`
        INSERT INTO order_items (id, orderId, variantId, productName, size, color, quantity, price)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [line.id, id, variantId, line.productName, line.size, line.color, quantity, price]);
      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
    return res.status(201).json({
      success: true, message: 'Đặt hàng thử thành công!', order: { ...order, items: [line] },
    });
  } catch (error) {
    console.error('MySQL demo checkout failed:', (error as { code?: string }).code || 'unknown');
    return res.status(500).json({ success: false, message: 'Không thể lưu đơn thử vào MySQL.' });
  }
});

// GET /api/orders (Client: My Orders, Admin: All Orders)
router.get('/', authenticateToken, async (req: AuthRequest, res, next) => {
  const db = initDBStore();
  const role = req.user?.role ? req.user.role.toUpperCase() : '';

  let orders = [...db.orders];
  if (role !== 'ADMIN' && role !== 'SUPERADMIN' && role !== 'EDITOR') {
    const userEmail = req.user?.email?.toLowerCase();
    orders = orders.filter(o => 
      (req.user?.id && o.userId === req.user.id) ||
      (userEmail && o.customerEmail && o.customerEmail.toLowerCase() === userEmail)
    );
  }

  // Attach order items
  const enrichedOrders = orders.map(o => ({
    ...o,
    items: db.orderItems.filter(item => item.orderId === o.id)
  }));

  try {
    const isStaff = ['ADMIN', 'SUPERADMIN', 'EDITOR'].includes(role);
    const demoOrders = await listDemoOrders(isStaff ? undefined : req.user!.id);
    const allOrders = [...enrichedOrders, ...demoOrders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return res.json({ success: true, data: allOrders });
  } catch (error) {
    return next(error);
  }
});

// GET /api/orders/track/:query (Public Order Lookup)
router.get('/track/:query', (req, res) => {
  const query = req.params.query.trim().toLowerCase();
  const db = initDBStore();

  const matchedOrders = db.orders.filter(o => 
    o.id.toLowerCase() === query ||
    o.orderNumber.toLowerCase() === query ||
    o.customerPhone.toLowerCase() === query ||
    o.customerEmail.toLowerCase() === query
  );

  if (!matchedOrders.length) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng nào trùng khớp với thông tin của bạn' });
  }

  const enrichedOrders = matchedOrders.map(o => ({
    ...o,
    items: db.orderItems.filter(item => item.orderId === o.id)
  })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({ success: true, orders: enrichedOrders });
});

// GET /api/orders/:id
router.get('/:id', authenticateToken, async (req: AuthRequest, res, next) => {
  const { id } = req.params;
  const db = initDBStore();

  const order = db.orders.find(o => o.id === id || o.orderNumber === id);
  if (!order) {
    try {
      const isStaff = ['ADMIN', 'SUPERADMIN', 'EDITOR'].includes(req.user?.role?.toUpperCase() || '');
      const [demoOrder] = await listDemoOrders(isStaff ? undefined : req.user!.id, id);
      if (demoOrder) return res.json({ success: true, order: demoOrder });
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
    } catch (error) {
      return next(error);
    }
  }

  const items = db.orderItems.filter(item => item.orderId === order.id);
  return res.json({ success: true, order: { ...order, items } });
});

// POST /api/orders/:id/cancel (Client & Admin Cancel Order)
router.post('/:id/cancel', (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  const orderIdx = db.orders.findIndex(o => (o.id === id || o.orderNumber === id));
  if (orderIdx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
  }

  const order = db.orders[orderIdx];

  if (order.status === 'SHIPPED' || order.status === 'DELIVERED' || order.status === 'CANCELLED') {
    return res.status(400).json({ success: false, message: 'Đơn hàng đã được giao hoặc đã hủy, không thể thực hiện thao tác này' });
  }

  db.orders[orderIdx].status = 'CANCELLED';
  db.orders[orderIdx].updatedAt = new Date().toISOString();
  saveDBStore(db);

  return res.json({ success: true, message: 'Đã hủy đơn hàng thành công', order: db.orders[orderIdx] });
});

// POST /api/orders (Create Order - Client)
router.post('/', (req, res) => {
  const {
    userId,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    paymentMethod,
    items,
    couponCode,
    notes
  } = req.body;

  if (!customerName || !customerEmail || !customerPhone || !shippingAddress || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đầy đủ thông tin giao hàng và sản phẩm trong giỏ hàng' });
  }

  const db = initDBStore();

  // Find user by ID or email if not provided
  let matchedUserId = userId || null;
  if (!matchedUserId && customerEmail) {
    const existingUser = db.users.find(u => u.email.toLowerCase() === customerEmail.toLowerCase());
    if (existingUser) {
      matchedUserId = existingUser.id;
    }
  }

  let subtotal = 0;
  items.forEach((item: any) => {
    const itemPrice = Number(item.price ?? item.productPrice ?? 0);
    const qty = Math.max(1, Number(item.quantity) || 1);
    subtotal += itemPrice * qty;
  });

  let discountAmount = 0;
  if (couponCode) {
    const coupon = db.coupons.find(c => c.code.toUpperCase() === couponCode.toUpperCase() && c.isActive);
    if (coupon) {
      if (coupon.discountType === 'FIXED') {
        discountAmount = coupon.discountValue;
      } else if (coupon.discountType === 'PERCENT') {
        discountAmount = (subtotal * coupon.discountValue) / 100;
        if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
          discountAmount = coupon.maxDiscountAmount;
        }
      }
      coupon.usedCount = (coupon.usedCount || 0) + 1;
    }
  }

  const shippingFee = subtotal >= 2000000 ? 0 : 30000;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  const orderId = 'ord-' + Date.now();
  const dateStr = new Date().toISOString().replace(/[-T:.Z]/g, '').slice(0, 8);
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `FBS-${dateStr}-${randomSuffix}`;

  const newOrder = {
    id: orderId,
    orderNumber,
    userId: matchedUserId,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    status: 'PENDING',
    paymentStatus: paymentMethod === 'BANK_TRANSFER' ? 'PAID' : 'PENDING',
    paymentMethod: paymentMethod || 'COD',
    subtotal,
    discountAmount,
    shippingFee,
    totalAmount,
    notes: notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const orderItemsToInsert: any[] = [];
  items.forEach((item: any, idx: number) => {
    const itemPrice = Number(item.price ?? item.productPrice ?? 0);
    const qty = Math.max(1, Number(item.quantity) || 1);
    const itemTotal = itemPrice * qty;

    orderItemsToInsert.push({
      id: `item-${orderId}-${idx}`,
      orderId,
      productId: item.productId || item.id || `prod-${idx}`,
      productName: item.productName || item.name || 'Giày bóng đá',
      productImage: item.productImage || item.primaryImage || item.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
      size: item.size || '40',
      color: item.color || 'Default',
      price: itemPrice,
      quantity: qty,
      total: itemTotal,
      createdAt: new Date().toISOString()
    });
  });

  db.orders.push(newOrder);
  db.orderItems.push(...orderItemsToInsert);

  // Clear user cart if authenticated
  if (userId) {
    db.cartItems = db.cartItems.filter(ci => {
      const userCart = db.cart.find(c => c.userId === userId);
      return userCart ? ci.cartId !== userCart.id : true;
    });
  }

  saveDBStore(db);

  return res.status(201).json({
    success: true,
    message: 'Đặt hàng thành công! Cảm ơn bạn đã mua hàng tại Football Boots Store.',
    order: { ...newOrder, items: orderItemsToInsert }
  });
});

// PUT /api/orders/:id/status (Admin Only)
router.put('/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status, paymentStatus } = req.body || {};
  if ((status === undefined && paymentStatus === undefined) ||
      (status !== undefined && !['PENDING','PROCESSING','SHIPPED','DELIVERED','CANCELLED'].includes(status)) ||
      (paymentStatus !== undefined && !['PENDING','PAID','FAILED','REFUNDED'].includes(paymentStatus))) {
    return res.status(400).json({ success: false, message: 'Trạng thái không hợp lệ' });
  }
  const message = 'Cập nhật trạng thái đơn hàng thành công';
  try {
    const db = initDBStore();
    const order = db.orders.find(o => o.id === id);
    if (order) {
      if (status !== undefined) order.status = status;
      if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;
      else if (status === 'DELIVERED' && order.paymentMethod === 'COD' && order.paymentStatus === 'PENDING') order.paymentStatus = 'PAID';
      order.updatedAt = new Date().toISOString();
      saveDBStore(db);
      return res.json({ success: true, message, order });
    }
    if (mysql) {
      await mysql.execute(
        `UPDATE orders SET status = COALESCE(?, status),
          paymentStatus = COALESCE(?, CASE WHEN ? = 'DELIVERED' AND paymentMethod = 'COD'
            AND paymentStatus = 'PENDING' THEN 'PAID' ELSE paymentStatus END),
          updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
        [status ?? null, paymentStatus ?? null, status ?? null, id]
      );
      const [rows] = await mysql.execute<RowDataPacket[]>('SELECT * FROM orders WHERE id = ?', [id]);
      if (rows.length) return res.json({ success: true, message, order: rows[0] });
    }
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
  } catch {
    return res.status(500).json({ success: false, message: 'Không thể cập nhật trạng thái đơn hàng' });
  }
});

// DELETE /api/orders/:id (Admin Only)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  db.orders = db.orders.filter(o => o.id !== id);
  db.orderItems = db.orderItems.filter(item => item.orderId !== id);

  saveDBStore(db);
  return res.json({ success: true, message: 'Đã xóa đơn hàng' });
});

export default router;
