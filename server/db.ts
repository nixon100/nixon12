import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export interface MongoStatus {
  connected: boolean;
  state: 'connected' | 'connecting' | 'disconnected' | 'placeholder_detected' | 'error';
  database: string;
  message: string;
}

let connectionStatus: MongoStatus = {
  connected: false,
  state: 'disconnected',
  database: 'xapic_kids',
  message: 'Initializing MongoDB connection...'
};

export function getMongoStatus(): MongoStatus {
  return connectionStatus;
}

export async function connectMongo(): Promise<boolean> {
  let rawUri = process.env.MONGODB_URI?.trim() || '';

  if (!rawUri) {
    connectionStatus = {
      connected: false,
      state: 'disconnected',
      database: 'xapic_kids',
      message: 'MONGODB_URI is not set in .env'
    };
    console.warn('⚠️ [MongoDB] MONGODB_URI is not configured in .env');
    return false;
  }

  // Clean whitespace inside URI (e.g. 'user: password@' or spaces around host)
  let uri = rawUri
    .replace(/:\s+/g, ':')
    .replace(/\s+@/g, '@')
    .replace(/\s+/g, '')
    .trim();

  // If database name is not specified before query params, append /xapic_kids
  if (uri.endsWith('.mongodb.net/')) {
    uri = uri + 'xapic_kids?retryWrites=true&w=majority';
  } else if (uri.endsWith('.mongodb.net')) {
    uri = uri + '/xapic_kids?retryWrites=true&w=majority';
  }

  if (uri.includes('<db_password>') || uri.includes('<password>')) {
    connectionStatus = {
      connected: false,
      state: 'placeholder_detected',
      database: 'xapic_kids',
      message: "Replace '<db_password>' with your actual MongoDB Atlas password in .env"
    };
    console.warn("⚠️ [MongoDB] Placeholder '<db_password>' detected in .env MONGODB_URI.");
    console.warn("👉 To connect live MongoDB Atlas: Replace <db_password> in .env with your database user password.");
    console.info("⚡ In-memory/fallback mode is active. Website works normally.");
    return false;
  }

  try {
    connectionStatus = {
      connected: false,
      state: 'connecting',
      database: 'xapic_kids',
      message: 'Connecting to MongoDB Atlas...'
    };

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      dbName: 'xapic_kids'
    });

    connectionStatus = {
      connected: true,
      state: 'connected',
      database: mongoose.connection.name || 'xapic_kids',
      message: 'Connected to MongoDB Atlas'
    };

    console.log(`✅ [MongoDB] Successfully connected to database: ${connectionStatus.database}`);
    return true;
  } catch (error: any) {
    connectionStatus = {
      connected: false,
      state: 'error',
      database: 'xapic_kids',
      message: error?.message || 'Failed to connect to MongoDB'
    };
    console.error('❌ [MongoDB] Connection error:', error?.message);
    console.info('⚡ In-memory/fallback mode is active. Website works normally.');
    return false;
  }
}
