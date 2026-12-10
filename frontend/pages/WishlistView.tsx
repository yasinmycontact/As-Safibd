"use client";

import { useLocale } from "next-intl";
import Link from "next/link";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";
import { ProductCard } from "@/frontend/components/ProductCard";
import { SHOWCASE_PRODUCTS } from "@/frontend/data/showcaseCatalog";
import { useStorefrontStore } from "@/frontend/stores/cartStore";

export default function WishlistView() {
  const locale = useLocale();
  const prefix = locale === "en" ? "/en" : "";
  const wishlistIds = useStorefrontStore((s) => s.wishlistIds);
  const items = SHOWCASE_PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-bold sm:text-3xl">
          {locale === "en" ? "My Wishlist" : "পছন্দের তালিকা (Wishlist)"}
        </h1>
        {items.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-border bg-surface p-12 text-center">
            <p className="text-base font-semibold">
              {locale === "en"
                ? "No saved items yet"
                : "আপনার উইশলিস্টে এখনো কোনো পণ্য নেই"}
            </p>
            <Link
              href={`${prefix}/shop`}
              className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-6 text-sm font-semibold text-white"
            >
              {locale === "en" ? "Explore Shop" : "শপ দেখুন"}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
