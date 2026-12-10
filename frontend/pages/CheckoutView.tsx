"use client";

import { CheckCircle2, Loader2, ShieldCheck, Tag, Truck } from "lucide-react";
import { useLocale } from "next-intl";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ShippingRates } from "@/backend/services/orders";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { trackPixelEvent } from "@/frontend/components/MetaPixel";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";
import { TurnstileWidget } from "@/frontend/components/TurnstileWidget";
import { BD_DIVISIONS_DISTRICTS } from "@/frontend/data/bdLocations";
import { useStorefrontStore } from "@/frontend/stores/cartStore";

export default function CheckoutView({
  shippingRates,
}: {
  shippingRates?: ShippingRates;
}) {
  const locale = useLocale();
  const prefix = locale === "en" ? "/en" : "";
  const items = useStorefrontStore((s) => s.items);
  const clearCart = useStorefrontStore((s) => s.clearCart);

  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [division, setDivision] = useState("Dhaka");
  const [district, setDistrict] = useState("Dhaka");
  const [upazila, setUpazila] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountMinor: number;
  } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalMinor: number;
  } | null>(null);

  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalMinor =
    totalQty === 0
      ? 0
      : totalQty === 1
        ? 20000
        : 30000 + (totalQty - 2) * 15000;
  const subtotalBdt = Math.round(subtotalMinor / 100);

  const insideBdt = Math.round((shippingRates?.insideDhakaMinor ?? 7000) / 100);
  const outsideBdt = Math.round(
    (shippingRates?.outsideDhakaMinor ?? 13000) / 100
  );
  const freeAboveMinor = shippingRates?.freeDeliveryThresholdMinor ?? null;

  const isDhaka = district.trim().toLowerCase() === "dhaka";
  const shippingBdt =
    freeAboveMinor !== null && subtotalMinor >= freeAboveMinor
      ? 0
      : isDhaka
        ? insideBdt
        : outsideBdt;
  const discountBdt = appliedCoupon
    ? Math.round(appliedCoupon.discountMinor / 100)
    : 0;
  const totalBdt = Math.max(0, subtotalBdt - discountBdt + shippingBdt);

  useEffect(() => {
    if (items.length > 0) {
      trackPixelEvent("InitiateCheckout", {
        num_items: totalQty,
        value: totalBdt,
        currency: "BDT",
      });
    }
  }, [items.length, totalQty, totalBdt]);

  async function handleApplyCoupon() {
    setCouponError("");
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput, subtotalMinor }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedCoupon(null);
      setCouponError(data.error ?? "Invalid coupon");
      return;
    }
    setAppliedCoupon({ code: data.code, discountMinor: data.discountMinor });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName,
          phone,
          division,
          district,
          upazila,
          addressLine,
          customerNote,
          couponCode: appliedCoupon?.code,
          turnstileToken,
          honeypot,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "অর্ডার সম্পন্ন করা যায়নি।");
        return;
      }

      trackPixelEvent("Purchase", {
        value: Math.round(data.order.totalMinor / 100),
        currency: "BDT",
      });

      clearCart();
      setConfirmedOrder({
        orderNumber: data.order.orderNumber,
        totalMinor: data.order.totalMinor,
      });
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  const divisions = Object.keys(BD_DIVISIONS_DISTRICTS);
  const districts = BD_DIVISIONS_DISTRICTS[division] ?? ["Dhaka"];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        {confirmedOrder ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-primary/40 bg-surface p-8 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
            <h1 className="mt-4 text-2xl font-bold text-foreground">
              {locale === "en"
                ? "Order Confirmed!"
                : "আলহামদুলিল্লাহ! আপনার অর্ডার কনফার্ম হয়েছে"}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {locale === "en"
                ? "Save your Order Number to track delivery:"
                : "ডেলিভারি ট্র্যাক করতে আপনার অর্ডার নম্বরটি সংরক্ষণ করুন:"}
            </p>
            <div className="mt-4 rounded-2xl border border-border bg-background p-4">
              <p className="text-xs text-muted">Order Number</p>
              <p className="text-2xl font-bold tracking-wider text-primary">
                {confirmedOrder.orderNumber}
              </p>
              <p className="mt-1 text-sm font-semibold">
                {locale === "en" ? "COD Total:" : "মোট পরিশোধযোগ্য:"} ৳
                {Math.round(confirmedOrder.totalMinor / 100)}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={`${prefix}/track-order`}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-primary px-6 text-sm font-semibold text-white"
              >
                {locale === "en" ? "Track Order" : "অর্ডার ট্র্যাক করুন"}
              </Link>
              <Link
                href={`${prefix}/shop`}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-background px-6 text-sm font-semibold"
              >
                {locale === "en" ? "Continue Shopping" : "আরও শপিং করুন"}
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-border bg-surface p-12 text-center">
            <p className="text-base font-semibold">
              {locale === "en"
                ? "Your cart is empty. Add items before checkout."
                : "চেকআউট করার আগে কার্টে অন্তত ১টি ক্যাপ যোগ করুন।"}
            </p>
            <Link
              href={`${prefix}/shop`}
              className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-6 text-sm font-semibold text-white"
            >
              {locale === "en" ? "Go to Shop" : "শপে যান"}
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-8 lg:col-span-2"
            >
              <h1 className="text-2xl font-bold">
                {locale === "en"
                  ? "Cash on Delivery Checkout"
                  : "ক্যাশ অন ডেলিভারি (COD) চেকআউট"}
              </h1>

              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
              />

              {error && (
                <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    {locale === "en" ? "Full Name *" : "আপনার পূর্ণ নাম *"}
                  </label>
                  <input
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="মোহাম্মদ..."
                    className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    {locale === "en"
                      ? "BD Mobile Number *"
                      : "মোবাইল নম্বর (০১XXXXXXXXX) *"}
                  </label>
                  <input
                    required
                    pattern="^01[3-9]\d{8}$"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    {locale === "en" ? "Division *" : "বিভাগ *"}
                  </label>
                  <select
                    value={division}
                    onChange={(e) => {
                      const div = e.target.value;
                      setDivision(div);
                      setDistrict(BD_DIVISIONS_DISTRICTS[div]?.[0] ?? "Dhaka");
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                  >
                    {divisions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    {locale === "en" ? "District *" : "জেলা (৬৪ জেলা) *"}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                  >
                    {districts.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    {locale === "en" ? "Thana / Upazila *" : "থানা / উপজেলা *"}
                  </label>
                  <input
                    required
                    value={upazila}
                    onChange={(e) => setUpazila(e.target.value)}
                    placeholder="Mirpur"
                    className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  {locale === "en" ? "Full Address *" : "বিস্তারিত ঠিকানা *"}
                </label>
                <textarea
                  required
                  rows={2}
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="বাসা নং, রোড নং, এলাকা..."
                  className="w-full rounded-xl border border-border bg-background p-3.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  {locale === "en" ? "Order Note (Optional)" : "নোট (ঐচ্ছিক)"}
                </label>
                <input
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="ডেলিভারি সংক্রান্ত কোনো নির্দেশনা..."
                  className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <TurnstileWidget onVerify={setTurnstileToken} />

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {locale === "en"
                  ? `Confirm COD Order (৳${totalBdt})`
                  : `অর্ডার কনফার্ম করুন (৳${totalBdt})`}
              </button>
            </form>

            <aside className="h-fit space-y-4 rounded-3xl border border-border bg-surface p-6">
              <h2 className="text-lg font-bold">
                {locale === "en" ? "Order Summary" : "অর্ডার বিবরণ"}
              </h2>
              <div className="space-y-2 border-b border-border pb-4 text-sm">
                {items.map((item) => (
                  <div key={item.productId} className="flex justify-between gap-2">
                    <span className="truncate text-muted">
                      {locale === "en" ? item.nameEn : item.nameBn} &times;{" "}
                      {item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon Input */}
              <div className="space-y-2 border-b border-border pb-4">
                <label className="flex items-center gap-1.5 text-xs font-semibold">
                  <Tag className="h-3.5 w-3.5 text-primary" />
                  {locale === "en" ? "Coupon Code" : "কুপন কোড"}
                </label>
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="SAFI10"
                    className="min-h-[38px] flex-1 rounded-lg border border-border bg-background px-3 text-xs uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="rounded-lg bg-primary px-3 text-xs font-semibold text-white"
                  >
                    {locale === "en" ? "Apply" : "প্রয়োগ"}
                  </button>
                </div>
                {couponError && (
                  <p className="text-[11px] text-red-600">{couponError}</p>
                )}
                {appliedCoupon && (
                  <p className="text-[11px] font-semibold text-primary">
                    {appliedCoupon.code} applied (-৳{discountBdt})
                  </p>
                )}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">
                    {locale === "en" ? "Subtotal" : "পণ্য মূল্য"}
                  </span>
                  <span>৳{subtotalBdt}</span>
                </div>
                {discountBdt > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>{locale === "en" ? "Discount" : "ডিসকাউন্ট"}</span>
                    <span>-৳{discountBdt}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">
                    {locale === "en"
                      ? `Delivery (${isDhaka ? "Dhaka" : "Outside Dhaka"})`
                      : `ডেলিভারি (${isDhaka ? "ঢাকা" : "ঢাকার বাইরে"})`}
                  </span>
                  <span>{shippingBdt === 0 ? "FREE" : `৳${shippingBdt}`}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-primary">
                  <span>{locale === "en" ? "Total (COD)" : "সর্বমোট (COD)"}</span>
                  <span>৳{totalBdt}</span>
                </div>
              </div>
              <div className="space-y-2 rounded-2xl bg-background p-4 text-xs text-muted">
                <p className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  {locale === "en"
                    ? "100% Cash on Delivery"
                    : "পণ্য হাতে পেয়ে টাকা পরিশোধ"}
                </p>
                <p className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" />
                  {locale === "en"
                    ? "Shipped via Steadfast Courier"
                    : "Steadfast কুরিয়ার ডেলিভারি"}
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
