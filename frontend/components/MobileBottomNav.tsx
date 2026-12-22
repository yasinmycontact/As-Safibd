"use client";

import { Heart, Home, ShoppingBag, Store, User } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useStorefrontStore } from "@/frontend/stores/cartStore";

export function MobileBottomNav() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const prefix = locale === "en" ? "/en" : "";
  const cartCount = useStorefrontStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  const items = [
    { href: prefix || "/", label: t("home"), icon: Home },
    { href: `${prefix}/shop`, label: t("shop"), icon: Store },
    { href: `${prefix}/cart`, label: t("cart"), icon: ShoppingBag, badge: cartCount },
    { href: `${prefix}/wishlist`, label: t("wishlist"), icon: Heart },
    { href: `${prefix}/account`, label: t("account"), icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur lg:hidden"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium text-muted transition hover:text-primary"
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute right-3 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
