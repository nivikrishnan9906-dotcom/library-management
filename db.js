const mongoose = require('mongoose');

let cached = global.__mongooseConnection;
if (!cached) cached = global.__mongooseConnection = { conn: null, promise: null };

async function connectDB() {
  if (cached.conn) return cached.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not configured. Add it in Vercel Environment Variables.');
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, { bufferCommands: false }).then(m => m);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
module.exports = connectDB;
