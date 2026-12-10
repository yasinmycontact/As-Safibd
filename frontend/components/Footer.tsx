import { Mail, MapPin, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const brand = useTranslations("brand");
  const nav = useTranslations("nav");
  const footer = useTranslations("footer");
  const locale = useLocale();
  const prefix = locale === "en" ? "/en" : "";

  return (
    <footer className="border-t border-border bg-surface pb-24 pt-12 md:pb-10">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <BrandLogo sizeClass="h-10 w-10" />
            <h3 className="text-lg font-bold tracking-wider text-primary">
              {brand("name")}
            </h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {brand("description")}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-foreground">
            {footer("quickLinks")}
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <Link href={`${prefix}/shop`} className="hover:text-primary">
                {nav("shop")}
              </Link>
            </li>
            <li>
              <Link href={`${prefix}/categories`} className="hover:text-primary">
                {nav("categories")}
              </Link>
            </li>
            <li>
              <Link href={`${prefix}/track-order`} className="hover:text-primary">
                {nav("trackOrder")}
              </Link>
            </li>
            <li>
              <Link href={`${prefix}/founder`} className="hover:text-primary">
                {footer("founder")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-foreground">
            {footer("policies")}
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <Link href={`${prefix}/privacy-policy`} className="hover:text-primary">
                {footer("privacy")}
              </Link>
            </li>
            <li>
              <Link href={`${prefix}/terms`} className="hover:text-primary">
                {footer("terms")}
              </Link>
            </li>
            <li>
              <Link href={`${prefix}/return-policy`} className="hover:text-primary">
                {footer("returnPolicy")}
              </Link>
            </li>
            <li>
              <Link href={`${prefix}/shipping-policy`} className="hover:text-primary">
                {footer("shippingPolicy")}
              </Link>
            </li>
            <li>
              <Link href={`${prefix}/faq`} className="hover:text-primary">
                {footer("faq")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-foreground">
            {nav("contact")}
          </h4>
          <ul className="mt-3 space-y-2.5 text-sm text-muted">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              <a href="tel:+8801614485883" className="hover:text-primary">
                {brand("phone")}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              <a
                href="mailto:jubojubayer34@gmail.com"
                className="hover:text-primary"
              >
                {brand("email")}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span>{brand("address")}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-border px-4 pt-6 text-center text-xs text-muted sm:px-6">
        {footer("copyright")}
      </div>
    </footer>
  );
}
