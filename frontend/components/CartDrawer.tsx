"use client";

import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useLocale } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useStorefrontStore } from "@/frontend/stores/cartStore";
import { calculateCartSubtotalMinor } from "@/frontend/lib/pricing";

export function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const locale = useLocale();
  const prefix = locale === "en" ? "/en" : "";
  const items = useStorefrontStore((s) => s.items);
  const updateQty = useStorefrontStore((s) => s.updateQty);
  const removeItem = useStorefrontStore((s) => s.removeItem);

  if (!open) return null;

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const { subtotalMinor, bundleCapQty } = calculateCartSubtotalMinor(items);
  const subtotalBdt = Math.round(subtotalMinor / 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold">
              {locale === "en" ? `Your Cart (${totalQty})` : `আপনার কার্ট (${totalQty})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border hover:border-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {bundleCapQty === 1 && (
            <div className="mb-4 rounded-xl border border-accent/40 bg-amber-50 p-3 text-xs text-amber-950 dark:bg-amber-950/40 dark:text-amber-200">
              {locale === "en"
                ? "Add 1 more cap to unlock the 2-Cap ৳300 Bundle!"
                : "আরও ১টি ক্যাপ যোগ করলে ২টি ক্যাপ মাত্র ৳৩০০ বান্ডেল অফার পাবেন!"}
            </div>
          )}

          {items.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted">
              {locale === "en" ? "Your cart is empty." : "আপনার কার্ট এখনো খালি।"}
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-background">
                    <Image
                      src={item.imageUrl}
                      alt={locale === "en" ? item.nameEn : item.nameBn}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {locale === "en" ? item.nameEn : item.nameBn}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.quantity - 1)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.quantity + 1)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="p-1.5 text-muted hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border p-5">
            <div className="mb-4 flex items-center justify-between text-base font-bold">
              <span>{locale === "en" ? "Subtotal" : "মোট মূল্য"}</span>
              <span className="text-primary">৳{subtotalBdt}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href={`${prefix}/cart`}
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-surface text-xs font-semibold"
              >
                {locale === "en" ? "View Cart" : "কার্ট দেখুন"}
              </Link>
              <Link
                href={`${prefix}/checkout`}
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary text-xs font-bold text-white"
              >
                {locale === "en" ? "Checkout (COD)" : "অর্ডার করুন"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
