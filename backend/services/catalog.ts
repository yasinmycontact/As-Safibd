import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/database/index";
import {
  categories,
  categoryTranslations,
  inventory,
  productCategories,
  productImages,
  products,
  productTranslations,
  productVariants,
  reviews,
  siteSettings,
} from "@/database/schema/index";
import type { ShowcaseProduct } from "@/frontend/components/ProductCard";
import { SHOWCASE_PRODUCTS } from "@/frontend/data/showcaseCatalog";

export async function getLiveStorefrontProducts(): Promise<ShowcaseProduct[]> {
  try {
    const rows = await db
      .select({
        id: products.id,
        slug: products.slug,
        priceMinor: products.priceMinor,
        compareAtMinor: products.compareAtMinor,
        isFeatured: products.isFeatured,
        isBestSeller: products.isBestSeller,
        imageUrl: productImages.url,
        quantityOnHand: inventory.quantityOnHand,
        quantityReserved: inventory.quantityReserved,
      })
      .from(products)
      .leftJoin(
        productImages,
        and(
          eq(productImages.productId, products.id),
          eq(productImages.isPrimary, true)
        )
      )
      .leftJoin(productVariants, eq(productVariants.productId, products.id))
      .leftJoin(inventory, eq(inventory.variantId, productVariants.id))
      .where(and(eq(products.isActive, true), isNull(products.deletedAt)))
      .orderBy(asc(products.sku));

    const translations = await db.select().from(productTranslations);
    const transMap = new Map<string, { bn?: string; en?: string }>();
    for (const t of translations) {
      const entry = transMap.get(t.productId) ?? {};
      if (t.locale === "bn") entry.bn = t.name;
      if (t.locale === "en") entry.en = t.name;
      transMap.set(t.productId, entry);
    }

    const prodCats = await db
      .select({
        productId: productCategories.productId,
        locale: categoryTranslations.locale,
        catName: categoryTranslations.name,
      })
      .from(productCategories)
      .innerJoin(
        categoryTranslations,
        eq(productCategories.categoryId, categoryTranslations.categoryId)
      );

    const catMap = new Map<string, { bn?: string; en?: string }>();
    for (const c of prodCats) {
      const entry = catMap.get(c.productId) ?? {};
      if (c.locale === "bn") entry.bn = c.catName;
      if (c.locale === "en") entry.en = c.catName;
      catMap.set(c.productId, entry);
    }

    const seen = new Set<string>();
    const result: ShowcaseProduct[] = [];

    for (const r of rows) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);

      const names = transMap.get(r.id);
      const cats = catMap.get(r.id);
      const available = (r.quantityOnHand ?? 0) - (r.quantityReserved ?? 0);

      result.push({
        id: r.id,
        slug: r.slug,
        nameBn: names?.bn ?? r.slug,
        nameEn: names?.en ?? r.slug,
        categoryBn: cats?.bn ?? "ইসলামিক টুপি",
        categoryEn: cats?.en ?? "Islamic Caps",
        imageUrl: r.imageUrl ?? "/images/products/cap-01.webp",
        priceMinor: r.priceMinor,
        compareAtMinor: r.compareAtMinor ?? undefined,
        inStock: available > 0,
        badgeBn: r.isBestSeller
          ? "বেস্ট সেলার"
          : r.isFeatured
            ? "সিগনেচার"
            : undefined,
        badgeEn: r.isBestSeller
          ? "Best Seller"
          : r.isFeatured
            ? "Signature"
            : undefined,
      });
    }

    return result.length > 0 ? result : SHOWCASE_PRODUCTS;
  } catch {
    return SHOWCASE_PRODUCTS;
  }
}

export async function getLiveProductBySlug(slug: string) {
  const all = await getLiveStorefrontProducts();
  const product = all.find((p) => p.slug === slug) ?? null;
  const related = all.filter((p) => p.slug !== slug).slice(0, 4);
  return { product, related };
}

export async function getLiveApprovedReviews(productId: string) {
  try {
    return await db
      .select()
      .from(reviews)
      .where(
        and(eq(reviews.productId, productId), eq(reviews.isApproved, true))
      )
      .orderBy(desc(reviews.createdAt));
  } catch {
    return [];
  }
}

export const CATEGORY_HERO_IMAGES: Record<string, string> = {
  "islamic-caps": "/images/categories/islamic-caps.jpg",
  "afghani-shirts": "/images/categories/afghani-shirts.jpg",
  "afghan-star-collection": "/images/categories/afghan-pakol.jpg",
  "islamic-clothing": "/images/categories/prayer-mat.jpg",
};

