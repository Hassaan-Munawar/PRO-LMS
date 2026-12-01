import mongoose from "mongoose";
import { logger } from "../utils/logger.js";
import { env } from "./env.js";

const globalCache = globalThis.__prolmsMongooseCache || {
  conn: null,
  promise: null
};

globalThis.__prolmsMongooseCache = globalCache;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1 && globalCache.conn) {
    return globalCache.conn;
  }

  mongoose.set("strictQuery", true);

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(env.MONGODB_URI, {
        autoIndex: env.NODE_ENV !== "production",
        serverSelectionTimeoutMS: 10000
      })
      .then((connection) => {
        logger.info("MongoDB connected", {
          host: connection.connection.host,
          database: connection.connection.name
        });
        globalCache.conn = connection;
        return connection;
      })
      .catch((error) => {
        globalCache.promise = null;
        throw error;
      });
  }

  return globalCache.promise;
}

export async function disconnectDatabase() {
  globalCache.promise = null;
  globalCache.conn = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close(false);
    logger.info("MongoDB disconnected");
  }
}
