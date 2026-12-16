import express from 'express';
import cors from 'cors';
import product from './features/products/productRoutes.js';
import user from './features/users/userRoutes.js'
import order from "./features/orders/orderRoutes.js";
import category from './features/categories/categoryRoutes.js';
import payment from "./features/payments/paymentRoutes.js";
import carousel from "./features/carousel/carouselRoutes.js";
import errorHandleMiddleware from './shared/middleware/error.js';
import cookieParser from 'cookie-parser';
import fileUpload from 'express-fileupload';
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url';

/* Builds the express app, registers all routes and middleware */

const __filename = fileURLToPath(import.meta.url)
const __dirname=path.dirname(__filename)

const app = express();

// Middleware
const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:5173",
  /^https:\/\/.*\.onrender\.com$/  // any Render preview/production URL
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.some(o => typeof o === 'string' ? o === origin : o.test(origin))) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json({ limit: "50mb" }))
app.use(cookieParser());
app.use(fileUpload({
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  abortOnLimit: true,
}))

// Health check endpoint (always returns 200 for Render)
app.get("/health", (_, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

//Route
app.use("/api/v1", product);
app.use("/api/v1", user);
app.use("/api/v1", order);
app.use("/api/v1", payment);
app.use("/api/v1", category);
app.use("/api/v1", carousel);

// Serve frontend build in production (SPA fallback)
if (process.env.NODE_ENV === "PRODUCTION") {
  const frontendDist = path.join(__dirname, "..", "frontend", "dist");
  app.use(express.static(frontendDist));
  app.get(/.*/, (_, res) => {
    res.sendFile(path.resolve(frontendDist, "index.html"));
  });
}

app.use(errorHandleMiddleware)
if (process.env.NODE_ENV !== "PRODUCTION") {
  dotenv.config({ path: "backend/config/config.env" });
}
export default app;
