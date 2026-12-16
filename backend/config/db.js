import mongoose from "mongoose";

/* Connects Mongoose to MongoDB at startup */

export const connectMongoDatabase = async () => {
  try {
    await mongoose.connect(process.env.DB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4,
    });
    console.log(`MongoDB connected with server ${mongoose.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }

  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err.message);
  });
};
