import { Router } from 'express';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

// GET /api/orders (Client: My Orders, Admin: All Orders)
router.get('/', authenticateToken, (req: AuthRequest, res) => {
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

  enrichedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({ success: true, data: enrichedOrders });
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
router.get('/:id', authenticateToken, (req: AuthRequest, res) => {
  const { id } = req.params;
  const db = initDBStore();

  const order = db.orders.find(o => o.id === id || o.orderNumber === id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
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
router.put('/:id/status', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status, paymentStatus } = req.body;
  const db = initDBStore();

  const idx = db.orders.findIndex(o => o.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
  }

  if (status) db.orders[idx].status = status;
  if (paymentStatus) db.orders[idx].paymentStatus = paymentStatus;
  db.orders[idx].updatedAt = new Date().toISOString();

  saveDBStore(db);
  return res.json({ success: true, message: 'Cập nhật trạng thái đơn hàng thành công', order: db.orders[idx] });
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
