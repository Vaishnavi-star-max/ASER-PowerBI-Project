import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './config.js';

let memoryServer: MongoMemoryServer | null = null;

export async function connectDb() {
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(env.MONGO_URI);
    return;
  } catch (err) {
    console.error('MongoDB Error Details:', err);
    const canFallback = env.NODE_ENV !== 'production';
    if (!canFallback) throw err;

    console.warn('MongoDB connection failed. Falling back to in-memory MongoDB (dev only).');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'shikshatrack' },
    });
    await mongoose.connect(memoryServer.getUri());
  }
}

export async function stopDb() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
