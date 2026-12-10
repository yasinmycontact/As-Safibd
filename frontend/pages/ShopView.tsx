"use client";

import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";
import { ProductCard, type ShowcaseProduct } from "@/frontend/components/ProductCard";
import { SHOWCASE_PRODUCTS } from "@/frontend/data/showcaseCatalog";

export default function ShopView({
  liveProducts,
  initialQuery = "",
}: {
  liveProducts?: ShowcaseProduct[];
  initialQuery?: string;
}) {
  const locale = useLocale();
  const nav = useTranslations("nav");
  const [query, setQuery] = useState(initialQuery);
  const [onlyInStock, setOnlyInStock] = useState(false);

  const products =
    liveProducts && liveProducts.length > 0 ? liveProducts : SHOWCASE_PRODUCTS;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (onlyInStock && !p.inStock) return false;
      if (!q) return true;
      return (
        p.nameBn.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.categoryEn.toLowerCase().includes(q)
      );
    });
  }, [query, onlyInStock, products]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">{nav("shop")}</h1>
            <p className="mt-1 text-sm text-muted">
              {locale === "en"
                ? `Showing ${filtered.length} embroidered caps • 2 caps bundle ৳300`
                : `মোট ${filtered.length}টি এমব্রয়ডারি ক্যাপ • ২টি ক্যাপ বান্ডেল মাত্র ৳৩০০`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={nav("searchPlaceholder")}
                className="h-10 rounded-xl border border-border bg-surface pl-9 pr-4 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="accent-primary"
              />
              {locale === "en" ? "In Stock Only" : "শুধু স্টকে আছে"}
            </label>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="my-16 rounded-2xl border border-border bg-surface p-12 text-center">
            <p className="text-base font-semibold">
              {locale === "en" ? "No products found" : "কোনো পণ্য পাওয়া যায়নি"}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
