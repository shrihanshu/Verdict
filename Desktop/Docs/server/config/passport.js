const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const AppleStrategy = require('passport-apple');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Google OAuth Strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || '650223156460-kuqre4maniu8a5uteq5430guf94eqcbc.apps.googleusercontent.com',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'your-google-client-secret',
    callbackURL: "/api/oauth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists
      let user = await User.findOne({ email: profile.emails[0].value });
      
      if (user) {
        // Update user's Google ID if not set
        if (!user.googleId) {
          user.googleId = profile.id;
          await user.save();
        }
        return done(null, user);
      }
      
      // Create new user
      user = new User({
        username: profile.displayName || profile.emails[0].value.split('@')[0],
        email: profile.emails[0].value,
        googleId: profile.id,
        avatar: profile.photos[0]?.value,
        isOnline: true,
        lastSeen: new Date()
      });
      
      await user.save();
      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
));

// Apple OAuth Strategy
passport.use(new AppleStrategy({
    clientID: process.env.APPLE_CLIENT_ID || 'your-apple-client-id',
    teamID: process.env.APPLE_TEAM_ID || 'your-team-id',
    keyID: process.env.APPLE_KEY_ID || 'your-key-id',
    privateKeyLocation: process.env.APPLE_PRIVATE_KEY_PATH || './apple-key.p8',
    callbackURL: "/api/oauth/apple/callback",
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, idToken, profile, done) => {
    try {
      // Apple doesn't always provide email in profile
      const email = profile.email || req.body.email;
      
      if (!email) {
        return done(new Error('Email is required for Apple sign-in'), null);
      }
      
      // Check if user already exists
      let user = await User.findOne({ email: email });
      
      if (user) {
        // Update user's Apple ID if not set
        if (!user.appleId) {
          user.appleId = profile.id;
          await user.save();
        }
        return done(null, user);
      }
      
      // Create new user
      user = new User({
        username: profile.name?.firstName || email.split('@')[0],
        email: email,
        appleId: profile.id,
        isOnline: true,
        lastSeen: new Date()
      });
      
      await user.save();
      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
));

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport; 