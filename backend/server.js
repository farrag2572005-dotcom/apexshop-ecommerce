const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const User = require('./models/User');

// Connect to Database
connectDB();

const app = express();
app.set('etag', false);

// Middlewares
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
const { handleStripeWebhook } = require('./controllers/orderController');
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Auto-seed default manager if missing
const ensureDefaultManager = async () => {
  try {
    const managerEmail = (process.env.MANAGER_EMAIL || 'manager@ecommerce.com').toLowerCase();
    const existing = await User.findOne({ email: managerEmail });
    if (!existing) {
      await User.create({
        name: 'Store Manager',
        email: managerEmail,
        password: process.env.MANAGER_PASSWORD || 'manager123456',
        role: 'manager'
      });
      console.log(`Auto-created default manager: ${managerEmail}`);
    }
  } catch (err) {
    console.error('Error ensuring default manager:', err.message);
  }
};
ensureDefaultManager();

// Routes
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const itemRoutes = require('./routes/itemRoutes');
const orderRoutes = require('./routes/orderRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/orders', orderRoutes);

// API Root route
app.get('/api', (req, res) => {
  res.json({
    message: 'E-Commerce MVC API is running smoothly',
    endpoints: {
      auth: '/api/auth/login',
      categories: '/api/categories',
      items: '/api/items',
      orders: '/api/orders'
    }
  });
});

// Serve frontend Angular production build
const fs = require('fs');
const frontendDist = path.join(__dirname, '../frontend/dist/frontend/browser');

if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.originalUrl.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Not Found - ${req.originalUrl}`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
