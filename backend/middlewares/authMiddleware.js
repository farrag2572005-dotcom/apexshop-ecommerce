const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Strictly protect manager routes
const protectManager = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, token missing' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findById(decoded.id).select('-password');

    if (!user || user.role !== 'manager') {
      return res.status(403).json({ success: false, message: 'Access denied: Manager only' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
  }
};

// Optional auth to detect manager for endpoints like GET items
const optionalAuth = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
      const user = await User.findById(decoded.id).select('-password');
      if (user && user.role === 'manager') {
        req.user = user;
      }
    } catch (e) {
      // Ignore token failure for optional auth
    }
  }
  next();
};

module.exports = { protectManager, optionalAuth };