export async function getLiveCategories() {
  try {
    const rows = await db
      .select({
        id: categories.id,
        slug: categories.slug,
        locale: categoryTranslations.locale,
        name: categoryTranslations.name,
        description: categoryTranslations.description,
      })
      .from(categories)
      .innerJoin(
        categoryTranslations,
        eq(categories.id, categoryTranslations.categoryId)
      )
      .where(and(eq(categories.isActive, true), isNull(categories.deletedAt)))
      .orderBy(asc(categories.sortOrder));

    const map = new Map<
      string,
      {
        id: string;
        slug: string;
        nameBn: string;
        nameEn: string;
        descBn: string;
        descEn: string;
        heroImage: string;
      }
    >();
    for (const r of rows) {
      const existing = map.get(r.id) ?? {
        id: r.id,
        slug: r.slug,
        nameBn: r.slug,
        nameEn: r.slug,
        descBn: "",
        descEn: "",
        heroImage:
          CATEGORY_HERO_IMAGES[r.slug] ?? "/images/categories/islamic-caps.jpg",
      };
      if (r.locale === "bn") {
        existing.nameBn = r.name;
        existing.descBn = r.description ?? "";
      }
      if (r.locale === "en") {
        existing.nameEn = r.name;
        existing.descEn = r.description ?? "";
      }
      map.set(r.id, existing);
    }
    if (map.size > 0) return Array.from(map.values());
  } catch {
    // Fallback when DB is not yet provisioned
  }

  return [
    {
      id: "cat_islamic_caps",
      slug: "islamic-caps",
      nameBn: "ইসলামিক টুপি",
      nameEn: "Islamic Caps",
      descBn: "হাতে বাছাই করা প্রিমিয়াম এমব্রয়ডারি ইসলামিক ক্যাপ কালেকশন।",
      descEn: "Finely embroidered Islamic prayer and lifestyle caps.",
      heroImage: "/images/categories/islamic-caps.jpg",
    },
    {
      id: "cat_afghani_shirts",
      slug: "afghani-shirts",
      nameBn: "আফগানি শার্ট",
      nameEn: "Afghani Shirts",
      descBn: "ঐতিহ্যবাহী নকশা ও আরামদায়ক ফেব্রিকে তৈরি প্রিমিয়াম আফগানি শার্ট।",
      descEn: "Traditional Afghani shirts crafted with breathable fabrics.",
      heroImage: "/images/categories/afghani-shirts.jpg",
    },
    {
      id: "cat_afghan_star",
      slug: "afghan-star-collection",
      nameBn: "আফগান স্টার কালেকশন",
      nameEn: "Afghan Star Collection",
      descBn: "AS-SAFI-এর সিগনেচার এক্সক্লুসিভ আফগান স্টার সিরিজ।",
      descEn: "AS-SAFI signature Afghan Star exclusive series.",
      heroImage: "/images/categories/afghan-pakol.jpg",
    },
    {
      id: "cat_islamic_clothing",
      slug: "islamic-clothing",
      nameBn: "ইসলামিক পোশাক",
      nameEn: "Islamic Clothing",
      descBn: "সুন্নাহসম্মত ও মার্জিত পাঞ্জাবি, জুব্বা এবং ঐতিহ্যবাহী পোশাক।",
      descEn: "Modest, dignified Panjabi, Jubbah, and traditional wear.",
      heroImage: "/images/categories/prayer-mat.jpg",
    },
  ];
}

export async function getLiveCategoryPageData(slug: string) {
  const allCategories = await getLiveCategories();
  const category = allCategories.find((c) => c.slug === slug) ?? null;
  if (!category) return null;

  const allProducts = await getLiveStorefrontProducts();

  try {
    const links = await db
      .select({ productId: productCategories.productId })
      .from(productCategories)
      .where(eq(productCategories.categoryId, category.id));

    if (links.length > 0) {
      const allowedIds = new Set(links.map((l) => l.productId));
      return {
        category,
        products: allProducts.filter((p) => allowedIds.has(p.id)),
        allCategories,
      };
    }
  } catch {
    // Fallback filter by category name
  }

  const categoryProducts = allProducts.filter((p) => {
    if (slug === "islamic-caps") return p.categoryEn === "Islamic Caps";
    if (slug === "afghan-star-collection")
      return p.categoryEn === "Afghan Star Collection";
    return false;
  });

  return {
    category,
    products: categoryProducts,
    allCategories,
  };
}

export async function getAnnouncementText(): Promise<{
  bn: string;
  en: string;
} | null> {
  try {
    const row = await db.query.siteSettings.findFirst({
      where: eq(siteSettings.key, "announcement_bar"),
    });
    if (!row) return null;
    return JSON.parse(row.valueJson) as { bn: string; en: string };
  } catch {
    return null;
  }
}
