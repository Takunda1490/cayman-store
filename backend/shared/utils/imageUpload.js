import sharp from "sharp";
import HandleError from "../../shared/utils/handleError.js";

/**
 * Image compression presets applied at ImageKit upload time.
 * Uses ImageKit's short transformation parameter names:
 *   w  : max width (height scales proportionally)
 *   h  : height (used with w for square crops)
 *   q  : output quality 0-100
 *   c  : crop mode ("crop", "maintain_ratio", "cover", "contain", "pad")
 *   pr : progressive JPEG (true/false)
 * Format is kept as the original to preserve transparency (PNG).
 */
export const IMAGE_COMPRESSION_PRESETS = {
  product: {
    w: "1600",
    q: "85",
  },
  avatar: {
    w: "800",
    h: "800",
    q: "85",
    c: "crop",
  },
  carousel: {
    w: "1920",
    q: "85",
  },
};

/**
 * Build an ImageKit transformation array from a preset, optionally overridden.
 */
export function buildTransforms(preset, custom = {}) {
  const base = { ...IMAGE_COMPRESSION_PRESETS[preset], ...custom };
  return base;
}

/**
 * Delivery-optimised ImageKit URL.
 * Appends real-time optimisation parameters so the image served to the client
 * is further compressed (auto best format + quality) without re-uploading.
 *
 * @param {string} url - ImageKit image URL
 * @param {object} opts - { quality, width, format }
 * @returns {string} optimised URL
 */
export function getOptimisedImageUrl(
  url,
  { quality = 80, width, format = "auto" } = {},
) {
  if (!url) return url;
  const params = [`q:${quality}`, `f:${format}`];
  if (width) params.push(`w:${width}`);
  const separator = url.includes("?") ? "&" : "?";
  // ImageKit transformation query param is `tr=`, but raw url-endpoint URLs
  // accept chained transformation parameters directly after the file path.
  return `${url}${separator}tr=${params.join(",")}`;
}

/**
 * Decode a base64 data URL into a Buffer.
 * @param {string} dataUrl - e.g. "data:image/jpeg;base64,ABC123"
 * @returns {Buffer}
 */
function dataUrlToBuffer(dataUrl) {
  const commaIndex = dataUrl.indexOf(",");
  if (commaIndex === -1) throw new Error("Invalid data URL");
  const base64 = dataUrl.slice(commaIndex + 1);
  return Buffer.from(base64, "base64");
}

/**
 * Compress an image buffer using sharp, resizing to the preset dimensions.
 * @param {Buffer} inputBuffer - raw image bytes
 * @param {object} preset - { w, q, h, c }
 * @returns {Promise<{buffer: Buffer, format: string}>} compressed image bytes and output format
 */
async function compressWithSharp(inputBuffer, preset) {
  const width = preset.w ? parseInt(preset.w, 10) : null;
  const quality = preset.q ? parseInt(preset.q, 10) : 85;

  let pipeline = sharp(inputBuffer);

  if (width) {
    pipeline = pipeline.resize(width, null, {
      withoutEnlargement: true,
      fit: "inside",
    });
  }

  // Determine output format from input
  const metadata = await sharp(inputBuffer).metadata();
  const isPNG = metadata.format === "png";
  const isWebP = metadata.format === "webp";
  const outputFormat = isPNG || isWebP ? "webp" : "jpeg";

  if (outputFormat === "webp") {
    pipeline = pipeline.webp({ quality, lossless: false });
  } else {
    pipeline = pipeline.jpeg({ quality, progressive: true });
  }

  const buffer = await pipeline.toBuffer();
  return { buffer, format: outputFormat };
}

/**
 * Convert a Buffer to a base64 data URL string.
 * @param {Buffer} buffer - raw image bytes
 * @param {string} format - "jpeg" | "webp" | "png"
 * @returns {string} data URL (e.g. "data:image/jpeg;base64,ABC123")
 */
function bufferToDataUrl(buffer, format) {
  const mime = format === "webp" ? "image/webp" : format === "png" ? "image/png" : "image/jpeg";
  const base64 = buffer.toString("base64");
  return `data:${mime};base64,${base64}`;
}

/**
 * Upload a base64 data-URL image to ImageKit with compression applied at upload.
 *
 * @param {string} base64String - data URL (e.g. "data:image/jpeg;base64,...")
 * @param {object} options
 * @param {string} options.fileName
 * @param {string} options.folder
 * @param {string} options.preset - one of IMAGE_COMPRESSION_PRESETS keys
 * @param {object} options.customTransform - extra/overridden transform fields
 * @param {object} [options.imagekit] - optional ImageKit instance (defaults to
 *   the shared instance from server.js). Useful for migration scripts that
 *   should not boot the Express server.
 * @returns {Promise<{public_id: string, url: string} | null>}
 */
export const uploadCompressedImage = async (
  base64String,
  {
    fileName,
    folder = "uploads",
    preset = "product",
    customTransform = {},
    imagekit,
  } = {},
) => {
  if (!base64String || typeof base64String !== "string") return null;

  try {
    const kit =
      imagekit ||
      (async () => {
        const { imagekitInstance: sharedKit } = await import("../../server.js");
        return sharedKit;
      })();

    // If kit is a Promise (lazy load triggered), await it.
    const resolvedKit = kit instanceof Promise ? await kit : kit;

    // Decode base64 data URL to a buffer
    const inputBuffer = dataUrlToBuffer(base64String);

    if (inputBuffer.length === 0) {
      throw new HandleError("Image buffer is empty", 400);
    }

    // Compress with sharp before sending to ImageKit
    const transforms = buildTransforms(preset, customTransform);
    const { buffer: compressedBuffer, format: outputFormat } = await compressWithSharp(inputBuffer, transforms);

    if (compressedBuffer.length === 0) {
      throw new HandleError("Image compression produced empty output", 500);
    }

    // Convert compressed buffer back to base64 data URL for ImageKit upload API
    const compressedDataUrl = bufferToDataUrl(compressedBuffer, outputFormat);

    // Upload the compressed data URL to ImageKit (no transformation param —
    // ImageKit Node SDK v7 upload API does not accept inline transforms;
    // compression is applied here with sharp and at delivery via URL params).
    const result = await resolvedKit.files.upload({
      file: compressedDataUrl,
      fileName,
      folder,
    });

    return {
      // @imagekit/nodejs v7 returns `fileId` (not `file_id`); keep the fallback
      // so public_id is never silently undefined in MongoDB.
      public_id: result.fileId ?? result.file_id,
      url: result.url,
    };
  } catch (err) {
    throw new HandleError(
      `Image upload failed: ${err.message}`,
      err.statusCode || 500,
    );
  }
};

export default {
  uploadCompressedImage,
  getOptimisedImageUrl,
  buildTransforms,
  IMAGE_COMPRESSION_PRESETS,
};
