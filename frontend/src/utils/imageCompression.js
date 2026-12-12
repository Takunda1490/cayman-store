/**
 * Client-side image compression.
 *
 * Reads an uploaded File, downscales it on a <canvas> (respecting EXIF
 * orientation), and re-encodes it as WebP (JPEG fallback) at a capped
 * quality — returning a data URL, which is what the existing upload flows
 * already send to the backend. Small images are returned untouched, and
 * any failure falls back to the original file, so uploads never break
 * because of compression.
 */

export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

/**
 * @param {File} file
 * @param {object} [options]
 * @param {number} [options.maxDimension=1600] longest edge in px
 * @param {number} [options.quality=0.82] 0..1 lossy quality
 * @param {string} [options.format="image/webp"]
 * @param {number} [options.minBytes=120*1024] skip files smaller than this
 * @returns {Promise<string>} data URL of the (possibly compressed) image
 */
export async function compressImageFile(
  file,
  {
    maxDimension = 1600,
    quality = 0.82,
    format = "image/webp",
    minBytes = 120 * 1024,
  } = {},
) {
  if (!file || !file.type?.startsWith("image/")) {
    return file ? readFileAsDataURL(file) : "";
  }

  // Small files are already cheap to upload — send as-is.
  if (file.size <= minBytes) {
    return readFileAsDataURL(file);
  }

  try {
    let bitmap;
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      bitmap = await createImageBitmap(file);
    }

    const scale = Math.min(
      1,
      maxDimension / Math.max(bitmap.width, bitmap.height),
    );
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { alpha: true });
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    let result = canvas.toDataURL(format, quality);
    // Browsers without WebP encoding return a PNG/JPEG data URL instead.
    if (!result.startsWith(`data:${format}`)) {
      result = canvas.toDataURL("image/jpeg", quality);
    }

    // Never send something larger than the original.
    const approxBytes = (result.length * 3) / 4;
    if (approxBytes >= file.size) {
      return readFileAsDataURL(file);
    }
    return result;
  } catch {
    return readFileAsDataURL(file);
  }
}

export const IMAGE_PRESETS = {
  product: { maxDimension: 1600, quality: 0.82 },
  avatar: { maxDimension: 512, quality: 0.85 },
  carousel: { maxDimension: 1920, quality: 0.82 },
};
