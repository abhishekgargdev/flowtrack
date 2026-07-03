import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<{ isConnected: boolean; error?: string }> {
  if (!MONGODB_URI) {
    return { isConnected: false, error: 'MONGODB_URI is not defined. Running in high-fidelity mock/local store mode.' };
  }

  if (cached.conn) {
    return { isConnected: true };
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      dbName: process.env.MONGODB_DB_NAME || 'flowtrack',
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
    return { isConnected: true };
  } catch (e: unknown) {
    cached.promise = null;
    const msg = e instanceof Error ? e.message : 'Unknown MongoDB connection error';
    console.error('MongoDB connection failure:', msg);
    return { isConnected: false, error: msg };
  }
}

export function isMongoDBConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}
