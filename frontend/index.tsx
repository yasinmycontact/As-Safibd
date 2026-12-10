import {
  ArrowRight,
  Award,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";
import { NewsletterSection } from "@/frontend/components/NewsletterSection";
import { ProductCard, type ShowcaseProduct } from "@/frontend/components/ProductCard";
import {
  CUSTOMER_REVIEWS,
  FEATURED_CATEGORIES,
  SHOWCASE_PRODUCTS,
} from "@/frontend/data/showcaseCatalog";

/**
 * AS-SAFI Storefront Main Index Page (12 Sections)
 * Location: frontend/index.tsx
 */
export default function StorefrontIndex({
  liveProducts,
  announcementText,
}: {
  liveProducts?: ShowcaseProduct[];
  announcementText?: string;
}) {
  const products =
    liveProducts && liveProducts.length > 0 ? liveProducts : SHOWCASE_PRODUCTS;
  const locale = useLocale();
  const hero = useTranslations("hero");
  const sections = useTranslations("sections");
  const promo = useTranslations("promo");
  const benefits = useTranslations("benefits");
  const prefix = locale === "en" ? "/en" : "";

  const benefitItems = [
    {
      icon: ShieldCheck,
      title: benefits("codTitle"),
      desc: benefits("codDesc"),
    },
    {
      icon: Truck,
      title: benefits("shippingTitle"),
      desc: benefits("shippingDesc"),
    },
    {
      icon: Award,
      title: benefits("qualityTitle"),
      desc: benefits("qualityDesc"),
    },
    {
      icon: PhoneCall,
      title: benefits("supportTitle"),
      desc: benefits("supportDesc"),
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* 1. Announcement Bar */}
      <AnnouncementBar customText={announcementText} />

      {/* 2. Header */}
      <Header />

      <main className="flex-1">
        {/* 3. Hero Banner */}
        <section className="relative overflow-hidden border-b border-border bg-surface">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-background px-3.5 py-1 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                {hero("badge")}
              </span>
              <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
                {hero("title")}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
                {hero("subtitle")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={`${prefix}/shop`}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  {hero("ctaPrimary")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`${prefix}/categories`}
                  className="inline-flex min-h-[46px] items-center rounded-xl border border-border bg-background px-6 text-sm font-semibold text-foreground transition hover:border-primary"
                >
                  {hero("ctaSecondary")}
                </Link>
              </div>
            </div>

            <div className="relative flex items-center justify-center">
              <div className="grid w-full max-w-lg grid-cols-2 gap-3 rounded-3xl border border-accent/30 bg-background p-4 shadow-xl">
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
                  <Image
                    src="/images/products/cap-01.webp"
                    alt="Gold Kalima Cap"
                    fill
                    sizes="240px"
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
                  <Image
                    src="/images/products/cap-02.webp"
                    alt="White Kalima Cap"
                    fill
                    sizes="240px"
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="col-span-2 flex items-center justify-between rounded-2xl bg-primary px-4 py-3 text-white">
                  <div>
                    <p className="text-xs font-medium text-amber-200">
                      ✦ আমাদের সবগুলো ক্যাপ এমব্রয়ডারি করা ✦
                    </p>
                    <p className="text-sm font-bold">
                      {locale === "en"
                        ? "2 Caps Bundle Offer — Only ৳300"
                        : "একটি কিনলে আরেকটি ফ্রি • ২টি মাত্র ৳৩০০"}
                    </p>
                  </div>
                  <Link
                    href={`${prefix}/shop`}
                    className="rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-stone-950"
                  >
                    {locale === "en" ? "Shop" : "দেখুন"}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Featured Categories */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                {sections("featuredCategories")}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {sections("featuredCategoriesSub")}
              </p>
            </div>
            <Link
              href={`${prefix}/categories`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {sections("viewAll")}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {FEATURED_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`${prefix}/categories/${cat.slug}`}
                className="group overflow-hidden rounded-2xl border border-border bg-surface transition hover:border-primary/60 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-background">
                  <Image
                    src={cat.imageUrl}
                    alt={locale === "en" ? cat.titleEn : cat.titleBn}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <span className="inline-block rounded-full bg-background px-2.5 py-0.5 text-[11px] font-medium text-primary">
                    {locale === "en" ? cat.countLabelEn : cat.countLabelBn}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-foreground group-hover:text-primary">
                    {locale === "en" ? cat.titleEn : cat.titleBn}
                  </h3>
                  <p className="mt-1 text-xs text-muted">
                    {locale === "en" ? cat.subtitleEn : cat.subtitleBn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Featured Products */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                {sections("featuredProducts")}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {sections("featuredProductsSub")}
              </p>
            </div>
            <Link
              href={`${prefix}/shop`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {sections("viewAll")}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* 6. Promotional Banner */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-accent/40 bg-gradient-to-r from-primary to-emerald-900 p-8 text-white sm:flex-row sm:items-center sm:p-12">
            <div className="max-w-xl">
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-stone-950">
                {promo("badge")}
              </span>
              <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                {promo("title")}
              </h2>
              <p className="mt-2 text-sm text-emerald-100">{promo("subtitle")}</p>
            </div>
            <Link
              href={`${prefix}/shop`}
              className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-primary transition hover:bg-amber-50"
            >
              {promo("cta")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* 7. New Arrivals */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                {sections("newArrivals")}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {sections("newArrivalsSub")}
              </p>
            </div>
            <Link
              href={`${prefix}/shop`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {sections("viewAll")}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.slice(4, 8).map((product) => (
              <ProductCard key={`new-${product.id}`} product={product} />
            ))}
          </div>
        </section>

        {/* 8. Best Sellers */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                {sections("bestSellers")}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {sections("bestSellersSub")}
              </p>
            </div>
            <Link
              href={`${prefix}/shop`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {sections("viewAll")}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.slice(8, 12).map((product) => (
              <ProductCard key={`best-${product.id}`} product={product} />
            ))}
          </div>
        </section>

        {/* 9. Brand Benefits */}
        <section className="border-y border-border bg-surface py-12">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
            {benefitItems.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="rounded-2xl border border-border bg-background p-6"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-foreground">
                    {b.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {b.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 10. Customer Reviews */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              {sections("reviewsTitle")}
            </h2>
            <p className="mt-1 text-sm text-muted">{sections("reviewsSub")}</p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {CUSTOMER_REVIEWS.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-border bg-surface p-6"
              >
                <div className="flex gap-1 text-accent">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent" />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-foreground">
                  &ldquo;{locale === "en" ? rev.textEn : rev.textBn}&rdquo;
                </p>
                <p className="mt-4 text-xs font-semibold text-primary">
                  {rev.name} &middot;{" "}
                  {locale === "en" ? rev.cityEn : rev.cityBn}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 11. Newsletter */}
        <NewsletterSection />
      </main>

      {/* 12. Footer */}
      <Footer />

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav />
    </div>
  );
}
