/**
 * Seed script: migrates local product images (frontend/public/images/product_images)
 * into MongoDB as Product records, creates any missing categories, and seeds
 * carousel slides from frontend/public/images/"banners and logos".
 *
 * Idempotent: existing products (matched by image public_id), categories and
 * slides (matched by imageUrl) are skipped, so it is safe to re-run.
 *
 * Usage (from repo root or backend/):
 *   node backend/scripts/seedCatalog.js
 */
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import Product from "../features/products/productModel.js";
import Category from "../features/categories/categoryModel.js";
import CarouselSlide from "../features/carousel/carouselModel.js";
import User from "../features/users/userModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "..", "config", "config.env") });

// [file, name, categories, price, stock]
const PRODUCTS = [
  // Electronics & gadgets
  ["smart-tv.jpg", "Smart TV 43 Inch", ["electronics", "home & kitchen"], 299, 12],
  ["airpods_pro.jpg", "AirPods Pro Wireless Earbuds", ["electronics", "gadget"], 89, 40],
  ["headphones.jpg", "Wireless Headphones", ["electronics", "gadget"], 45, 35],
  ["smart_watch.jpg", "Smart Watch Series 8", ["electronics", "gadget", "wearable"], 59, 30],
  ["ps4_joypads.jpg", "PS4 Wireless Joypads (Pair)", ["electronics", "gaming"], 49, 25],
  ["printer.jpg", "All-in-One Inkjet Printer", ["electronics", "office"], 129, 8],
  ["mifi.jpg", "Portable MiFi Router", ["electronics", "internet"], 35, 28],
  ["wifi_router.jpg", "Dual-Band WiFi Router", ["electronics", "internet"], 42, 22],

  // Computer accessories & storage
  ["128gb_usb_drive.jpg", "128GB USB Flash Drive", ["computer accessories", "storage"], 14, 80],
  ["external_hdd.jpg", "External Hard Drive 1TB", ["computer accessories", "storage"], 55, 20],
  ["ssd.jpg", "SSD Solid State Drive 500GB", ["computer accessories", "storage"], 69, 18],
  ["keyboard.jpg", "USB Keyboard", ["computer accessories"], 18, 45],
  ["mouse.jpg", "Wireless Optical Mouse", ["computer accessories"], 12, 60],
  ["laptop_charger.jpg", "Universal Laptop Charger", ["computer accessories", "accessory"], 22, 33],
  ["laptop_bag.jpg", "Laptop Bag 15.6 Inch", ["computer accessories", "accessory"], 28, 26],
  ["blank_disk.jpg", "Blank CD/DVD Discs Pack", ["computer accessories", "media"], 9, 100],
  ["mem_box1.png", "Memory Card - High Speed 128GB", ["storage", "phone accessories"], 16, 50],
  ["mem_box2.png", "Memory Card - High Speed 64GB", ["storage", "phone accessories"], 11, 55],

  // Phone accessories, charging & power
  ["data_cable.jpg", "Fast Charge Data Cable", ["phone accessories", "accessory"], 8, 120],
  ["phonecharger.jpg", "Phone Charger Adapter", ["phone accessories", "electrical"], 10, 90],
  ["type_c_fast_charger.jpg", "Type-C Fast Charger", ["phone accessories", "electrical"], 13, 75],
  ["oraimo_c_to_c_cables.jpg", "Oraimo Type-C to Type-C Cable", ["phone accessories", "accessory"], 11, 85],
  ["wall_adapter.jpg", "Wall Adapter Plug", ["phone accessories", "electrical"], 7, 110],
  ["plug.avif", "3-Pin Power Plug Adapter", ["electrical", "home & kitchen"], 6, 95],
  ["powerbank.jpg", "Power Bank 20000mAh", ["phone accessories", "portable", "gadget"], 26, 38],
  ["phone_case.jpg", "Shockproof Phone Case", ["phone accessories", "accessory"], 9, 130],
  ["screen_protector.jpg", "Tempered Glass Screen Protector", ["phone accessories", "accessory"], 5, 150],

  // Fashion & footwear
  ["adidas-shoes.jpg", "Adidas Sneakers", ["footwear", "fashion"], 75, 16],
  ["nike-air-force-one.png", "Nike Air Force One", ["footwear", "fashion"], 110, 14],
  ["nike-air-jordan.png", "Nike Air Jordan", ["footwear", "fashion"], 135, 10],
  ["nike-air-max.jpg", "Nike Air Max", ["footwear", "fashion"], 115, 12],
  ["nike-running-shoes.jpg", "Nike Running Shoes", ["footwear", "sports & outdoors"], 95, 18],
  ["adidas-tee.jpg", "Adidas T-Shirt", ["apparel", "fashion"], 25, 44],
  ["nike-tee.jpg", "Nike T-Shirt", ["apparel", "fashion"], 27, 40],
  ["jacket.webp", "Casual Jacket", ["apparel", "fashion"], 49, 20],
  ["puffer-jacket.jpg", "Winter Puffer Jacket", ["apparel", "fashion"], 65, 15],

  // Groceries & pantry
  ["cerevita.jpg", "Cerevita Cereal 500g", ["groceries"], 6, 70],
  ["everyday-milk.jpg", "Everyday Milk 1L", ["groceries", "dairy"], 2.5, 200],
  ["fresh-milk.jpg", "Fresh Full Cream Milk 1L", ["groceries", "dairy"], 3, 180],
  ["mama's pb.jpg", "Mama's Peanut Butter 800g", ["groceries"], 7.5, 42],
  ["mamas mixed jam.jpg", "Mama's Mixed Jam Jar", ["groceries"], 5.5, 46],
  ["mazoeorange.jpg", "Mazoe Orange Cordial 2L", ["groceries", "drinks"], 5, 65],
  ["mazoeblack.webp", "Mazoe Blackcurrant Cordial 2L", ["groceries", "drinks"], 5, 60],
  ["mazoerasp.jpg", "Mazoe Raspberry Cordial 2L", ["groceries", "drinks"], 5, 58],
  ["megaspaghetti.jpg", "Mega Spaghetti 500g", ["groceries"], 3.5, 90],
  ["milk-chocolate.jpg", "Milk Chocolate Bar", ["groceries", "snacks"], 2, 160],
  ["royco.avif", "Royco Stock Powder", ["groceries"], 4, 75],

  // Fresh produce
  ["green-apple.webp", "Green Apples (1kg)", ["fresh produce", "groceries"], 4.5, 55],
  ["red-apple.jpg", "Red Apples (1kg)", ["fresh produce", "groceries"], 4.5, 55],
  ["lemon.jpg", "Fresh Lemons (1kg)", ["fresh produce", "groceries"], 3, 70],
  ["mango.jpg", "Mangoes (1kg)", ["fresh produce", "groceries"], 5, 40],
  ["pear.jpg", "Pears (1kg)", ["fresh produce", "groceries"], 5.5, 38],
  ["watermelon.png", "Whole Watermelon", ["fresh produce", "groceries"], 6.5, 30],

  // Home & kitchen / appliances
  ["fridge.webp", "Double Door Fridge", ["home & kitchen", "electronics"], 420, 5],
  ["microwave.jpg", "Microwave Oven 20L", ["home & kitchen", "electrical"], 85, 11],
  ["stove.png", "Electric Stove Cooker", ["home & kitchen", "electrical"], 210, 6],
  ["bulb.jpg", "LED Light Bulb (Pack of 4)", ["home & kitchen", "electrical"], 9, 140],

  // Cleaning, household & health
  ["domestos.png", "Domestos Bleach 1L", ["cleaning & household"], 4.5, 80],
  ["boomsoap.jpg", "Boom Detergent Soap", ["cleaning & household"], 3.5, 95],
  ["vim.webp", "Vim Dishwashing Paste", ["cleaning & household"], 3, 88],
  ["toothpaste.webp", "Toothpaste 150g", ["health & beauty"], 3.5, 110],

  // Pet, automotive, tools & outdoors
  ["dog-food.jpg", "Dog Food 5kg Bag", ["pet supplies"], 18, 34],
  ["tyres.png", "Car Tyre", ["automotive"], 65, 14],
  ["screwdriver.png", "Screwdriver Set", ["tools & diy"], 12, 48],
  ["bicycle.png", "Mountain Bicycle", ["sports & outdoors"], 145, 7],
];

