const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskmanager';
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Standard MongoDB Connection failed: ${error.message}`);
    console.log('Attempting to launch MongoMemoryServer as fallback...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      const conn = await mongoose.connect(uri);
      console.log(`InMemory MongoDB Connected: ${conn.connection.host}`);
    } catch (memError) {
      console.error(`MongoDB Memory Server Fallback Error: ${memError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
