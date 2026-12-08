const mongoose = require('mongoose');

/**
 * Establishes a connection to MongoDB using Mongoose.
 * Fails fast if MONGO_URI is missing or the connection fails.
 *
 * @returns {Promise<mongoose.Connection>} Active Mongoose connection instance.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('MongoDB connection error: MONGO_URI is not defined in environment variables.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn.connection;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

