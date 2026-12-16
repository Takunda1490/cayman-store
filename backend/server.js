import app from "./app.js";
import dotenv from "dotenv";
import { connectMongoDatabase } from "./config/db.js";
import { Paynow } from "paynow";
import ImageKit from "@imagekit/nodejs";

/* imports app.js, connects to DB, calls app.listen() */

// Load env before any env-dependent code runs (app.js reads FRONTEND_URL).
dotenv.config({ path: "backend/config/config.env" });

await connectMongoDatabase();

export const imagekitInstance = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  urlEndpoint: process.env.IMAGEKIT_ENDPOINT,
});

// handle uncaught exception errors
process.on("uncaughtException", (err) => {
  console.log(`Error: ${err.message}`);
  console.log(`Server is shutting down due to uncaught exception`);
  process.exit(1);
});

const port = process.env.PORT || 3000;

export const paynowInstance = new Paynow(
  process.env.PAYNOW_INTEGRATION_ID,
  process.env.PAYNOW_INTEGRATION_KEY,
  process.env.PAYNOW_RESULT_URL,
  process.env.PAYNOW_RETURN_URL,
);

const server = app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

// handle unhandled promise errors
process.on("unhandledRejection", (err) => {
  console.log(`Error: ${err.message}`);
  console.log(`Server is shutting down, due to unhandled promise rejection`);
  server.close(() => {
    process.exit(1);
  });
});
