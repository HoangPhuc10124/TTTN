import { Router } from 'express';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// GET /api/coupons
router.get('/', (req, res) => {
  const db = initDBStore();
  return res.json({ success: true, data: db.coupons });
});

// POST /api/coupons/apply (Client check)
router.post('/apply', (req, res) => {
  const { code, orderAmount } = req.body;
  if (!code) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập mã giảm giá' });
  }

  const db = initDBStore();
  const coupon = db.coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.isActive);

  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Mã giảm giá không tồn tại hoặc đã hết hạn' });
  }

  const amount = Number(orderAmount) || 0;
  if (coupon.minOrderAmount && amount < coupon.minOrderAmount) {
    return res.status(400).json({
      success: false,
      message: `Mã giảm giá này chỉ áp dụng cho đơn hàng tối thiểu ${coupon.minOrderAmount.toLocaleString('vi-VN')} đ`
    });
  }

  let discount = 0;
  if (coupon.discountType === 'FIXED') {
    discount = coupon.discountValue;
  } else {
    discount = (amount * coupon.discountValue) / 100;
    if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
      discount = coupon.maxDiscountAmount;
    }
  }

  return res.json({
    success: true,
    message: 'Áp dụng mã giảm giá thành công!',
    coupon: {
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      calculatedDiscount: discount
    }
  });
});

// POST /api/coupons (Admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { code, discountType, discountValue, minOrderAmount, maxDiscountAmount, usageLimit, endDate } = req.body;

  if (!code || !discountValue) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập mã và giá trị giảm giá' });
  }

  const db = initDBStore();
  const newCoupon = {
    id: 'cp-' + Date.now(),
    code: code.toUpperCase(),
    discountType: discountType || 'FIXED',
    discountValue: Number(discountValue),
    minOrderAmount: Number(minOrderAmount) || 0,
    maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
    usageLimit: Number(usageLimit) || 100,
    usedCount: 0,
    startDate: new Date().toISOString(),
    endDate: endDate || '2026-12-31',
    isActive: true,
    createdAt: new Date().toISOString()
  };

  db.coupons.push(newCoupon);
  saveDBStore(db);
  return res.status(201).json({ success: true, message: 'Tạo mã giảm giá thành công', coupon: newCoupon });
});

// DELETE /api/coupons/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  db.coupons = db.coupons.filter(c => c.id !== id);
  saveDBStore(db);
  return res.json({ success: true, message: 'Xóa mã giảm giá thành công' });
});

export default router;
