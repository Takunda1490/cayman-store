import sharp from "sharp";
import fs from "fs";
import path from "path";

const IMAGES_ROOT = "frontend/public/images";
const TARGET_DIRS = [
  "frontend/public/images/banners and logos",
  "frontend/public/images/product_images",
];

// Compression settings per directory
const SETTINGS = {
  "banners and logos": { width: 1920, quality: 85, format: "jpeg" },
  product_images: { width: 1200, quality: 82, format: "jpeg" },
};

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

async function compressFile(filePath, settings) {
  const stat = fs.statSync(filePath);
  const originalSize = stat.size;

  try {
    // Skip if already small enough (< 200KB)
    if (originalSize < 200 * 1024) {
      console.log(`SKIP (small): ${filePath} (${(originalSize / 1024).toFixed(1)}KB)`);
      return { skipped: true };
    }

    // Read file as buffer to avoid sharp path issues on Windows
    const inputBuffer = fs.readFileSync(filePath);

    let pipeline = sharp(inputBuffer)
      .resize(settings.width, null, {
        withoutEnlargement: true,
        fit: "inside",
      });

    if (settings.format === "jpeg") {
      pipeline = pipeline.jpeg({ quality: settings.quality, progressive: true });
    } else {
      pipeline = pipeline.webp({ quality: settings.quality });
    }

    const buffer = await pipeline.toBuffer();

    // Only overwrite if compressed version is smaller
    if (buffer.length < originalSize) {
      fs.writeFileSync(filePath, buffer);
      const savings = ((originalSize - buffer.length) / originalSize * 100).toFixed(1);
      console.log(`OK: ${path.basename(filePath)} ${(originalSize / 1024).toFixed(1)}KB → ${(buffer.length / 1024).toFixed(1)}KB (${savings}% smaller)`);
      return { saved: true, originalSize, newSize: buffer.length };
    } else {
      console.log(`SKIP (no improvement): ${filePath}`);
      return { skipped: true };
    }
  } catch (err) {
    console.error(`ERROR: ${filePath}: ${err.message}`);
    return { error: true };
  }
}

async function main() {
  let totalFiles = 0;
  let totalCompressed = 0;
  let totalSavedBytes = 0;

  for (const dir of TARGET_DIRS) {
    if (!fs.existsSync(dir)) {
      console.log(`Directory not found: ${dir}`);
      continue;
    }

    const label = path.basename(dir);
    const settings = SETTINGS[label] || { width: 1200, quality: 82 };
    console.log(`\n=== Processing ${label} ===`);

    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = dir.replace(/\\/g, "/") + "/" + file;
      const ext = path.extname(file).toLowerCase();
      if (!IMAGE_EXTENSIONS.has(ext)) continue;

      totalFiles++;
      const result = await compressFile(filePath, settings);
      if (result.saved) {
        totalCompressed++;
        totalSavedBytes += result.originalSize - result.newSize;
      }
    }
  }

  console.log(`\n=== Summary ===`);
  console.log(`Files scanned: ${totalFiles}`);
  console.log(`Files compressed: ${totalCompressed}`);
  console.log(`Total space saved: ${(totalSavedBytes / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});