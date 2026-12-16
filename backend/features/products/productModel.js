import mongoose from "mongoose";

/* Defines MongoDB collection shape + validation + default values.
   Mongoose query methods in controller use this model to query products table.
   The model is the only interface to MongoDB */

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please Enter Product Name"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "Please Enter Product Description"],
  },
  price: {
    type: Number,
    required: [true, "Please Enter Product Price"],
    max: [9999999, "Price cannot exceed 7 digits"],
  },
  ratings: {
    type: Number,
    default: 0,
  },
  image: [
    {
      public_id: {
        type: String,
      },
      url: {
        type: String,
      },
    },
  ],
  category: {
    type: [String],
    default: [],
  },
  stock: {
    type: Number,
    required: [true, "Please Enter Product Stock"],
    max: [99999, "Stock cannot exceed 5 digits"],
    default: 1,
  },
  numOfReviews: {
    type: Number,
    default: 0,
  },
  reviews: [
    { user:{
      type:mongoose.Schema.ObjectId,
      ref:"User",
      required:true
    },
      name: {
        type: String,
        required: true,
      },
      rating: {
        type: Number,
        required: true,
      },
      comment: {
        type: String,
        required: true,
      }
    }
  ],
  user:{
    type:mongoose.Schema.ObjectId,
    ref:"User",
    required:true
  },
  createdAt:{
    type:Date,
    default:Date.now
  }
});

export default mongoose.model("Product", productSchema);