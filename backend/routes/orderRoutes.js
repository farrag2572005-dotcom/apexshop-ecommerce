const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  getDashboardStats,
  getOrderPaymentStatus
} = require('../controllers/orderController');
const { protectManager } = require('../middlewares/authMiddleware');

// Public route to place orders from the "Buy" page
router.post('/', createOrder);
router.get('/:id/status', getOrderPaymentStatus);

// Protected Manager routes
router.get('/stats/summary', protectManager, getDashboardStats);
router.get('/', protectManager, getOrders);
router.get('/:id', protectManager, getOrderById);
router.patch('/:id', protectManager, updateOrder);

module.exports = router;
