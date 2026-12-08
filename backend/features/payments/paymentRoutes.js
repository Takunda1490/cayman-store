import express from "express";
import { roleBasedAccess, verifyUserAuth } from "../../shared/middleware/userAuth.js";
import { paymentVerification, processPayment, sendAPIKey } from "./paymentController.js";
const router = express.Router();

router.route('/payment/process').post(verifyUserAuth, processPayment)
router.route("/getKey").get(verifyUserAuth, sendAPIKey);
// PayNow server-to-server callback (resultUrl) - no auth, called by PayNow
router.route("/payment/result").post(paymentVerification);

export default router