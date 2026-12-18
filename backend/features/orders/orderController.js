import Order from "./orderModel.js";
import Product from "../products/productModel.js";
import User from "../users/userModel.js";
import HandleError from "../../shared/utils/handleError.js";
import handleAsyncError from "../../shared/middleware/handleAsyncError.js";

// create new order
export const createNewOrder = handleAsyncError(async (req, res, next) => {
  const {
    shippingInfo,
    orderItems,
    paymentInfo,
    itemPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  } = req.body;

  if (!orderItems || orderItems.length === 0) {
    return next(new HandleError("No order items provided", 400));
  }

  // Validate that every product exists and has sufficient stock.
  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    if (!product) {
      return next(new HandleError(`Product not found: ${item.product}`, 400));
    }
    if (product.stock < item.quantity) {
      return next(
        new HandleError(
          `Insufficient stock for ${product.name}. Available: ${product.stock}`,
          400,
        ),
      );
    }
  }

  // Decrement stock for each ordered item.
  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    product.stock -= item.quantity;
    await product.save({ validateBeforeSave: false });
  }

  const order = await Order.create({
    shippingInfo,
    orderItems,
    paymentInfo,
    // Round currency values server-side to avoid floating-point noise
    // (e.g. 785.8999999999) being persisted verbatim in MongoDB.
    itemPrice: Math.round((itemPrice || 0) * 100) / 100,
    taxPrice: Math.round((taxPrice || 0) * 100) / 100,
    shippingPrice: Math.round((shippingPrice || 0) * 100) / 100,
    totalPrice: Math.round((totalPrice || 0) * 100) / 100,
    paidAt: Date.now(),
    user: req.user._id,
  });

  res.status(200).json({
    success: true,
    order,
  });
});

// getting single order
export const getSingleOrder = handleAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email",
  );

  if (!order) {
    return next(new HandleError("No order found", 404));
  }

  res.status(200).json({
    success: true,
    order,
  });
});

// all my orders
export const allMyOrders = handleAsyncError(async (req, res, next) => {
  const orders = await Order.find({ user: req.user._id });

  if (!orders) {
    return next(new HandleError("No orders found", 404));
  }

  res.status(200).json({
    success: true,
    orders,
  });
});

// admin getting all orders
export const getAllOrders = handleAsyncError(async (req, res, next) => {
  const orders = await Order.find();
  let totalAmount = 0;
  orders.forEach((order) => {
    totalAmount += order.totalPrice;
  });
  if (!orders) {
    return next(new HandleError("No orders found", 404));
  }

  res.status(200).json({
    success: true,
    orders,
    totalAmount,
  });
});

// admin update order status
export const updateOrderStatus = handleAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new HandleError("No order found", 404));
  }
  if (order.orderStatus === "Delivered") {
    return next(new HandleError("This order has already been delivered", 404));
  }

  await Promise.all(
    order.orderItems.map((item) => updateQuantity(item.product, item.quantity)),
  );
  order.orderStatus = req.body.status;

  if (order.orderStatus === "Delivered") {
    order.deliveredAt = Date.now();
  }

  await order.save({ validateBeforeSave: false });
  res.status(200).json({
    success: true,
    order,
  });
});

async function updateQuantity(id, quantity) {
  const product = await Product.findById(id);
  if (!product) {
    return; // skip missing products
  }
  product.stock -= quantity;
  await product.save({ validateBeforeSave: false });
}

// delete order
export const deleteOrder = handleAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new HandleError("No order found", 404));
  }
  if (order.orderStatus !== "Delivered") {
    return next(new HandleError("This order is undedr processing and cannot be deleted", 404));
  }
  await Order.deleteOne({ _id: req.params.id });
  res.status(200).json({
    success: true,
    message: "Order Deleted Successfully",
  });
});
