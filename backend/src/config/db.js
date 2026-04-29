const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/nexus', {
      // options not strictly needed in Mongoose 6+, but good practice
    });
    console.log(`\n🪐 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.log('Using fallback local JSON storage for development...');
    // In a real prod environment we would exit: process.exit(1);
  }
};

module.exports = connectDB;
