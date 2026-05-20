const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Helper function to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { userId: user._id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Google OAuth routes
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get('/google/callback',
  passport.authenticate('google', { session: false }),
  (req, res) => {
    try {
      const token = generateToken(req.user);
      
      // Redirect to frontend with token
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}/oauth-callback?token=${token}&provider=google`);
    } catch (error) {
      console.error('Google OAuth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}/oauth-callback?error=Authentication failed`);
    }
  }
);

// Apple OAuth routes
router.get('/apple',
  passport.authenticate('apple', { scope: ['name', 'email'] })
);

router.post('/apple/callback',
  passport.authenticate('apple', { session: false }),
  (req, res) => {
    try {
      const token = generateToken(req.user);
      
      // For Apple, we need to handle the response differently
      res.json({
        success: true,
        token,
        user: req.user,
        provider: 'apple'
      });
    } catch (error) {
      console.error('Apple OAuth callback error:', error);
      res.status(500).json({
        success: false,
        error: 'Authentication failed'
      });
    }
  }
);

// OAuth callback handler for frontend
router.get('/callback', async (req, res) => {
  try {
    const { token, provider, error } = req.query;
    
    if (error) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}/oauth-callback?error=${error}`);
    }
    
    if (!token) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}/oauth-callback?error=No token provided`);
    }
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}/oauth-callback?error=User not found`);
    }
    
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}/oauth-callback?token=${token}&provider=${provider}`);
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}/oauth-callback?error=Authentication failed`);
  }
});

module.exports = router; 