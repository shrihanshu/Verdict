const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid token. User not found.' });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired.' });
    }
    res.status(500).json({ error: 'Server error.' });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      if (user) {
        req.user = user;
        req.token = token;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication for optional routes
    next();
  }
};

const requirePermission = (permission) => {
  return async (req, res, next) => {
    try {
      const { documentId } = req.params;
      const Document = require('../models/Document');
      
      const document = await Document.findById(documentId);
      if (!document) {
        return res.status(404).json({ error: 'Document not found.' });
      }

      if (!document.hasPermission(req.user._id, permission)) {
        return res.status(403).json({ 
          error: `Insufficient permissions. Required: ${permission}` 
        });
      }

      req.document = document;
      next();
    } catch (error) {
      res.status(500).json({ error: 'Server error.' });
    }
  };
};

module.exports = { auth, optionalAuth, requirePermission }; 