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
export function getOptimisedImageUrl(url, { quality = 80, width, format = "auto" } = {}) {
  if (!url) return url;
  const params = [`q:${quality}`, `f:${format}`];
  if (width) params.push(`w:${width}`);
  const separator = url.includes("?") ? "&" : "?";
  // ImageKit transformation query param is `tr=`, but raw url-endpoint URLs
  // accept chained transformation parameters directly after the file path.
  return `${url}${separator}tr=${params.join(",")}`;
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
  { fileName, folder = "uploads", preset = "product", customTransform = {}, imagekit } = {}
) => {
  if (!base64String || typeof base64String !== "string") return null;

  const kit =
    imagekit ||
    (async () => {
      const { imagekitInstance: sharedKit } = await import("../../server.js");
      return sharedKit;
    })();

  // If kit is a Promise (lazy load triggered), await it.
  const resolvedKit = kit instanceof Promise ? await kit : kit;

  // Note: ImageKit's upload API does not accept inline transformation
  // parameters in this SDK version. Compression is applied at delivery
  // time via getOptimisedImageUrl() (f-auto, q:80, etc.) instead.
  const result = await resolvedKit.files.upload({
    file: base64String,
    fileName,
    folder,
  });

  return {
    // @imagekit/nodejs v7 returns `fileId` (not `file_id`); keep the fallback
    // so public_id is never silently undefined in MongoDB.
    public_id: result.fileId ?? result.file_id,
    url: result.url,
  };
};

export default {
  uploadCompressedImage,
  getOptimisedImageUrl,
  buildTransforms,
  IMAGE_COMPRESSION_PRESETS,
};
