import CarouselSlide from "./carouselModel.js";
import HandleError from "../../shared/utils/handleError.js";
import handleAsyncError from "../../shared/middleware/handleAsyncError.js";
import { imagekitInstance } from "../../server.js";
import { uploadCompressedImage } from "../../shared/utils/imageUpload.js";

// Upload an optional base64 image file to ImageKit (same pattern as products)
const uploadSlideImage = async (imageFile) => {
  if (!imageFile || typeof imageFile !== "string") return null;
  const uploaded = await uploadCompressedImage(imageFile, {
    fileName: `carousel_${Date.now()}`,
    folder: "carousel",
    preset: "carousel",
  });
  return uploaded ? { url: uploaded.url, public_id: uploaded.public_id } : null;
};

const pickSlideFields = (body) => {
  const fields = {};
  if (body.title !== undefined) fields.title = String(body.title).trim();
  if (body.subtitle !== undefined) fields.subtitle = String(body.subtitle).trim();
  if (body.link !== undefined) fields.link = String(body.link).trim() || "/products";
  if (body.buttonText !== undefined)
    fields.buttonText = String(body.buttonText).trim() || "Shop now";
  if (body.sortOrder !== undefined) fields.sortOrder = Number(body.sortOrder) || 0;
  if (body.isActive !== undefined)
    fields.isActive = body.isActive === true || body.isActive === "true";
  if (body.imageUrl !== undefined && String(body.imageUrl).trim())
    fields.imageUrl = String(body.imageUrl).trim();
  return fields;
};

// Public: active slides, ordered
export const getCarouselSlides = handleAsyncError(async (req, res) => {
  const slides = await CarouselSlide.find({ isActive: true }).sort({
    sortOrder: 1,
    createdAt: 1,
  });
  res.status(200).json({ success: true, slides });
});

// Admin: all slides, ordered
export const getAdminCarouselSlides = handleAsyncError(async (req, res) => {
  const slides = await CarouselSlide.find().sort({ sortOrder: 1, createdAt: 1 });
  res.status(200).json({ success: true, slides });
});

// Admin: create slide
export const createCarouselSlide = handleAsyncError(async (req, res, next) => {
  const fields = pickSlideFields(req.body);

  if (req.body.imageFile) {
    const uploaded = await uploadSlideImage(req.body.imageFile);
    if (uploaded) {
      fields.imageUrl = uploaded.url;
      fields.imagePublicId = uploaded.public_id;
    }
  }

  if (!fields.title) return next(new HandleError("Slide title is required", 400));
  if (!fields.imageUrl)
    return next(new HandleError("Slide image URL or file is required", 400));

  const slide = await CarouselSlide.create(fields);
  res.status(201).json({ success: true, slide });
});

// Admin: update slide
export const updateCarouselSlide = handleAsyncError(async (req, res, next) => {
  const slide = await CarouselSlide.findById(req.params.id);
  if (!slide) return next(new HandleError("Slide not found", 404));

  const fields = pickSlideFields(req.body);

  if (req.body.imageFile) {
    // Replace: delete old image from ImageKit before uploading the new one.
    if (slide.imagePublicId) {
      try {
        await imagekitInstance.files.delete(slide.imagePublicId);
      } catch {
        // ignore deletion errors; proceed with new upload
      }
    }
    const uploaded = await uploadSlideImage(req.body.imageFile);
    if (uploaded) {
      fields.imageUrl = uploaded.url;
      fields.imagePublicId = uploaded.public_id;
    }
  }

  const updated = await CarouselSlide.findByIdAndUpdate(req.params.id, fields, {
    new: true,
    runValidators: true,
  });
  res.status(200).json({ success: true, slide: updated });
});

// Admin: delete slide
export const deleteCarouselSlide = handleAsyncError(async (req, res, next) => {
  const slide = await CarouselSlide.findById(req.params.id);
  if (!slide) return next(new HandleError("Slide not found", 404));

  //Best effort: remove the uploaded image if it lives on ImageKit
  if (slide.imagePublicId) {
    try {
      await imagekitInstance.files.delete(slide.imagePublicId);
    } catch {
      // local/seeded images have no public id; ignore failures
    }
  }

  await slide.deleteOne();
  res.status(200).json({ success: true, message: "Slide deleted" });
});
