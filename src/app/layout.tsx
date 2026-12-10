import type { Metadata } from "next";
import { Inter, Noto_Sans_Bengali } from "next/font/google";
import "@/frontend/styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-noto-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AS-SAFI — Premium Islamic & Traditional Lifestyle",
  description:
    "AS-SAFI official store — Islamic Caps, Afghan Star Collection, and traditional lifestyle products in Bangladesh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${inter.variable} ${notoSansBengali.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
