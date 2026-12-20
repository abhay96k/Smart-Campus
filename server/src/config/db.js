import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (uri && uri !== 'mongodb://localhost:27017/smart_campus' && uri !== 'your_mongodb_atlas_connection_string_here') {
    try {
      console.log('Connecting to MongoDB via MONGO_URI...');
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log('MongoDB Connected successfully to MongoDB Atlas/URI');
      return;
    } catch (err) {
      console.warn('Could not connect to provided MONGO_URI:', err.message);
      console.log('Falling back to local/in-memory MongoDB for seamless development...');
    }
  }

  // Fallback to local MongoDB or MongoMemoryServer
  try {
    const localUri = 'mongodb://127.0.0.1:27017/smart_campus';
    await mongoose.connect(localUri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log('Connected to local MongoDB instance on port 27017');
    return;
  } catch (localErr) {
    console.log('Local MongoDB not running. Initializing in-memory MongoDB for local dev...');
  }

  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create({
      instance: {
        dbName: 'smart_campus_dev'
      }
    });
    const memoryUri = mongod.getUri();
    await mongoose.connect(memoryUri);
    console.log('Connected to MongoMemoryServer at:', memoryUri);
    console.log('(Dev database running in-memory. Set MONGO_URI in .env to connect to MongoDB Atlas)');
  } catch (memErr) {
    console.error('Fatal: Failed to connect to any MongoDB instance:', memErr.message);
    process.exit(1);
  }
};
