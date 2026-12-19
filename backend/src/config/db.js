import mongoose from 'mongoose';

/**
 * Connects to MongoDB Atlas using Mongoose.
 * Exits the process on initial connection failure so Render/process managers restart cleanly.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not defined');
  }

  const conn = await mongoose.connect(mongoUri, {
    autoIndex: process.env.NODE_ENV !== 'production',
  });

  console.log(`MongoDB connected: ${conn.connection.host}`);
};

export default connectDB;

