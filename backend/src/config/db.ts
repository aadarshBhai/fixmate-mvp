import mongoose from 'mongoose';
import { env } from './env';

let embeddedServer: { stop: () => Promise<boolean> } | null = null;

export async function connectDB(): Promise<void> {
  mongoose.set('strictQuery', true);

  if (env.useEmbeddedMongo) {
    // Development-only local MongoDB instance via mongodb-memory-server (never used in production).
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create({
      instance: { dbName: 'fixmate' },
    });
    embeddedServer = mongod;
    const uri = mongod.getUri();
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('Connected to temporary embedded local MongoDB (dev preview mode; data resets on restart).');
    return;
  }

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  if (embeddedServer) {
    await embeddedServer.stop();
    embeddedServer = null;
  }
}
