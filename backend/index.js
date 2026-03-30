import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import productsRouter from './routes/products.js';
import ordersRouter from './routes/orders.js';
import usersRouter from './routes/users.js';
import authRouter from './routes/auth-v2.js';
import sellersRouter from './routes/sellers.js';
import categoriesRouter from './routes/categories.js';
import notificationsRouter from './routes/notifications.js';
import orderItemsRouter from './routes/orderItems.js';
import paymentsRouter from './routes/payments.js';
import stripeRouter from './routes/stripe.js';
import paystackRouter from './routes/paystack.js';
import reviewsRouter from './routes/reviews.js';
import cartRouter from './routes/cart.js';
import wishlistRouter from './routes/wishlist.js';
import auditLogRouter from './routes/auditLog.js';
import uploadsRouter from './routes/uploads.js';
import contactMessagesRouter from './routes/contactMessages.js';
import { verifyToken } from './middleware/authMiddleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

const PUBLIC_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const requireAuthForMutations = (req, res, next) => {
  if (PUBLIC_METHODS.has(req.method)) {
    return next();
  }
  return verifyToken(req, res, next);
};

// Routes
app.use('/api/auth', authRouter);
app.use('/api/stripe', stripeRouter);
app.use('/api/paystack', paystackRouter);
app.use('/api/uploads', verifyToken, uploadsRouter);
app.use('/api/products', requireAuthForMutations, productsRouter);
app.use('/api/categories', requireAuthForMutations, categoriesRouter);
app.use('/api/users', verifyToken, usersRouter);
app.use('/api/sellers', verifyToken, sellersRouter);
app.use('/api/orders', verifyToken, ordersRouter);
app.use('/api/order-items', verifyToken, orderItemsRouter);
app.use('/api/order_items', verifyToken, orderItemsRouter);
app.use('/api/payments', verifyToken, paymentsRouter);
app.use('/api/reviews', verifyToken, reviewsRouter);
app.use('/api/cart', verifyToken, cartRouter);
app.use('/api/carts', verifyToken, cartRouter);
app.use('/api/wishlist', verifyToken, wishlistRouter);
app.use('/api/wishlists', verifyToken, wishlistRouter);
app.use('/api/notifications', verifyToken, notificationsRouter);
app.use('/api/notification', verifyToken, notificationsRouter);
app.use('/api/audit-log', verifyToken, auditLogRouter);
app.use('/api/audit_log', verifyToken, auditLogRouter);
app.use('/api/contact-messages', contactMessagesRouter);
app.use('/api/contact_messages', contactMessagesRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running', timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`API health check: http://localhost:${PORT}/api/health`);
});
