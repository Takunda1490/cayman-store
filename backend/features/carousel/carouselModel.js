import mongoose from "mongoose";

const carouselSlideSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please enter slide title"],
      trim: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: "",
    },
    imageUrl: {
      type: String,
      required: [true, "Please provide slide image URL"],
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: "",
    },
    link: {
      type: String,
      trim: true,
      default: "/products",
    },
    buttonText: {
      type: String,
      trim: true,
      default: "Shop now",
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("CarouselSlide", carouselSlideSchema);
