import express from "express";
import { roleBasedAccess, verifyUserAuth } from "../middleware/userAuth";
import { processPayment, sendAPIKey } from "../controller/paymentController";
// import { allMyOrders, createNewOrder, deleteOrder, getAllOrders, getSingleOrder, updateOrderStatus } from "../controller/orderController";
const router = express.Router();

router.route('/payment/process').post(verifyUserAuth,processPayment)
router.route("/getKey").post(verifyUserAuth, sendAPIKey);


export default router