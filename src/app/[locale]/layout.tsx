import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { MetaPixel } from "@/frontend/components/MetaPixel";
import { WhatsAppFloat } from "@/frontend/components/WhatsAppFloat";
import { routing, type AppLocale } from "@/frontend/i18n/routing";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as AppLocale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <MetaPixel />
      {children}
      <WhatsAppFloat />
    </NextIntlClientProvider>
  );
}
