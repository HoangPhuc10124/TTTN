import express from 'express';
import path from 'path';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';

// Import Routes
import authRoutes from './server/routes/authRoutes';
import productRoutes from './server/routes/productRoutes';
import categoryRoutes from './server/routes/categoryRoutes';
import brandRoutes from './server/routes/brandRoutes';
import orderRoutes from './server/routes/orderRoutes';
import userRoutes from './server/routes/userRoutes';
import couponRoutes from './server/routes/couponRoutes';
import bannerRoutes from './server/routes/bannerRoutes';
import newsRoutes from './server/routes/newsRoutes';
import reviewRoutes from './server/routes/reviewRoutes';
import cartRoutes from './server/routes/cartRoutes';
import wishlistRoutes from './server/routes/wishlistRoutes';
import settingRoutes from './server/routes/settingRoutes';
import dashboardRoutes from './server/routes/dashboardRoutes';
import uploadRoutes from './server/routes/uploadRoutes';
import paymentRoutes from './server/routes/paymentRoutes';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Security & Middleware
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Static uploads directory
  const uploadsPath = path.join(process.cwd(), 'uploads');
  app.use('/uploads', express.static(uploadsPath));

  // Healthcheck API
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Football Boots E-Commerce API' });
  });

  // API Routes Mounting
  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/brands', brandRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/coupons', couponRoutes);
  app.use('/api/banners', bannerRoutes);
  app.use('/api/news', newsRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/wishlist', wishlistRoutes);
  app.use('/api/settings', settingRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/payments', paymentRoutes);

  // Catch-all for unmatched /api routes to prevent falling through to Vite HTML
  app.use('/api/*', (req, res) => {
    res.status(404).json({ success: false, message: `Endpoint API không tồn tại: ${req.originalUrl}` });
  });

  // Global Express error handler for API
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('API Error:', err);
    res.status(500).json({ success: false, message: err.message || 'Lỗi hệ thống máy chủ' });
  });

  // Vite Middleware integration for SPA dev mode / production static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[FB STORE] Express Fullstack Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
