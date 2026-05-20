const mongoose = require('mongoose');
require('dotenv').config();

// Your MongoDB Atlas URI
const MONGODB_URI = 'mongodb+srv://mshrihanshu:Prince123@document.3pa0s3j.mongodb.net/collaborative-editor?retryWrites=true&w=majority&appName=Document';

console.log('Testing MongoDB Atlas connection...');
console.log('URI:', MONGODB_URI.replace(/\/\/.*@/, '//***:***@')); // Hide credentials in logs

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('MongoDB Atlas connected successfully!');
  console.log('Database:', mongoose.connection.name);
  console.log('Host:', mongoose.connection.host);
  console.log('Port:', mongoose.connection.port);
  
  // Test creating a collection
  return mongoose.connection.db.listCollections().toArray();
})
.then((collections) => {
  console.log('Collections in database:', collections.map(c => c.name));
  console.log('Connection test completed successfully!');
  process.exit(0);
})
.catch((error) => {
  console.error('MongoDB connection failed:');
  console.error('Error:', error.message);
  
  if (error.message.includes('Authentication failed')) {
    console.log('\nPossible solutions:');
    console.log('1. Check your username and password');
    console.log('2. Make sure your IP is whitelisted in MongoDB Atlas');
    console.log('3. Verify your database user has the correct permissions');
  } else if (error.message.includes('ENOTFOUND')) {
    console.log('\nPossible solutions:');
    console.log('1. Check your internet connection');
    console.log('2. Verify the cluster name in your connection string');
  }
  
  process.exit(1);
}); 