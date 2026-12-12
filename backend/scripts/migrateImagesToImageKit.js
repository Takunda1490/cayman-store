import mongoose from "mongoose";
import ImageKit from "@imagekit/nodejs";
import dotenv from "dotenv";
import Product from "../features/products/productModel.js";
import CarouselSlide from "../features/carousel/carouselModel.js";
import { uploadCompressedImage } from "../shared/utils/imageUpload.js";

dotenv.config({ path: "backend/config/config.env" });

const IMAGEKIT_ENDPOINT = process.env.IMAGEKIT_ENDPOINT || "";

// Create a dedicated ImageKit instance for this migration script
const imagekit = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  urlEndpoint: IMAGEKIT_ENDPOINT,
});

/**
 * Returns true if a URL is a base64 data URL (e.g. "data:image/jpeg;base64,...")
 */
function isDataUrl(url) {
  return typeof url === "string" && url.startsWith("data:");
}

/**
 * Returns true if a URL points to ImageKit storage.
 */
function isImageKitUrl(url) {
  if (!url || typeof url !== "string") return false;
  return (
    url.includes("imagekit.io") ||
    (IMAGEKIT_ENDPOINT && url.includes(IMAGEKIT_ENDPOINT.replace(/^https?:\/\//, "")))
  );
}

/**
 * Migrate product images. Each product.image entry is { public_id, url }.
 */
async function migrateProducts() {
  const products = await Product.find({});
  let scanned = 0;
  let migrated = 0;
  let skipped = 0;
  let errors = 0;

  for (const product of products) {
    if (!Array.isArray(product.image) || product.image.length === 0) {
      skipped += 1;
      continue;
    }

    let changed = false;
    const newImages = [];

    for (const img of product.image) {
      scanned += 1;
      const { url, public_id } = img;

      // Already a proper ImageKit URL — leave as-is
      if (isImageKitUrl(url) && !isDataUrl(url)) {
        newImages.push({ public_id, url });
        continue;
      }

      // Base64 data URL or non-ImageKit URL → re-upload compressed to ImageKit
      try {
        const uploaded = await uploadCompressedImage(url, {
          fileName: `product_migrated_${product._id}_${Date.now()}`,
          folder: "products/migrated",
          preset: "product",
          imagekit,
        });

        if (uploaded) {
          newImages.push({ public_id: uploaded.public_id, url: uploaded.url });
          changed = true;
          migrated += 1;
          console.log(
            `[PRODUCT ${product._id}] migrated image → ${uploaded.url}`,
          );
        } else {
          newImages.push({ public_id, url });
          skipped += 1;
        }
      } catch (err) {
        console.error(`[PRODUCT ${product._id}] migration failed:`, err.message);
        newImages.push({ public_id, url });
        errors += 1;
      }
    }

    if (changed) {
      product.image = newImages;
      await product.save({ validateBeforeSave: false });
    }
  }

  return { scanned, migrated, skipped, errors };
}

/**
 * Migrate carousel slide images. Each slide has imageUrl + imagePublicId.
 */
async function migrateCarousel() {
  const slides = await CarouselSlide.find({});
  let scanned = 0;
  let migrated = 0;
  let skipped = 0;
  let errors = 0;

  for (const slide of slides) {
    if (!slide.imageUrl) {
      skipped += 1;
      continue;
    }

    scanned += 1;
    const { imageUrl, imagePublicId } = slide;

    // Already ImageKit — leave as-is (don't count as skipped, already migrated)
    if (isImageKitUrl(imageUrl) && !isDataUrl(imageUrl)) {
      continue;
    }

    try {
      const uploaded = await uploadCompressedImage(imageUrl, {
        fileName: `carousel_migrated_${slide._id}_${Date.now()}`,
        folder: "carousel/migrated",
        preset: "carousel",
        imagekit,
        skipTransform: true,
      });

      if (uploaded) {
        slide.imageUrl = uploaded.url;
        slide.imagePublicId = uploaded.public_id;
        await slide.save({ validateBeforeSave: false });
        migrated += 1;
        console.log(`[CAROUSEL ${slide._id}] migrated → ${uploaded.url}`);
      } else {
        skipped += 1;
      }
    } catch (err) {
      console.error(`[CAROUSEL ${slide._id}] migration failed:`, err.message);
      errors += 1;
    }
  }

  return { scanned, migrated, skipped, errors };
}

async function run() {
  try {
    await mongoose.connect(process.env.DB_URI);
    console.log("MongoDB connected for migration");

    const productResult = await migrateProducts();
    console.log(
      `Products: scanned=${productResult.scanned} migrated=${productResult.migrated} skipped=${productResult.skipped} errors=${productResult.errors}`,
    );

    const carouselResult = await migrateCarousel();
    console.log(
      `Carousel: scanned=${carouselResult.scanned} migrated=${carouselResult.migrated} skipped=${carouselResult.skipped} errors=${carouselResult.errors}`,
    );

    console.log("Migration complete.");
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
    process.exit(0);
  }
}

run();
