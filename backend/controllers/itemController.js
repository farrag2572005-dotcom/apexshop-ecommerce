const Item = require('../models/Item');

// Helper to filter fields based on user role
const formatItemForRole = (itemDoc, isManager) => {
  const item = itemDoc.toObject ? itemDoc.toObject() : { ...itemDoc };
  if (!isManager) {
    // Hide exact quantity from public users
    delete item.quantity;
    item.inStock = itemDoc.quantity > 0;
  }
  return item;
};

// @desc    Get all items (Supports category filtering, search)
// @route   GET /api/items
// @access  Public / Manager
exports.getItems = async (req, res) => {
  try {
    const isManager = !!(req.user && req.user.role === 'manager');
    const { category, search, inStockOnly } = req.query;

    const query = {};

    if (category) {
      query.category = category;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    if (!isManager || inStockOnly === 'true') {
      // For public users, only show available items
      query.isAvailable = true;
    }

    const items = await Item.find(query)
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    const formattedItems = items.map((item) => formatItemForRole(item, isManager));

    res.status(200).json({
      success: true,
      count: formattedItems.length,
      data: formattedItems
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single item by ID
// @route   GET /api/items/:id
// @access  Public / Manager
exports.getItemById = async (req, res) => {
  try {
    const isManager = !!(req.user && req.user.role === 'manager');
    const item = await Item.findById(req.params.id).populate('category', 'name');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    const formatted = formatItemForRole(item, isManager);

    res.status(200).json({
      success: true,
      data: formatted
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new item
// @route   POST /api/items
// @access  Protected (Manager)
exports.createItem = async (req, res) => {
  try {
    const { name, description, price, quantity, category, imageUrl, isAvailable } = req.body;

    if (!name || !description || price === undefined || quantity === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, description, price, quantity, category'
      });
    }

    const item = await Item.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      quantity: Number(quantity),
      category,
      imageUrl: imageUrl || '',
      isAvailable: isAvailable !== undefined ? isAvailable : true
    });

    const populatedItem = await Item.findById(item._id).populate('category', 'name');

    res.status(201).json({
      success: true,
      data: populatedItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update item
// @route   PUT /api/items/:id
// @access  Protected (Manager)
exports.updateItem = async (req, res) => {
  try {
    const { name, description, price, quantity, category, imageUrl, isAvailable } = req.body;

    let item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    if (name) item.name = name.trim();
    if (description) item.description = description.trim();
    if (price !== undefined) item.price = Number(price);
    if (quantity !== undefined) item.quantity = Number(quantity);
    if (category) item.category = category;
    if (imageUrl !== undefined) item.imageUrl = imageUrl;
    if (isAvailable !== undefined) item.isAvailable = isAvailable;

    await item.save();

    const updatedItem = await Item.findById(item._id).populate('category', 'name');

    res.status(200).json({
      success: true,
      data: updatedItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete item
// @route   DELETE /api/items/:id
// @access  Protected (Manager)
exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    await Item.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Item deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

