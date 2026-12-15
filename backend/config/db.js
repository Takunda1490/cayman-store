import mongoose from "mongoose";

export const connectMongoDatabase = async () => {
  try {
    await mongoose.connect(process.env.DB_URI);
    console.log(`MongoDB connected with server ${mongoose.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }

  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err.message);
  });
};
