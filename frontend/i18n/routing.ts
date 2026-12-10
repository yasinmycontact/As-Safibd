import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["bn", "en"],
  defaultLocale: "bn",
  // Serves Bengali at "/" directly without a 307 redirect for faster 3G/4G load
  localePrefix: "as-needed",
  // Always default "/" to Bengali regardless of browser Accept-Language header
  localeDetection: false,
});

export type AppLocale = (typeof routing.locales)[number];
