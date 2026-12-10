"use client";

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";
import { useStorefrontStore } from "@/frontend/stores/cartStore";

export default function CartView() {
  const locale = useLocale();
  const nav = useTranslations("nav");
  const common = useTranslations("common");
  const items = useStorefrontStore((s) => s.items);
  const updateQty = useStorefrontStore((s) => s.updateQty);
  const removeItem = useStorefrontStore((s) => s.removeItem);
  const prefix = locale === "en" ? "/en" : "";

  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);
  // AS-SAFI Bundle Pricing: 1 cap = 200 BDT; 2 caps = 300 BDT; each extra cap = 150 BDT
  const subtotalBdt =
    totalQty === 0
      ? 0
      : totalQty === 1
        ? 200
        : 300 + (totalQty - 2) * 150;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-bold sm:text-3xl">{nav("cart")}</h1>

        {items.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-border bg-surface p-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-muted" />
            <p className="mt-4 text-base font-semibold">
              {locale === "en"
                ? "Your cart is currently empty"
                : "আপনার কার্টটি এখনো খালি"}
            </p>
            <Link
              href={`${prefix}/shop`}
              className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-6 text-sm font-semibold text-white"
            >
              {locale === "en" ? "Browse Caps" : "ক্যাপ দেখুন"}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-background">
                    <Image
                      src={item.imageUrl}
                      alt={locale === "en" ? item.nameEn : item.nameBn}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold sm:text-base">
                      {locale === "en" ? item.nameEn : item.nameBn}
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      {common("currency")}
                      {Math.round(item.priceMinor / 100)}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateQty(item.productId, item.quantity - 1)
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-6 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQty(item.productId, item.quantity + 1)
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    aria-label="Remove item"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <aside className="h-fit rounded-2xl border border-border bg-surface p-6">
              <h2 className="text-lg font-bold">
                {locale === "en" ? "Order Summary" : "অর্ডার সারসংক্ষেপ"}
              </h2>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-muted">
                  <span>{locale === "en" ? "Total Caps" : "মোট ক্যাপ"}</span>
                  <span>{totalQty}</span>
                </div>
                <div className="flex justify-between font-bold text-foreground">
                  <span>{locale === "en" ? "Subtotal" : "মোট মূল্য"}</span>
                  <span className="text-primary">
                    {common("currency")}
                    {subtotalBdt}
                  </span>
                </div>
              </div>
              {totalQty === 1 && (
                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  {locale === "en"
                    ? "Add 1 more cap to unlock the ৳300 2-Cap Bundle!"
                    : "আরও ১টি ক্যাপ যোগ করলে ২টি ক্যাপ মাত্র ৳৩০০ বান্ডেল অফার পাবেন!"}
                </p>
              )}
              <Link
                href={`${prefix}/checkout`}
                className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-white transition hover:opacity-90"
              >
                {locale === "en"
                  ? "Proceed to COD Checkout"
                  : "ক্যাশ অন ডেলিভারি চেকআউট"}
              </Link>
            </aside>
          </div>
        )}
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
