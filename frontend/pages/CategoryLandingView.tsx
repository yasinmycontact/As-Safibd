"use client";

import {
  ArrowDown,
  Award,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { useLocale } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";
import {
  ProductCard,
  type ShowcaseProduct,
} from "@/frontend/components/ProductCard";

interface CategoryInfo {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  descBn: string;
  descEn: string;
  heroImage: string;
}

export default function CategoryLandingView({
  category,
  products,
  allCategories,
}: {
  category: CategoryInfo;
  products: ShowcaseProduct[];
  allCategories: CategoryInfo[];
}) {
  const locale = useLocale();
  const en = locale === "en";
  const prefix = en ? "/en" : "";

  const [query, setQuery] = useState("");
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">(
    "default"
  );

  const title = en ? category.nameEn : category.nameBn;
  const description = en
    ? category.descEn || "Explore our curated collection."
    : category.descBn || "আমাদের বাছাইকৃত কালেকশন দেখুন।";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (onlyInStock && !p.inStock) return false;
      if (!q) return true;
      return (
        p.nameBn.toLowerCase().includes(q) || p.nameEn.toLowerCase().includes(q)
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.priceMinor - b.priceMinor);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.priceMinor - a.priceMinor);
    }
    return list;
  }, [products, query, onlyInStock, sortBy]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />

      <main className="flex-1">
        {/* 1. Editorial Category Hero */}
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-primary via-primary/95 to-emerald-950 text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100">
                <Link href={prefix || "/"} className="hover:underline">
                  {en ? "Home" : "হোম"}
                </Link>
                <span>/</span>
                <Link href={`${prefix}/categories`} className="hover:underline">
                  {en ? "Categories" : "ক্যাটাগরি"}
                </Link>
                <span>/</span>
                <span className="font-semibold text-amber-200">{title}</span>
              </div>

              <div className="mt-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/60 bg-black/20 px-3.5 py-1 text-xs font-semibold text-amber-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  {en
                    ? `AS-SAFI • ${products.length} Curated Items`
                    : `AS-SAFI • ${products.length}টি বাছাইকৃত পণ্য`}
                </span>
                <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                  {title}
                </h1>
                <p className="mt-4 text-base leading-relaxed text-emerald-100 sm:text-lg">
                  {description}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="#collection-grid"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-accent px-6 text-sm font-bold text-stone-950 transition hover:opacity-90"
                  >
                    {en ? "Browse Collection" : "সব ডিজাইন দেখুন"}
                    <ArrowDown className="h-4 w-4" />
                  </a>
                  <Link
                    href={`${prefix}/shop`}
                    className="inline-flex min-h-[46px] items-center rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                  >
                    {en ? "All Products" : "সব ক্যাটাগরি"}
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border-2 border-accent/60 bg-background/10 shadow-2xl">
                <Image
                  src={category.heroImage}
                  alt={title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5">
                  <p className="text-xs font-semibold tracking-widest text-amber-200 uppercase">
                    AS-SAFI SIGNATURE QUALITY
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-white">
                    {en
                      ? "Authentic Craftsmanship • Cash on Delivery"
                      : "নিখুঁত মান ও সারাদেশে ক্যাশ অন ডেলিভারি"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Quick Category Switcher Strip */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6">
            {allCategories.map((c) => {
              const active = c.slug === category.slug;
              return (
                <Link
                  key={c.id}
                  href={`${prefix}/categories/${c.slug}`}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-primary text-white shadow-sm"
                      : "border border-border bg-background text-foreground hover:border-primary"
                  }`}
                >
                  {en ? c.nameEn : c.nameBn}
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. Craftsmanship & Quality Strip */}
        <section className="mx-auto grid max-w-7xl gap-4 px-4 pt-8 sm:grid-cols-3 sm:px-6">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4">
            <Award className="h-6 w-6 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-bold">
                {en ? "Hand-Inspected Quality" : "হাতে যাচাইকৃত মান"}
              </p>
              <p className="text-xs text-muted">
                {en
                  ? "Fine stitching & breathable fabric"
                  : "নিখুঁত সেলাই ও আরামদায়ক ফেব্রিক"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4">
            <ShieldCheck className="h-6 w-6 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-bold">
                {en ? "100% Cash on Delivery" : "ক্যাশ অন ডেলিভারি (COD)"}
              </p>
              <p className="text-xs text-muted">
                {en
                  ? "Pay only after receiving your parcel"
                  : "পণ্য হাতে পেয়ে টাকা পরিশোধ"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4">
            <Truck className="h-6 w-6 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-bold">
                {en ? "Steadfast Nationwide Delivery" : "Steadfast দ্রুত ডেলিভারি"}
              </p>
              <p className="text-xs text-muted">
                {en ? "Dhaka ৳70 • Outside ৳130" : "ঢাকা ৳৭০ • ঢাকার বাইরে ৳১৩০"}
              </p>
            </div>
          </div>
        </section>

        {/* 4. Filter Toolbar + Full Product Gallery */}
        <section
          id="collection-grid"
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
            <h2 className="text-xl font-bold sm:text-2xl">
              {en ? `${title} Gallery` : `${title} কালেকশন`} ({filtered.length})
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={en ? "Search in category..." : "ক্যাটাগরিতে খুঁজুন..."}
                  className="h-10 rounded-xl border border-border bg-surface pl-9 pr-3 text-xs focus:border-primary focus:outline-none sm:text-sm"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "default" | "price-asc" | "price-desc"
                  )
                }
                className="h-10 rounded-xl border border-border bg-surface px-3 text-xs font-medium focus:border-primary focus:outline-none"
              >
                <option value="default">
                  {en ? "Sort: Featured" : "সাজান: ডিফল্ট"}
                </option>
                <option value="price-asc">
                  {en ? "Price: Low to High" : "দাম: কম থেকে বেশি"}
                </option>
                <option value="price-desc">
                  {en ? "Price: High to Low" : "দাম: বেশি থেকে কম"}
                </option>
              </select>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="accent-primary"
                />
                {en ? "In Stock" : "স্টকে আছে"}
              </label>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="my-12 rounded-3xl border border-border bg-surface p-10 text-center">
              <h3 className="text-lg font-bold">
                {en
                  ? `${title} — New Collection Arriving Soon`
                  : `${title} — নতুন কালেকশন শীঘ্রই যুক্ত হচ্ছে`}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                {en
                  ? "We are preparing fresh designs for this category. Contact us on WhatsApp or check our Islamic Caps collection."
                  : "এই ক্যাটাগরিতে নতুন ডিজাইন যোগ করা হচ্ছে। প্রি-অর্ডার বা বিস্তারিত জানতে হোয়াটসঅ্যাপে যোগাযোগ করুন অথবা আমাদের ক্যাপ কালেকশন দেখুন।"}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href={`${prefix}/categories/islamic-caps`}
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-primary px-6 text-xs font-bold text-white"
                >
                  {en ? "Browse Islamic Caps" : "ইসলামিক টুপি দেখুন"}
                </Link>
                <a
                  href="https://wa.me/8801614485883"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-background px-6 text-xs font-semibold"
                >
                  {en ? "WhatsApp Inquiry" : "হোয়াটসঅ্যাপে জানুন"}
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
