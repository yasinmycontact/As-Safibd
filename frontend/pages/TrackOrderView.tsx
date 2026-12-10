"use client";

import { PackageSearch, Truck } from "lucide-react";
import { useLocale } from "next-intl";
import { useState } from "react";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";

interface TrackResult {
  order: {
    orderNumber: string;
    status: string;
    totalMinor: number;
    createdAt: string | number;
  };
  items: { id: string; productNameSnapshot: string; quantity: number }[];
  history: { id: string; toStatus: string; note: string | null }[];
  shipment: {
    consignmentId: string | null;
    trackingCode: string | null;
    status: string;
  } | null;
}

export default function TrackOrderView() {
  const locale = useLocale();
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(
          orderNumber.trim()
        )}&phone=${encodeURIComponent(phone.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "অর্ডার খুঁজে পাওয়া যায়নি।");
        return;
      }
      setResult(data);
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-10">
          <div className="flex items-center gap-3">
            <PackageSearch className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-bold">
              {locale === "en" ? "Track Your Order" : "অর্ডার ট্র্যাক করুন"}
            </h1>
          </div>
          <p className="mt-2 text-sm text-muted">
            {locale === "en"
              ? "Enter your Order Number and Mobile Number to check live status."
              : "আপনার অর্ডার নম্বর ও মোবাইল নম্বর দিয়ে অর্ডারের বর্তমান অবস্থা দেখুন।"}
          </p>

          <form onSubmit={handleTrack} className="mt-6 grid gap-3 sm:grid-cols-3">
            <input
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="AS-123456"
              className="min-h-[44px] rounded-xl border border-border bg-background px-4 text-sm focus:border-primary focus:outline-none"
            />
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="min-h-[44px] rounded-xl border border-border bg-background px-4 text-sm focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] rounded-xl bg-primary px-6 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {loading
                ? "..."
                : locale === "en"
                  ? "Track Order"
                  : "ট্র্যাক করুন"}
            </button>
          </form>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {result && (
            <div className="mt-8 space-y-6 rounded-2xl border border-border bg-background p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <p className="text-xs text-muted">Order Number</p>
                  <p className="text-lg font-bold text-primary">
                    {result.order.orderNumber}
                  </p>
                </div>
                <span className="rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary">
                  {result.order.status}
                </span>
              </div>

              {result.shipment?.trackingCode && (
                <div className="flex items-center gap-2 rounded-xl bg-surface p-3 text-sm">
                  <Truck className="h-4 w-4 text-primary" />
                  <span>
                    Steadfast Tracking:{" "}
                    <strong>{result.shipment.trackingCode}</strong> (
                    {result.shipment.status})
                  </span>
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold">Items</h3>
                <ul className="mt-2 space-y-1 text-sm text-muted">
                  {result.items.map((item) => (
                    <li key={item.id}>
                      {item.productNameSnapshot} &times; {item.quantity}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold">Status Timeline</h3>
                <ul className="mt-2 space-y-2 text-xs text-muted">
                  {result.history.map((h) => (
                    <li key={h.id} className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-primary" />
                      <strong className="text-foreground">{h.toStatus}</strong>
                      {h.note && <span>— {h.note}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
