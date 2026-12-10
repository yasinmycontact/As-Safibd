import type { MetadataRoute } from "next";
import { SHOWCASE_PRODUCTS } from "@/frontend/data/showcaseCatalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "https://www.assafibd.com";

  const staticRoutes = [
    "",
    "/shop",
    "/categories",
    "/track-order",
    "/about",
    "/founder",
    "/contact",
    "/faq",
    "/privacy-policy",
    "/terms",
    "/return-policy",
    "/shipping-policy",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.flatMap((route) => [
    { url: `${baseUrl}${route}`, lastModified: new Date() },
    { url: `${baseUrl}/en${route}`, lastModified: new Date() },
  ]);

  for (const p of SHOWCASE_PRODUCTS) {
    entries.push({
      url: `${baseUrl}/products/${p.slug}`,
      lastModified: new Date(),
    });
  }

  return entries;
}
