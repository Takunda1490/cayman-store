import Product from "./productModel.js";
import HandleError from "../../shared/utils/handleError.js";
import handleAsyncError from "../../shared/middleware/handleAsyncError.js";
import APIFunctionality from "../../shared/utils/apiFunctionality.js";
import { imagekitInstance } from "../../server.js";
import { uploadCompressedImage } from "../../shared/utils/imageUpload.js";

/* The actual business logic/actions. */

// Creating Products
export const createProducts = handleAsyncError(async (req, res, next) => {
  let image = [];
  if (req.body.image) {
    if (typeof req.body.image === "string") {
      image.push(req.body.image);
    } else {
      image = req.body.image;
    }
  }

  const imageLinks = [];
  if (image && image.length) {
    for (let i = 0; i < image.length; i++) {
      const uploaded = await uploadCompressedImage(image[i], {
        fileName: `product_${Date.now()}_${i}`,
        folder: "products",
        preset: "product",
      });
      if (uploaded) {
        imageLinks.push({
          public_id: uploaded.public_id,
          url: uploaded.url,
        });
      }
    }
  }

  req.body.image = imageLinks;

  req.body.user = req.user.id;

  const product = await Product.create(req.body);
  res.status(201).json({
    success: true,
    product,
  });
});

// get all products
export const getAllProducts = handleAsyncError(async (req, res, next) => {
  const resultPerPage = 9;
  const apiFeatures = new APIFunctionality(
    Product.find().lean().select("-reviews"),
    req.query,
  )
    .search()
    .filter();

  // getting filtered query before pagination
  const filteredQuery = apiFeatures.query.clone();
  const productCount = await Product.countDocuments(filteredQuery.getFilter());

  //calculate total pages based on filtered count
  const totalPages = Math.ceil(productCount / resultPerPage);
  const page = Number(req.query.page) || 1;

  if (page > totalPages && productCount > 0) {
    return next(new HandleError("This page doesn't exist", 404));
  }

  // Apply pagination
  apiFeatures.pagination(resultPerPage);
  const products = await apiFeatures.query;

  if (!products || products.length === 0) {
    return next(new HandleError("No Product Found", 404));
  }

  res.status(200).json({
    success: true,
    products,
    productCount,
    resultsPerPage: resultPerPage,
    totalPages,
    currentPage: page,
  });
});

// update product
export const updateProduct = handleAsyncError(async (req, res, next) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return next(new HandleError("Product Not Found", 404));
  }

  let images = [];
  if (req.body.image) {
    if (typeof req.body.image === "string") {
      images.push(req.body.image);
    } else if (Array.isArray(req.body.image)) {
      images = req.body.image;
    }
  }

  if (images.length > 0) {
    // Upload new images FIRST so old images are never lost if upload fails.
    const imageLinks = [];
    for (let i = 0; i < images.length; i++) {
      const uploaded = await uploadCompressedImage(images[i], {
        fileName: `product_${Date.now()}_${i}`,
        folder: "products",
        preset: "product",
      });
      if (uploaded) {
        imageLinks.push({
          public_id: uploaded.public_id,
          url: uploaded.url,
        });
      }
    }

    // Only replace images when new uploads succeeded.
    if (imageLinks.length > 0) {
      // Delete old images from ImageKit (best effort).
      for (let i = 0; i < product.image.length; i++) {
        try {
          await imagekitInstance.files.delete(product.image[i].public_id);
        } catch (e) {
          // ignore image deletion errors
        }
      }
      req.body.image = imageLinks;
    }
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    product,
  });
});

// admin delete product
export const deleteProduct = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new HandleError("Product Not Found", 404));
  }

  // Prevent deleting products that are part of existing orders
  const Order = (await import("../orders/orderModel.js")).default;
  const inOrder = await Order.findOne({ "orderItems.product": req.params.id });
  if (inOrder) {
    return next(
      new HandleError("Cannot delete a product that is part of an existing order", 400),
    );
  }

  await Product.findByIdAndDelete(req.params.id);

  for (let i = 0; i < product.image.length; i++) {
    try {
      await imagekitInstance.files.delete(product.image[i].public_id);
    } catch (e) {
      // ignore image deletion errors
    }
  }

  res.status(200).json({
    success: true,
    message: "Product Deleted Successfully",
  });
});

// Accessing single product
export const getSingleProduct = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new HandleError("Product Not Found", 404));
  }
  res.status(200).json({
    success: true,
    product,
  });
});

// Creating and updating review
export const createReviewForProduct = handleAsyncError(
  async (req, res, next) => {
    const { rating, comment, productId } = req.body;
    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    };

    const product = await Product.findById(productId);
    if (!product) {
      return next(new HandleError("Product not found", 400));
    }

    const reviewExists = product.reviews.find(
      (review) => review.user.toString() === req.user.id.toString(),
    );
    if (reviewExists) {
      product.reviews.forEach((review) => {
        if (review.user.toString() === req.user.id.toString()) {
          ((review.rating = rating), (review.comment = comment));
        }
      });
    } else {
      product.reviews.push(review);
    }

    product.numOfReviews = product.reviews.length;
    let sum = 0;
    product.reviews.forEach((review) => {
      sum += review.rating;
    });
    product.ratings = product.reviews.length ? sum / product.reviews.length : 0;

    await product.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      product,
    });
  },
);

// getting reviews
export const getProductReviews = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.query.productId);

  if (!product) {
    return next(new HandleError("Product not found", 400));
  }

  res.status(200).json({
    success: true,
    reviews: product.reviews,
  });
});

// deleting reviews
export const deleteReview = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.query.productId);

  if (!product) {
    return next(new HandleError("Product not found", 400));
  }

  const reviews = product.reviews.filter(
    (review) => review._id.toString() !== req.query.id.toString(),
  );
  let sum = 0;
  reviews.forEach((review) => {
    sum += review.rating;
  });

  const ratings = reviews.length > 0 ? sum / reviews.length : 0;
  const numOfReviews = reviews.length;
  await Product.findByIdAndUpdate(
    req.query.productId,
    {
      reviews,
      ratings,
      numOfReviews,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  res.status(200).json({
    success: true,
    message: "Review deleted successfully",
  });
});

// Admin - getting all products
export const getAdminProducts = handleAsyncError(async (req, res, next) => {
  const products = await Product.find().lean().select("-reviews");

  res.status(200).json({
    success: true,
    products,
  });
});
