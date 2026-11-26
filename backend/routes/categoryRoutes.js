const express = require('express');
const router = express.Router();
const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');
const { protectManager } = require('../middlewares/authMiddleware');

// Public routes
router.get('/', getCategories);
router.get('/:id', getCategoryById);

// Protected Manager routes
router.post('/', protectManager, createCategory);
router.put('/:id', protectManager, updateCategory);
router.delete('/:id', protectManager, deleteCategory);

module.exports = router;

