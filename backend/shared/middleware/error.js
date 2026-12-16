import HandleError from "../utils/handleError.js";

/* Receives errors forwarded by handleAsyncError(or next(err)) and sends a clean JSON error to the client. 
   Never leaks stack traces. 
   Only runs when something throws */

export default (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || "Internal Server Error";

  // validation error
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
    err = new HandleError(message, 400);
  }

  if (err.name === "CastError") {
    const message = `This is invalid resource ${err.path}`;
    err = new HandleError(message, 404);
  }

  // duplicate key error
  if (err.code === 11000) {
    const message = `This ${Object.keys(err.keyValue)} already registered. Please log in to continue.`;
    err = new HandleError(message, 400);
  }

  res.status(err.statusCode).json({
    success: false,
    message: err.message,
  });
};
