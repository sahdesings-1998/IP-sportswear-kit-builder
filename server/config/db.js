const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer = null;

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  const forceMemory = process.env.USE_MEMORY_DB === 'true';
  const isProd = process.env.NODE_ENV === 'production';

  if (!forceMemory && uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      console.log('MongoDB connected');
      return { inMemory: false };
    } catch (err) {
      if (isProd) {
        throw new Error(`MongoDB connection failed in production: ${err.message}`);
      }
      console.warn(`Local MongoDB unavailable (${err.message}). Falling back to in-memory MongoDB...`);
    }
  } else if (isProd && !forceMemory) {
    throw new Error('MONGODB_URI must be set in production.');
  }

  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log('MongoDB connected (mongodb-memory-server)');
  return { inMemory: true };
}

async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDatabase, disconnectDatabase };
