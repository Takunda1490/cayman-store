/**
 * Migration: move product + carousel (banner) images into ImageKit and link
 * the resulting URLs / fileIds back onto the MongoDB records.
 *
 * Why the previous run produced junk: it passed the stored URL *string*
 * (e.g. "/images/product_images/smart-tv.jpg") straight to
 * `files.upload({ file: <string> })`. The SDK/API treats a plain string as
 * base64, so ImageKit stored ~25 bytes of decoded garbage per file
 * (fileType "non-image") in products/migrated/ and carousel/migrated/,
 * and those broken URLs were saved over the originals in MongoDB.
 *
 * This script instead uploads the real image *bytes*:
 *   - data: URLs          -> decoded base64 Buffer
 *   - http(s) URLs        -> fetched bytes
 *   - "/images/..." paths -> files under frontend/public
 *   - broken ImageKit URLs (previous run) -> resolved back to the local
 *     file that seedCatalog.js originally seeded the record from
 *     (products: frontend/public/images/product_images/<file>,
 *      banners:  frontend/public/images/"banners and logos"/<file>)
 *
 * Destinations: products -> ImageKit folder "products",
 *               carousel -> ImageKit folder "carousel",
 * with the original file name + extension preserved.
 *
 * Usage (from repo root):
 *   node backend/scripts/migrateImagesToImageKit.js [--dry-run] [--limit N] [--keep-broken]
 *
 * Idempotent: records already pointing at a valid ImageKit *image* are
 * skipped (only a missing public_id/fileId is backfilled), and an existing
 * destination file at the target path is reused instead of re-uploaded.
 * Broken files in the migrated folders are deleted only after no DB record
 * references them any more (skip with --keep-broken).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import ImageKit, { toFile } from "@imagekit/nodejs";
import dotenv from "dotenv";
import Product from "../features/products/productModel.js";
import CarouselSlide from "../features/carousel/carouselModel.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.join(__dirname, "..", "..");
dotenv.config({ path: path.join(__dirname, "..", "config", "config.env") });

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const KEEP_BROKEN = args.includes("--keep-broken");
const limitIdx = args.indexOf("--limit");
const LIMIT = limitIdx >= 0 ? Number(args[limitIdx + 1]) || 0 : 0;

const ENDPOINT = process.env.IMAGEKIT_ENDPOINT || "";
const kit = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  urlEndpoint: ENDPOINT,
});

const MIN_IMAGE_BYTES = 1000;

/** name/title -> source file, parsed from seedCatalog.js (single source of truth). */
function parseSeedMaps() {
  const src = fs.readFileSync(path.join(__dirname, "seedCatalog.js"), "utf8");
  const productFileByName = new Map();
  for (const m of src.matchAll(/\[\s*"([^"]+)",\s*"([^"]+)"/g)) {
    productFileByName.set(m[2], m[1]);
  }
  const slideFileByTitle = new Map();
  for (const m of src.matchAll(/file:\s*"([^"]+)",\s*title:\s*"([^"]+)"/g)) {
    slideFileByTitle.set(m[2], m[1]);
  }
  return { productFileByName, slideFileByTitle };
}
const { productFileByName, slideFileByTitle } = parseSeedMaps();

const isImageKitUrl = (url) =>
  typeof url === "string" &&
  (url.includes("imagekit.io") ||
    (ENDPOINT && url.includes(ENDPOINT.replace(/^https?:\/\//, ""))));

/** "/products/migrated/xxx" media-library filePath for an ImageKit URL, or null. */
function imageKitPathOf(url) {
  try {
    const pathname = decodeURIComponent(new URL(url).pathname);
    // Delivery URLs are <endpoint>/<filePath>, e.g.
    // https://ik.imagekit.io/<id>/products/x.jpg — strip the endpoint's own
    // path prefix so the result matches the media-library filePath.
    let prefix = "";
    try {
      prefix = decodeURIComponent(new URL(ENDPOINT).pathname).replace(/\/$/, "");
    } catch {}
    if (prefix && prefix !== "/" && pathname.startsWith(`${prefix}/`)) {
      return pathname.slice(prefix.length);
    }
    return pathname;
  } catch {
    return null;
  }
}

async function listFolder(folderPath) {
  const out = [];
  for (let skip = 0; ; skip += 100) {
    const page = await kit.assets.list({ path: folderPath, type: "file", limit: 100, skip });
    out.push(...page);
    if (page.length < 100) break;
  }
  return out;
}

/** filePath -> asset, for every file currently in the given ImageKit folders. */
async function indexImageKit(folders) {
  const byPath = new Map();
  for (const folder of folders) {
    for (const f of await listFolder(folder)) byPath.set(f.filePath, f);
  }
  return byPath;
}

const isUsableImage = (asset) =>
  !!asset && asset.fileType === "image" && (asset.size ?? 0) > MIN_IMAGE_BYTES;

function sniffExt(buf, fallback = ".jpg") {
  if (buf.length >= 12 && buf.toString("ascii", 4, 8) === "WEBP") return ".webp";
  if (buf[0] === 0xff && buf[1] === 0xd8) return ".jpg";
  if (buf[0] === 0x89 && buf[1] === 0x50) return ".png";
  if (buf.toString("ascii", 0, 4) === "GIF8") return ".gif";
  if (buf.length >= 12 && buf.toString("ascii", 4, 8) === "ftyp") return ".avif";
  return fallback;
}

/**
 * Resolve the real image bytes + a sensible file name for a DB image value.
 * Returns { buffer, fileName, source } or throws with a human reason.
 */
async function resolveSource({ url, recordName, kind, index }) {
  if (!url || typeof url !== "string") throw new Error("empty image url");

  if (url.startsWith("data:")) {
    const comma = url.indexOf(",");
    const mime = /data:([^;]+)/.exec(url)?.[1] || "";
    const buffer = Buffer.from(url.slice(comma + 1), "base64");
    const ext = { "image/png": ".png", "image/webp": ".webp", "image/avif": ".avif", "image/gif": ".gif" }[mime] || sniffExt(buffer);
    return { buffer, fileName: `${recordName}-${index}${ext}`.replace(/\s+/g, "-"), source: "data-url" };
  }

  if (!isImageKitUrl(url) && /^https?:\/\//i.test(url)) {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`fetch ${res.status} for ${url}`);
    const buffer = Buffer.from(await res.arrayBuffer());
    const fromUrl = path.extname(new URL(url).pathname);
    return {
      buffer,
      fileName: `${recordName}-${index}${fromUrl || sniffExt(buffer)}`.replace(/\s+/g, "-"),
      source: "remote-url",
    };
  }

  if (url.startsWith("/")) {
    const localPath = path.join(REPO_ROOT, "frontend", "public", decodeURIComponent(url));
    const buffer = await fs.promises.readFile(localPath);
    return { buffer, fileName: path.basename(localPath), source: `local ${localPath}` };
  }

  if (isImageKitUrl(url)) {
    // Broken file from the previous run: recover the original local file
    // that seedCatalog.js seeded this record from.
    const file =
      kind === "product" ? productFileByName.get(recordName) : slideFileByTitle.get(recordName);
    if (!file) throw new Error(`no seed file mapped for ${kind} "${recordName}" (broken url: ${url})`);
    const dir =
      kind === "product"
        ? path.join(REPO_ROOT, "frontend", "public", "images", "product_images")
        : path.join(REPO_ROOT, "frontend", "public", "images", "banners and logos");
    const localPath = path.join(dir, file);
    const buffer = await fs.promises.readFile(localPath);
    return { buffer, fileName: file, source: `seed-recovery ${localPath}` };
  }

  throw new Error(`unrecognised image url: ${url.slice(0, 120)}`);
}

/** Upload bytes to <folder>/<fileName>, reusing an identical existing image. */
async function uploadToImageKit({ buffer, fileName, folder, existingByPath }) {
  const cleanName = fileName.replace(/[^A-Za-z0-9._-]/g, "_");
  const expectedPath = `/${folder}/${cleanName}`;
  const existing = existingByPath.get(expectedPath);
  if (isUsableImage(existing)) {
    return { url: `${ENDPOINT.replace(/\/$/, "")}${expectedPath}`, fileId: existing.fileId, reused: true };
  }
  const result = await kit.files.upload({
    // Raw Buffers are not recognised as multipart files by the SDK
    // ("missing file"); toFile() wraps the bytes with a name + mime type.
    file: await toFile(buffer, cleanName),
    fileName: cleanName,
    folder,
    useUniqueFileName: false,
  });
  return { url: result.url, fileId: result.fileId ?? result.file_id, reused: false };
}

async function migrate() {
  await mongoose.connect(process.env.DB_URI);
  console.log(`MongoDB connected${DRY_RUN ? " [DRY RUN]" : ""}${LIMIT ? ` [limit ${LIMIT}]` : ""}`);

  const existingByPath = await indexImageKit(["/products/", "/carousel/"]);
  const stats = { scanned: 0, migrated: 0, reused: 0, skippedValid: 0, backfilled: 0, errors: 0 };
  let processed = 0;

  // --- Products ---
  for (const product of await Product.find({})) {
    if (!Array.isArray(product.image) || product.image.length === 0) continue;
    let changed = false;
    for (let i = 0; i < product.image.length; i++) {
      stats.scanned++;
      const img = product.image[i];
      const filePath = isImageKitUrl(img.url) ? imageKitPathOf(img.url) : null;
      const asset = filePath ? existingByPath.get(filePath) : null;

      if (isUsableImage(asset)) {
        stats.skippedValid++;
        if (!img.public_id && asset.fileId) {
          img.public_id = asset.fileId;
          changed = true;
          stats.backfilled++;
        }
        continue;
      }

      if (LIMIT && processed >= LIMIT) continue;
      processed++;
      try {
        const { buffer, fileName, source } = await resolveSource({
          url: img.url,
          recordName: product.name,
          kind: "product",
          index: i,
        });
        console.log(`[PRODUCT ${product._id}] "${product.name}" <- ${source} (${buffer.length} bytes)`);
        if (DRY_RUN) { stats.migrated++; continue; }

        const uploaded = await uploadToImageKit({ buffer, fileName, folder: "products", existingByPath });
        product.image[i] = { public_id: uploaded.fileId, url: uploaded.url };
        changed = true;
        stats.migrated++;
        if (uploaded.reused) stats.reused++;
        console.log(`    -> ${uploaded.url} (fileId=${uploaded.fileId}${uploaded.reused ? ", reused" : ""})`);
      } catch (err) {
        stats.errors++;
        console.error(`[PRODUCT ${product._id}] "${product.name}" FAILED: ${err.message}`);
      }
    }
    if (changed && !DRY_RUN) await product.save({ validateBeforeSave: false });
  }

  // --- Carousel / banners ---
  for (const slide of await CarouselSlide.find({})) {
    if (!slide.imageUrl) continue;
    stats.scanned++;
    const filePath = isImageKitUrl(slide.imageUrl) ? imageKitPathOf(slide.imageUrl) : null;
    const asset = filePath ? existingByPath.get(filePath) : null;

    if (isUsableImage(asset)) {
      stats.skippedValid++;
      if (!slide.imagePublicId && asset.fileId) {
        slide.imagePublicId = asset.fileId;
        stats.backfilled++;
        if (!DRY_RUN) await slide.save({ validateBeforeSave: false });
      }
      continue;
    }

    if (LIMIT && processed >= LIMIT) continue;
    processed++;
    try {
      const { buffer, fileName, source } = await resolveSource({
        url: slide.imageUrl,
        recordName: slide.title,
        kind: "carousel",
        index: 0,
      });
      console.log(`[CAROUSEL ${slide._id}] "${slide.title}" <- ${source} (${buffer.length} bytes)`);
      if (DRY_RUN) { stats.migrated++; continue; }

      const uploaded = await uploadToImageKit({ buffer, fileName, folder: "carousel", existingByPath });
      slide.imageUrl = uploaded.url;
      slide.imagePublicId = uploaded.fileId;
      await slide.save({ validateBeforeSave: false });
      stats.migrated++;
      if (uploaded.reused) stats.reused++;
      console.log(`    -> ${uploaded.url} (fileId=${uploaded.fileId}${uploaded.reused ? ", reused" : ""})`);
    } catch (err) {
      stats.errors++;
      console.error(`[CAROUSEL ${slide._id}] "${slide.title}" FAILED: ${err.message}`);
    }
  }

  console.log("\nSummary:", stats);

  // --- Cleanup: delete broken previous-run files no longer referenced in DB ---
  if (!DRY_RUN && !KEEP_BROKEN && !LIMIT) {
    const referenced = new Set();
    for (const p of await Product.find({}, "image").lean()) for (const im of p.image || []) referenced.add(im.url);
    for (const s of await CarouselSlide.find({}, "imageUrl").lean()) referenced.add(s.imageUrl);

    let deleted = 0;
    for (const folder of ["/products/migrated/", "/carousel/migrated/"]) {
      for (const asset of await listFolder(folder)) {
        if (asset.type && asset.type !== "file") continue;
        const url = `${ENDPOINT.replace(/\/$/, "")}${asset.filePath}`;
        if (referenced.has(url)) continue;
        try {
          await kit.files.delete(asset.fileId);
          deleted++;
        } catch (err) {
          console.error(`cleanup delete ${asset.filePath} FAILED: ${err.message}`);
        }
      }
    }
    console.log(`Cleanup: deleted ${deleted} broken file(s) from */migrated/`);
  }
}

migrate()
  .then(async () => {
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("Migration failed:", err);
    try { await mongoose.connection.close(); } catch {}
    process.exit(1);
  });
