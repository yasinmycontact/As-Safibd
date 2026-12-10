import bcrypt from "bcryptjs";
import { SHOWCASE_PRODUCTS } from "../frontend/data/showcaseCatalog";
import { db } from "./index";
import {
  categories,
  categoryTranslations,
  couriers,
  faqs,
  inventory,
  permissions,
  productCategories,
  productImages,
  products,
  productTranslations,
  productVariants,
  rolePermissions,
  roles,
  siteSettings,
  userRoles,
  users,
  warehouses,
} from "./schema";

async function seed() {
  console.log("Seeding AS-SAFI database...");

  // 1. Roles (Blueprint Part 7.1)
  const roleData = [
    { id: "role_super_admin", slug: "super_admin", name: "Super Admin" },
    { id: "role_admin", slug: "admin", name: "Admin" },
    { id: "role_manager", slug: "manager", name: "Manager" },
    { id: "role_product_mgr", slug: "product_manager", name: "Product Manager" },
    { id: "role_order_mgr", slug: "order_manager", name: "Order Manager" },
    { id: "role_support", slug: "customer_support", name: "Customer Support" },
  ];
  for (const r of roleData) {
    await db.insert(roles).values(r).onConflictDoNothing();
  }

  // 2. Permissions
  const permData = [
    { id: "perm_all", slug: "*", description: "Full system access" },
    { id: "perm_prod_r", slug: "products:read", description: "View products" },
    { id: "perm_prod_w", slug: "products:write", description: "Manage products" },
    { id: "perm_ord_r", slug: "orders:read", description: "View orders" },
    { id: "perm_ord_w", slug: "orders:write", description: "Manage orders" },
    { id: "perm_inv_w", slug: "inventory:write", description: "Manage inventory" },
    { id: "perm_cust_r", slug: "customers:read", description: "View customers" },
  ];
  for (const p of permData) {
    await db.insert(permissions).values(p).onConflictDoNothing();
  }

  await db
    .insert(rolePermissions)
    .values({ roleId: "role_super_admin", permissionId: "perm_all" })
    .onConflictDoNothing();

  // 3. Default Super Admin
  const adminEmail = "jubojubayer34@gmail.com";
  const passwordHash = await bcrypt.hash("ChangeMe@2026!", 12);
  await db
    .insert(users)
    .values({
      id: "user_super_admin",
      email: adminEmail,
      phone: "+8801614485883",
      name: "AS-SAFI Super Admin",
      passwordHash,
      isActive: true,
    })
    .onConflictDoNothing();

  await db
    .insert(userRoles)
    .values({ userId: "user_super_admin", roleId: "role_super_admin" })
    .onConflictDoNothing();

  // 4. Default Warehouse & Steadfast Courier
  await db
    .insert(warehouses)
    .values({
      id: "wh_main",
      name: "Main Warehouse (Dhaka)",
      code: "DHAKA-MAIN",
      isDefault: true,
    })
    .onConflictDoNothing();

  await db
    .insert(couriers)
    .values({
      id: "courier_steadfast",
      code: "steadfast",
      name: "Steadfast Courier",
      isActive: true,
    })
    .onConflictDoNothing();

  // 5. Initial Categories
  const initialCategories = [
    {
      id: "cat_islamic_caps",
      slug: "islamic-caps",
      sortOrder: 1,
      bn: "ইসলামিক টুপি",
      en: "Islamic Caps",
      descBn: "হাতে বাছাই করা প্রিমিয়াম এমব্রয়ডারি ইসলামিক ক্যাপ কালেকশন।",
      descEn: "Finely embroidered Islamic prayer and lifestyle caps.",
    },
    {
      id: "cat_afghani_shirts",
      slug: "afghani-shirts",
      sortOrder: 2,
      bn: "আফগানি শার্ট",
      en: "Afghani Shirts",
      descBn: "ঐতিহ্যবাহী নকশা ও আরামদায়ক ফেব্রিকে তৈরি প্রিমিয়াম আফগানি শার্ট।",
      descEn: "Traditional Afghani shirts crafted with breathable fabrics.",
    },
    {
      id: "cat_afghan_star",
      slug: "afghan-star-collection",
      sortOrder: 3,
      bn: "আফগান স্টার কালেকশন",
      en: "Afghan Star Collection",
      descBn: "AS-SAFI-এর সিগনেচার এক্সক্লুসিভ আফগান স্টার সিরিজ।",
      descEn: "AS-SAFI signature Afghan Star exclusive series.",
    },
    {
      id: "cat_islamic_clothing",
      slug: "islamic-clothing",
      sortOrder: 4,
      bn: "ইসলামিক পোশাক",
      en: "Islamic Clothing",
      descBn: "সুন্নাহসম্মত ও মার্জিত পাঞ্জাবি, জুব্বা এবং ঐতিহ্যবাহী পোশাক।",
      descEn: "Modest, dignified Panjabi, Jubbah, and traditional wear.",
    },
  ];
  for (const c of initialCategories) {
    await db
      .insert(categories)
      .values({ id: c.id, slug: c.slug, sortOrder: c.sortOrder, isActive: true })
      .onConflictDoNothing();
    await db
      .insert(categoryTranslations)
      .values([
        { categoryId: c.id, locale: "bn", name: c.bn, description: c.descBn },
        { categoryId: c.id, locale: "en", name: c.en, description: c.descEn },
      ])
      .onConflictDoNothing();
  }

  // 6. Seed all 20 Showcase Products + Variants + Images + Inventory
  for (let i = 0; i < SHOWCASE_PRODUCTS.length; i++) {
    const p = SHOWCASE_PRODUCTS[i];
    const sku = `AS-CAP-${String(i + 1).padStart(2, "0")}`;
    const catId =
      p.categoryEn === "Afghan Star Collection"
        ? "cat_afghan_star"
        : "cat_islamic_caps";

    await db
      .insert(products)
      .values({
        id: p.id,
        slug: p.slug,
        sku,
        priceMinor: p.priceMinor,
        compareAtMinor: p.compareAtMinor ?? null,
        isFeatured: i < 4,
        isBestSeller: i >= 8 && i < 12,
        isActive: true,
      })
      .onConflictDoNothing();

    await db
      .insert(productTranslations)
      .values([
        {
          productId: p.id,
          locale: "bn",
          name: p.nameBn,
          shortDescription: "✦ আমাদের সবগুলো ক্যাপ এমব্রয়ডারি করা ✦ আরামদায়ক প্রিমিয়াম ফেব্রিক।",
        },
        {
          productId: p.id,
          locale: "en",
          name: p.nameEn,
          shortDescription:
            "Finely embroidered AS-SAFI cap crafted for everyday and Jummah wear.",
        },
      ])
      .onConflictDoNothing();

    await db
      .insert(productCategories)
      .values({ productId: p.id, categoryId: catId })
      .onConflictDoNothing();

    const variantId = `var_${p.id}`;
    await db
      .insert(productVariants)
      .values({
        id: variantId,
        productId: p.id,
        sku: `${sku}-STD`,
        title: "Free Size (Adjustable)",
        priceMinor: p.priceMinor,
        compareAtMinor: p.compareAtMinor ?? null,
        isActive: true,
      })
      .onConflictDoNothing();

    await db
      .insert(productImages)
      .values({
        id: `img_${p.id}`,
        productId: p.id,
        url: p.imageUrl,
        altText: p.nameEn,
        sortOrder: 0,
        isPrimary: true,
      })
      .onConflictDoNothing();

    await db
      .insert(inventory)
      .values({
        id: `inv_${p.id}`,
        warehouseId: "wh_main",
        variantId,
        quantityOnHand: p.inStock ? 50 : 0,
        quantityReserved: 0,
        lowStockThreshold: 5,
      })
      .onConflictDoNothing();
  }

  // 7. Seed Starter Products for Afghani Shirts, Afghan Star Pakol & Islamic Clothing
  const extraProducts = [
    {
      id: "prod_afghani_shirt_royal",
      slug: "afghani-embroidered-shirt-royal",
      sku: "AS-SHIRT-01",
      categoryId: "cat_afghani_shirts",
      priceMinor: 145000,
      compareAtMinor: 175000,
      bn: "আফগানি এমব্রয়ডারি শার্ট — রয়্যাল এডিশন",
      en: "Afghani Embroidered Shirt — Royal Edition",
      descBn: "নিখুঁত এমব্রয়ডারি ও আরামদায়ক কটন ফেব্রিকে তৈরি প্রিমিয়াম আফগানি শার্ট।",
      descEn: "Premium Afghani shirt with fine collar embroidery and breathable cotton.",
      imageUrl: "/images/categories/afghani-shirts.jpg",
    },
    {
      id: "prod_afghan_pakol_classic",
      slug: "afghan-star-wool-pakol",
      sku: "AS-PAKOL-01",
      categoryId: "cat_afghan_star",
      priceMinor: 85000,
      compareAtMinor: 105000,
      bn: "আফগান স্টার ক্লাসিক উলেন পাকোল",
      en: "Afghan Star Classic Wool Pakol",
      descBn: "ঐতিহ্যবাহী আফগান ডিজাইনের খাঁটি উলেন পাকোল টুপি।",
      descEn: "Authentic wool Pakol cap from the Afghan Star Collection.",
      imageUrl: "/images/categories/afghan-pakol.jpg",
    },
    {
      id: "prod_islamic_clothing_set",
      slug: "islamic-clothing-classic-collection",
      sku: "AS-CLOTH-01",
      categoryId: "cat_islamic_clothing",
      priceMinor: 165000,
      compareAtMinor: 195000,
      bn: "সুন্নাহসম্মত ঐতিহ্যবাহী ইসলামিক পোশাক",
      en: "Traditional Modest Islamic Wear",
      descBn: "জুমা ও দৈনন্দিন ব্যবহারের জন্য মার্জিত ও আরামদায়ক ইসলামিক পোশাক।",
      descEn: "Dignified modest Islamic clothing crafted for everyday and Jummah wear.",
      imageUrl: "/images/categories/afghani-shirts.jpg",
    },
    {
      id: "prod_prayer_mat_luxury",
      slug: "luxury-prayer-mat-tasbih-set",
      sku: "AS-PRAYER-01",
      categoryId: "cat_islamic_clothing",
      priceMinor: 125000,
      compareAtMinor: 150000,
      bn: "প্রিমিয়াম জায়নামাজ ও তসবিহ গিফট সেট",
      en: "Luxury Prayer Mat & Tasbih Gift Set",
      descBn: "উপহার ও নিজের ব্যবহারের জন্য চমৎকার নকশার জায়নামাজ ও তসবিহ।",
      descEn: "Elegant prayer mat and tasbih set ideal for gifting and daily prayer.",
      imageUrl: "/images/categories/prayer-mat.jpg",
    },
  ];

  for (const ep of extraProducts) {
    await db
      .insert(products)
      .values({
        id: ep.id,
        slug: ep.slug,
        sku: ep.sku,
        priceMinor: ep.priceMinor,
        compareAtMinor: ep.compareAtMinor,
        isFeatured: true,
        isBestSeller: false,
        isActive: true,
      })
      .onConflictDoNothing();

    await db
      .insert(productTranslations)
      .values([
        { productId: ep.id, locale: "bn", name: ep.bn, shortDescription: ep.descBn },
        { productId: ep.id, locale: "en", name: ep.en, shortDescription: ep.descEn },
      ])
      .onConflictDoNothing();

    await db
      .insert(productCategories)
      .values({ productId: ep.id, categoryId: ep.categoryId })
      .onConflictDoNothing();

    const vId = `var_${ep.id}`;
    await db
      .insert(productVariants)
      .values({
        id: vId,
        productId: ep.id,
        sku: `${ep.sku}-STD`,
        title: "Standard",
        priceMinor: ep.priceMinor,
        compareAtMinor: ep.compareAtMinor,
        isActive: true,
      })
      .onConflictDoNothing();

    await db
      .insert(productImages)
      .values({
        id: `img_${ep.id}`,
        productId: ep.id,
        url: ep.imageUrl,
        altText: ep.en,
        sortOrder: 0,
        isPrimary: true,
      })
      .onConflictDoNothing();

    await db
      .insert(inventory)
      .values({
        id: `inv_${ep.id}`,
        warehouseId: "wh_main",
        variantId: vId,
        quantityOnHand: 30,
        quantityReserved: 0,
        lowStockThreshold: 5,
      })
      .onConflictDoNothing();
  }

  // 8. Default FAQs
  const defaultFaqs = [
    {
      id: "faq_1",
      questionBn: "ডেলিভারি হতে কতদিন সময় লাগে?",
      questionEn: "How long does delivery take?",
      answerBn:
        "ঢাকার ভেতরে ১-২ দিন এবং ঢাকার বাইরে সারা বাংলাদেশে ২-৪ কর্মদিবসের মধ্যে Steadfast কুরিয়ারে ডেলিভারি করা হয়।",
      answerEn:
        "1-2 days inside Dhaka and 2-4 business days across Bangladesh via Steadfast Courier.",
      sortOrder: 1,
    },
    {
      id: "faq_2",
      questionBn: "ক্যাশ অন ডেলিভারি (COD) সুবিধা কি আছে?",
      questionEn: "Is Cash on Delivery available?",
      answerBn:
        "জ্বি, সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা রয়েছে। পণ্য হাতে পেয়ে ডেলিভারিম্যানের কাছে মূল্য পরিশোধ করতে পারবেন।",
      answerEn:
        "Yes! Cash on Delivery is available nationwide across Bangladesh.",
      sortOrder: 2,
    },
    {
      id: "faq_3",
      questionBn: "২টি ক্যাপ বান্ডেল অফারটি কীভাবে কাজ করে?",
      questionEn: "How does the 2-Cap Bundle offer work?",
      answerBn:
        "যেকোনো ২টি ক্যাপ একসাথে অর্ডার করলে নিয়মিত ৳৪০০-এর বদলে মাত্র ৳৩০০ পড়বে, এবং অতিরিক্ত প্রতিটি ক্যাপ ৳১৫০।",
      answerEn:
        "Any 2 caps cost ৳300 instead of ৳400, and each additional cap is only ৳150.",
      sortOrder: 3,
    },
  ];
  for (const f of defaultFaqs) {
    await db.insert(faqs).values(f).onConflictDoNothing();
  }

  // 8. Default Delivery Charge Settings
  await db
    .insert(siteSettings)
    .values({
      key: "shipping_rates",
      valueJson: JSON.stringify({
        insideDhakaMinor: 7000,
        outsideDhakaMinor: 13000,
        freeDeliveryThresholdMinor: null,
      }),
    })
    .onConflictDoNothing();

  console.log("AS-SAFI seed complete.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
