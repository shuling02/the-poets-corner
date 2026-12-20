
const User = require('../models/User');

// Check whether the user is logged in
const requireAuth = async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        message: 'Please log in to continue.'
      });
    }

    const user = await User.findById(req.session.userId)
      .select('-password');

    if (!user) {
      return res.status(401).json({
        message: 'User not found. Please log in again.'
      });
    }

    req.currentUser = user;
    next();

  } catch (error) {
    res.status(500).json({
      message: 'Authentication error.',
      error: error.message
    });
  }
};

// Check whether the logged-in user is an administrator
const requireAdmin = (req, res, next) => {
  if (!req.currentUser || req.currentUser.role !== 'admin') {
    return res.status(403).json({
      message: 'Access denied. Administrator privileges required.'
    });
  }

  next();
};

module.exports = {
  requireAuth,
  requireAdmin
};
