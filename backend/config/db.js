const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('==================================================');
    console.error('DATABASE CONNECTION WARNING:');
    console.error(error.message);
    console.error('\nIf you see a connection error, please ensure:');
    console.error('1. Your current IP address is whitelisted in your MongoDB Atlas cluster (Network Access -> Add IP Address -> Allow Access From Anywhere [0.0.0.0/0]).');
    console.error('2. The connection string in backend/.env is correct.');
    console.error('==================================================');
  }
};

module.exports = connectDB;
