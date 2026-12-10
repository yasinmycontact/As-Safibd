"use client";

import { Heart, Search, ShoppingBag, User } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useStorefrontStore } from "@/frontend/stores/cartStore";
import { BrandLogo } from "./BrandLogo";
import { CartDrawer } from "./CartDrawer";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const cartCount = useStorefrontStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const wishlistCount = useStorefrontStore((s) => s.wishlistIds.length);

  const prefix = locale === "en" ? "/en" : "";
  const switchHref =
    locale === "bn"
      ? `/en${pathname === "/" ? "" : pathname}`
      : pathname.replace(/^\/en/, "") || "/";

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(
      q ? `${prefix}/search?q=${encodeURIComponent(q)}` : `${prefix}/search`
    );
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href={prefix || "/"} className="flex shrink-0 items-center">
            <BrandLogo sizeClass="h-10 w-10" showWordmark />
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-medium text-foreground lg:flex">
            <Link href={prefix || "/"} className="transition hover:text-primary">
              {t("home")}
            </Link>
            <Link href={`${prefix}/shop`} className="transition hover:text-primary">
              {t("shop")}
            </Link>
            <Link
              href={`${prefix}/categories`}
              className="transition hover:text-primary"
            >
              {t("categories")}
            </Link>
            <Link
              href={`${prefix}/track-order`}
              className="transition hover:text-primary"
            >
              {t("trackOrder")}
            </Link>
            <Link href={`${prefix}/about`} className="transition hover:text-primary">
              {t("about")}
            </Link>
          </nav>

          <form
            onSubmit={handleSearch}
            className="hidden max-w-xs flex-1 items-center md:flex"
          >
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="h-10 w-full rounded-full border border-border bg-surface pl-9 pr-4 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
              />
            </div>
          </form>

          <div className="flex items-center gap-2">
            <Link
              href={switchHref}
              className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-surface px-3 text-xs font-semibold text-foreground transition hover:border-primary"
            >
              {locale === "bn" ? "EN" : "বাংলা"}
            </Link>

            <ThemeToggle />

            <Link
              href={`${prefix}/wishlist`}
              aria-label={t("wishlist")}
              className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground transition hover:border-primary sm:inline-flex"
            >
              <Heart className="h-4 w-4" />
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t("cart")}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground transition hover:border-primary"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              href={`${prefix}/account`}
              aria-label={t("account")}
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground transition hover:border-primary sm:inline-flex"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <CartDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
