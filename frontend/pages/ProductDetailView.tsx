"use client";

import {
  Check,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { trackPixelEvent } from "@/frontend/components/MetaPixel";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";
import {
  ProductCard,
  type ShowcaseProduct,
} from "@/frontend/components/ProductCard";
import { useStorefrontStore } from "@/frontend/stores/cartStore";

export interface ProductReviewItem {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
}

export default function ProductDetailView({
  product,
  related,
  approvedReviews = [],
}: {
  product: ShowcaseProduct;
  related: ShowcaseProduct[];
  approvedReviews?: ProductReviewItem[];
}) {
  const locale = useLocale();
  const common = useTranslations("common");
  const prefix = locale === "en" ? "/en" : "";
  const addItem = useStorefrontStore((s) => s.addItem);
  const wishlistIds = useStorefrontStore((s) => s.wishlistIds);
  const toggleWishlist = useStorefrontStore((s) => s.toggleWishlist);
  const [added, setAdded] = useState(false);

  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revSubmitted, setRevSubmitted] = useState(false);

  const name = locale === "en" ? product.nameEn : product.nameBn;
  const category = locale === "en" ? product.categoryEn : product.categoryBn;
  const isWishlisted = wishlistIds.includes(product.id);
  const price = Math.round(product.priceMinor / 100);

  useEffect(() => {
    trackPixelEvent("ViewContent", {
      content_ids: [product.id],
      content_name: product.nameEn,
      value: price,
      currency: "BDT",
    });
  }, [product.id, product.nameEn, price]);

  function handleAdd() {
    if (!product.inStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      nameBn: product.nameBn,
      nameEn: product.nameEn,
      priceMinor: product.priceMinor,
      imageUrl: product.imageUrl,
    });
    trackPixelEvent("AddToCart", {
      content_ids: [product.id],
      content_name: product.nameEn,
      value: price,
      currency: "BDT",
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        reviewerName: revName,
        rating: revRating,
        comment: revComment,
      }),
    });
    if (res.ok) {
      setRevSubmitted(true);
      setRevName("");
      setRevComment("");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-surface">
            <Image
              src={product.imageUrl}
              alt={name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </div>

          <div className="flex flex-col justify-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              {category}
            </span>
            <h1 className="mt-2 text-2xl font-bold sm:text-4xl">{name}</h1>
            <p className="mt-3 text-sm text-muted">
              {locale === "en"
                ? "✦ Finely embroidered AS-SAFI cap crafted for comfort and elegance."
                : "✦ আমাদের সবগুলো ক্যাপ এমব্রয়ডারি করা ✦ প্রিমিয়াম ও আরামদায়ক ফেব্রিক।"}
            </p>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">
                {common("currency")}
                {price}
              </span>
              {product.compareAtMinor && (
                <span className="text-base text-muted line-through">
                  {common("currency")}
                  {Math.round(product.compareAtMinor / 100)}
                </span>
              )}
            </div>

            <div className="mt-4 rounded-2xl border border-accent/40 bg-surface p-4 text-xs sm:text-sm">
              <strong>
                {locale === "en"
                  ? "Bundle Offer: Buy 2 Caps for ৳300!"
                  : "বান্ডেল অফার: যেকোনো ২টি ক্যাপ মাত্র ৳৩০০!"}
              </strong>{" "}
              {locale === "en"
                ? "(Each extra cap only ৳150)"
                : "(অতিরিক্ত প্রতিটি ক্যাপ মাত্র ৳১৫০)"}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!product.inStock}
                onClick={handleAdd}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-white transition hover:opacity-90 disabled:bg-muted/40"
              >
                {!product.inStock ? (
                  locale === "en" ? (
                    "Out of Stock"
                  ) : (
                    "স্টক শেষ"
                  )
                ) : added ? (
                  <>
                    <Check className="h-4 w-4" />
                    {locale === "en" ? "Added to Cart" : "কার্টে যোগ হয়েছে"}
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    {locale === "en" ? "Add to Cart" : "কার্টে যোগ করুন"}
                  </>
                )}
              </button>

              <Link
                href={`${prefix}/checkout`}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-primary bg-background px-6 text-sm font-bold text-primary transition hover:bg-primary/5"
              >
                {locale === "en" ? "Checkout" : "অর্ডার করুন"}
              </Link>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="inline-flex min-h-[48px] w-12 items-center justify-center rounded-xl border border-border bg-surface"
              >
                <Heart
                  className={`h-5 w-5 ${isWishlisted ? "fill-accent text-accent" : ""}`}
                />
              </button>
            </div>

            <div className="mt-8 space-y-2 border-t border-border pt-6 text-sm text-muted">
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                {locale === "en"
                  ? "Cash on Delivery across Bangladesh"
                  : "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি (COD)"}
              </p>
              <p className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                {locale === "en"
                  ? "Fast shipping via Steadfast Courier"
                  : "Steadfast কুরিয়ারের মাধ্যমে দ্রুত ডেলিভারি"}
              </p>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <section className="mt-16 grid gap-8 rounded-3xl border border-border bg-surface p-6 sm:p-8 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold">
              {locale === "en" ? "Customer Reviews" : "ক্রেতাদের রিভিউ"}
            </h2>
            {approvedReviews.length === 0 ? (
              <p className="mt-3 text-sm text-muted">
                {locale === "en"
                  ? "Be the first to review this cap!"
                  : "এই ক্যাপটি সম্পর্কে প্রথম রিভিউ দিন!"}
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {approvedReviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-border bg-background p-4"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-sm">{r.reviewerName}</strong>
                      <span className="flex items-center gap-0.5 text-accent">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-accent" />
                        ))}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleReviewSubmit} className="space-y-3">
            <h3 className="text-base font-bold">
              {locale === "en" ? "Write a Review" : "আপনার মতামত লিখুন"}
            </h3>
            {revSubmitted ? (
              <p className="rounded-xl bg-primary/10 p-3 text-xs font-semibold text-primary">
                {locale === "en"
                  ? "Thank you! Your review is pending moderation."
                  : "ধন্যবাদ! অ্যাডমিন অ্যাপ্রুভ করার পর রিভিউটি প্রকাশিত হবে।"}
              </p>
            ) : (
              <>
                <input
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder={locale === "en" ? "Your Name" : "আপনার নাম"}
                  className="min-h-[42px] w-full rounded-xl border border-border bg-background px-3.5 text-sm"
                />
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="min-h-[42px] w-full rounded-xl border border-border bg-background px-3.5 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} ★
                    </option>
                  ))}
                </select>
                <textarea
                  required
                  rows={2}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder={
                    locale === "en" ? "Share your experience..." : "আপনার অভিজ্ঞতা লিখুন..."
                  }
                  className="w-full rounded-xl border border-border bg-background p-3.5 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[42px] rounded-xl bg-primary px-5 text-xs font-bold text-white"
                >
                  {locale === "en" ? "Submit Review" : "রিভিউ পাঠান"}
                </button>
              </>
            )}
          </form>
        </section>

        <section className="mt-16">
          <h2 className="text-xl font-bold sm:text-2xl">
            {locale === "en" ? "You May Also Like" : "আরও পছন্দের ক্যাপ"}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
