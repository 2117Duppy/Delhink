const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      autoIndex: true, // Ensure indexes are created automatically
    });
    console.log('✅ MongoDB Connected Successfully');
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message);
    process.exit(1); // Exit process if MongoDB is unreachable
  }
};

// Listen for connection errors after initial connection
mongoose.connection.on('error', err => {
  console.error('MongoDB Runtime Error:', err);
});

module.exports = connectDB;