const SLIDES = [
  { file: "banner1.jpg", title: "Summer Collection", subtitle: "Up to 40% off on selected styles", link: "/products?category=fashion", sortOrder: 1 },
  { file: "banner2.jpg", title: "Tech Gadgets", subtitle: "Latest electronics and accessories", link: "/products?category=electronics", sortOrder: 2 },
  { file: "banner3.jpg", title: "Home Essentials", subtitle: "Everything for a modern living space", link: "/products?category=home%20%26%20kitchen", sortOrder: 3 },
  { file: "banner4.jpg", title: "Fashion Forward", subtitle: "New season apparel & footwear", link: "/products?category=footwear", sortOrder: 4 },
  { file: "banner5.jpg", title: "Audio Gear", subtitle: "Headphones, speakers and more", link: "/products?category=electronics", sortOrder: 5 },
  { file: "banner6.jpg", title: "Groceries Deals", subtitle: "Everyday essentials at unbeatable prices", link: "/products?category=groceries", sortOrder: 6 },
  { file: "banner7.jpg", title: "Compute Essentials", subtitle: "Laptops, storage and accessories", link: "/products?category=computer%20accessories", sortOrder: 7 },
  { file: "banner8.png", title: "Fresh Produce Deals", subtitle: "Fresh fruit and groceries, delivered", link: "/products?category=fresh%20produce", sortOrder: 8 },
  { file: "banner9.jpg", title: "Home Appliances Sale", subtitle: "Fridges, cookers and more - up to 30% off", link: "/products?category=home%20%26%20kitchen", sortOrder: 9 },
];

