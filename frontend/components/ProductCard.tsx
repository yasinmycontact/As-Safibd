"use client";

import { Check, Heart, ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { trackPixelEvent } from "@/frontend/components/MetaPixel";
import { useStorefrontStore } from "@/frontend/stores/cartStore";

export interface ShowcaseProduct {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  categoryBn: string;
  categoryEn: string;
  imageUrl: string;
  priceMinor: number;
  compareAtMinor?: number;
  inStock: boolean;
  badgeBn?: string;
  badgeEn?: string;
}

export function ProductCard({ product }: { product: ShowcaseProduct }) {
  const locale = useLocale();
  const t = useTranslations("sections");
  const common = useTranslations("common");
  const addItem = useStorefrontStore((s) => s.addItem);
  const wishlistIds = useStorefrontStore((s) => s.wishlistIds);
  const toggleWishlist = useStorefrontStore((s) => s.toggleWishlist);
  const [justAdded, setJustAdded] = useState(false);

  const prefix = locale === "en" ? "/en" : "";
  const isWishlisted = wishlistIds.includes(product.id);
  const name = locale === "en" ? product.nameEn : product.nameBn;
  const category = locale === "en" ? product.categoryEn : product.categoryBn;
  const badge = locale === "en" ? product.badgeEn : product.badgeBn;
  const price = Math.round(product.priceMinor / 100);
  const compareAt = product.compareAtMinor
    ? Math.round(product.compareAtMinor / 100)
    : null;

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
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition hover:border-primary/50 hover:shadow-md ${
        product.inStock ? "" : "opacity-80"
      }`}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-surface">
        <Link href={`${prefix}/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={product.imageUrl}
            alt={name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {!product.inStock ? (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow">
            {locale === "en" ? "Out of Stock" : "স্টক শেষ"}
          </span>
        ) : (
          badge && (
            <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-white shadow">
              {badge}
            </span>
          )
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Wishlist"
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm transition hover:border-primary"
        >
          <Heart
            className={`h-4 w-4 ${isWishlisted ? "fill-accent text-accent" : ""}`}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-medium text-muted">{category}</span>
        <Link href={`${prefix}/products/${product.slug}`}>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-foreground transition hover:text-primary sm:text-base">
            {name}
          </h3>
        </Link>

        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <span className="text-base font-bold text-primary sm:text-lg">
            {common("currency")}
            {price}
          </span>
          {compareAt && (
            <span className="text-xs text-muted line-through">
              {common("currency")}
              {compareAt}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={handleAdd}
          className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-muted/40 disabled:text-muted sm:text-sm"
        >
          {!product.inStock ? (
            <span>{locale === "en" ? "Out of Stock" : "স্টক শেষ"}</span>
          ) : justAdded ? (
            <>
              <Check className="h-4 w-4" />
              {t("added")}
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              {t("addToCart")}
            </>
          )}
        </button>
      </div>
    </article>
  );
}
