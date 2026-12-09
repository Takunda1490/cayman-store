import handleAsyncError from "../../shared/middleware/handleAsyncError.js";
import { paynowInstance } from "../../server.js";

// process payment for orders
export const processPayment = handleAsyncError(async (req, res) => {
  const reference = `ORDER_${Date.now()}_${req.user._id}`;
  const amount = Number(req.body.amount);

  const payment = paynowInstance.createPayment(reference, process.env.PAYNOW_EMAIL || req.user.email);
  payment.add("Order Payment", amount, 1);

  const response = await paynowInstance.send(payment);

  if (!response || !response.success) {
    return res.status(400).json({
      success: false,
      message: response?.error || "Payment initiation failed",
    });
  }

  res.status(200).json({
    success: true,
    reference,
    redirectUrl: response.redirectUrl,
    pollUrl: response.pollUrl,
  });
});

// send API key (integration ID)
export const sendAPIKey = handleAsyncError(async (req, res) => {
  res.status(200).json({
    key: process.env.PAYNOW_INTEGRATION_ID,
  });
});

// Payment verification (resultUrl callback from PayNow)
export const paymentVerification = handleAsyncError(async (req, res) => {
  const body = req.body || req.query;

  let statusResponse;
  try {
    statusResponse = paynowInstance.parseStatusUpdate(body);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  if (!statusResponse || statusResponse.status.toLowerCase() !== "ok") {
    return res.status(200).json({
      success: false,
      message: "Payment not successful",
    });
  }

  res.status(200).json({
    success: true,
    message: "Payment verified successfully",
    reference: statusResponse.reference,
    paynowReference: statusResponse.paynowReference,
    amount: statusResponse.amount,
  });
});