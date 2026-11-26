const express = require('express');
const router = express.Router();
const {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem
} = require('../controllers/itemController');
const { protectManager, optionalAuth } = require('../middlewares/authMiddleware');

// Public routes (Manager token is optional: if passed, quantity is revealed)
router.get('/', optionalAuth, getItems);
router.get('/:id', optionalAuth, getItemById);

// Protected Manager routes
router.post('/', protectManager, createItem);
router.put('/:id', protectManager, updateItem);
router.delete('/:id', protectManager, deleteItem);

module.exports = router;