const describe = (name, categories) =>
  `${name} - quality product in our ${categories[0]} range. Genuine, well-packed and ready for fast delivery. Shop with confidence at ShopEasy.`;

async function main() {
  if (!process.env.DB_URI) throw new Error("DB_URI is not set in backend/config/config.env");
  await mongoose.connect(process.env.DB_URI);
  console.log("MongoDB connected:", mongoose.connection.host);

  const adminUser =
    (await User.findOne({ role: "admin" })) || (await User.findOne());
  if (!adminUser) throw new Error("No user found in DB to own seeded products. Register a user first.");
  console.log(`Seeding as user: ${adminUser.email} (${adminUser.role})`);

  // --- Categories (union of all product categories) ---
  const categoryNames = [...new Set(PRODUCTS.flatMap(([, , cats]) => cats))];
  let catsCreated = 0;
  for (const name of categoryNames) {
    const res = await Category.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true });
    if (res.upsertedCount) catsCreated++;
  }
  console.log(`Categories: ${catsCreated} created, ${categoryNames.length} total seeded (${categoryNames.join(", ")})`);

  // --- Products ---
  let created = 0;
  let skipped = 0;
  for (let i = 0; i < PRODUCTS.length; i++) {
    const [file, name, categories, price, stock] = PRODUCTS[i];
    const existing = await Product.findOne({ "image.public_id": file });
    if (existing) {
      skipped++;
      continue;
    }
    await Product.create({
      name,
      description: describe(name, categories),
      price,
      image: [
        {
          public_id: file,
          url: `/images/product_images/${encodeURI(file)}`,
        },
      ],
      category: categories,
      stock,
      ratings: Number(((i * 37) % 14 + 35) / 10).toFixed(1),
      numOfReviews: (i * 53) % 120,
      reviews: [],
      user: adminUser._id,
    });
    created++;
  }
  console.log(`Products: ${created} created, ${skipped} already existed, ${PRODUCTS.length} in catalog`);

  // --- Carousel slides ---
  let slidesCreated = 0;
  let slidesSkipped = 0;
  for (const slide of SLIDES) {
    const imageUrl = `/images/banners%20and%20logos/${slide.file}`;
    const exists = await CarouselSlide.findOne({ imageUrl });
    if (exists) {
      slidesSkipped++;
      continue;
    }
    await CarouselSlide.create({
      title: slide.title,
      subtitle: slide.subtitle,
      imageUrl,
      link: slide.link,
      buttonText: "Shop now",
      sortOrder: slide.sortOrder,
      isActive: true,
    });
    slidesCreated++;
  }
  console.log(`Carousel slides: ${slidesCreated} created, ${slidesSkipped} already existed`);

  console.log(
    `TOTALS -> products: ${await Product.countDocuments()}, categories: ${await Category.countDocuments()}, slides: ${await CarouselSlide.countDocuments()}`
  );
}

main()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("Seed failed:", err.message);
    try {
      await mongoose.disconnect();
    } catch {}
    process.exit(1);
  });
