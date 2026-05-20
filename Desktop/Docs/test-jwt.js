const jwt = require('jsonwebtoken');
require('dotenv').config();

console.log('Testing JWT configuration...');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Set' : 'Not set');
console.log('JWT_EXPIRES_IN:', process.env.JWT_EXPIRES_IN || 'Not set');

// Test JWT token creation
const testUser = {
  userId: 'test-user-id',
  username: 'testuser',
  email: 'test@example.com'
};

try {
  // Create a test token
  const token = jwt.sign(
    { userId: testUser.userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
  
  console.log('JWT token created successfully!');
  console.log('Token:', token.substring(0, 50) + '...');
  
  // Verify the token
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  console.log('Token verified successfully!');
  console.log('Decoded payload:', decoded);
  
  console.log('JWT configuration is working correctly!');
} catch (error) {
  console.error('JWT test failed:', error.message);
  process.exit(1);
} 