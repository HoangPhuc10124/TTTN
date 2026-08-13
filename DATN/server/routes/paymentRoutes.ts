import { Router } from 'express';
import { paymentManager } from '../payments/paymentManager';
import { PaymentMethodCode } from '../payments/types';
import { initDBStore, saveDBStore } from '../services/dbStore';

const router = Router();

// GET /api/payments/methods
router.get('/methods', (req, res) => {
  const methods = paymentManager.getAvailableMethods();
  return res.json({ success: true, data: methods });
});

// POST /api/payments/init
router.post('/init', async (req, res) => {
  try {
    const { orderId, paymentMethod } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Thiếu mã đơn hàng (orderId)' });
    }

    const db = initDBStore();
    const order = db.orders.find(o => o.id === orderId || o.orderNumber === orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
    }

    const methodCode = (paymentMethod || order.paymentMethod || 'SEPAY_VIETQR') as PaymentMethodCode;

    const result = await paymentManager.createPayment(methodCode, {
      orderId: order.id,
      orderNumber: order.orderNumber,
      amount: order.totalAmount,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      notes: order.notes,
    });

    return res.json({ success: true, data: result });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message || 'Lỗi khởi tạo thanh toán' });
  }
});

// POST /api/payments/verify
router.post('/verify', async (req, res) => {
  try {
    const { orderId, transactionRef, paymentMethod } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin đơn hàng' });
    }

    const db = initDBStore();
    const orderIndex = db.orders.findIndex(o => o.id === orderId || o.orderNumber === orderId);
    if (orderIndex === -1) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
    }

    const order = db.orders[orderIndex];
    const methodCode = (paymentMethod || order.paymentMethod || 'SEPAY_VIETQR') as PaymentMethodCode;

    const result = await paymentManager.verifyPayment(methodCode, {
      orderId: order.id,
      orderNumber: order.orderNumber,
      transactionRef,
      amount: order.totalAmount,
    });

    if (result.isPaid) {
      db.orders[orderIndex].paymentStatus = 'PAID';
      db.orders[orderIndex].status = 'CONFIRMED';
      db.orders[orderIndex].updatedAt = new Date().toISOString();
      saveDBStore(db);
    }

    return res.json({ success: true, data: result, order: db.orders[orderIndex] });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message || 'Lỗi xác thực thanh toán' });
  }
});

// POST /api/payments/webhook/:provider
router.post('/webhook/:provider', async (req, res) => {
  try {
    const { provider } = req.params;
    const body = req.body;
    console.log(`[Webhook received for ${provider}]:`, body);

    const db = initDBStore();
    // SePay / PayOS / MoMo Webhook logic
    const content = body.content || body.description || body.orderId || '';
    const matchingOrderIndex = db.orders.findIndex(o => content.includes(o.orderNumber) || content.includes(o.id));

    if (matchingOrderIndex !== -1) {
      db.orders[matchingOrderIndex].paymentStatus = 'PAID';
      db.orders[matchingOrderIndex].status = 'CONFIRMED';
      db.orders[matchingOrderIndex].updatedAt = new Date().toISOString();
      saveDBStore(db);
      return res.json({ success: true, message: 'Webhook xử lý cập nhật trạng thái đơn hàng thành công' });
    }

    return res.json({ success: true, message: 'Webhook đã ghi nhận' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
