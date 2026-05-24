const mongoose = require('mongoose');

const LOCAL_MONGO_URI = 'mongodb://127.0.0.1:27017/rentalapp';

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || LOCAL_MONGO_URI;

  try {
    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    const primaryError = error?.message || 'Unknown MongoDB connection error';

    if (mongoUri !== LOCAL_MONGO_URI) {
      console.warn(`Primary MongoDB connection failed: ${primaryError}`);
      console.warn(`Retrying with local MongoDB at ${LOCAL_MONGO_URI}`);

      try {
        const conn = await mongoose.connect(LOCAL_MONGO_URI, {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        });

        console.log(`MongoDB connected: ${conn.connection.host}`);
        return;
      } catch (fallbackError) {
        console.error(`Local MongoDB connection error: ${fallbackError.message}`);
        process.exit(1);
      }
    }

    console.error(`MongoDB connection error: ${primaryError}`);
    process.exit(1);
  }
};

module.exports = connectDB;
