import handleAsyncError from "../middleware/handleAsyncError.js";
import { instance } from "../server.js";

// process payment for orders
export const processPayment = handleAsyncError(async (req, res) => {
  const options = {
    amount: Number(req.body.amount * 100),
    currency: "USD",
  };
  const orders = await instance.orders.create(options);
  res.status(200).json({
    success: true,
    order,
  });
});

// send API key
export const sendAPIKey = handleAsyncError(async (req, res) => {
  
  res.status(200).json({
    key: process.env.RAZORPAY_API_KEY
  });
});