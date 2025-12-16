import { MongoClient } from 'mongodb';

let db;
let client;

export const connectToDatabase = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is required');
    }

    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    
    db = client.db(process.env.DB_NAME || 'coffee_shop');
    
    console.log('✅ Connected to MongoDB successfully!');
    
    // Test connection by listing collections
    const collections = await db.listCollections().toArray();
    console.log(`📚 Available collections: ${collections.map(c => c.name).join(', ')}`);
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('💡 Make sure MongoDB is running on localhost:27017');
    process.exit(1);
  }
};

export const getDatabase = () => {
  if (!db) {
    throw new Error('Database not connected. Call connectToDatabase() first.');
  }
  return db;
};

export const closeDatabaseConnection = async () => {
  if (client) {
    await client.close();
    console.log('📭 MongoDB connection closed');
  }
};