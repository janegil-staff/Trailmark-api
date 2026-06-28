// src/lib/db.js
// Single Mongoose connection. MONGO_URI from env; fail loud if missing so a
// misconfigured deploy doesn't silently run without a database.

import mongoose from "mongoose";

export async function connectDb() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not set");
  }
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log("[db] connected");
}
