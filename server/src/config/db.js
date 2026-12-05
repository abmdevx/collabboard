import mongoose from "mongoose";
import { env } from "./env.js";

const CONNECTED = 1;

/** True when MongoDB is connected; otherwise the app runs on the in-memory store. */
export const isDbConnected = () => mongoose.connection.readyState === CONNECTED;

export async function connectDatabase() {
  if (!env.mongoUri) {
    console.warn("MONGO_URI is not set. Running with in-memory fallback only.");
    return;
  }

  try {
    await mongoose.connect(env.mongoUri);
    console.log("MongoDB connected.");
  } catch (error) {
    console.error("MongoDB connection failed. Running with in-memory fallback.", error.message);
  }
}
