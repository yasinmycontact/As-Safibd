"use client";

import { Loader2, Lock } from "lucide-react";
import { signIn } from "next-auth/react";
import { useLocale } from "next-intl";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";

export default function AuthView({ mode }: { mode: "login" | "register" }) {
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefix = locale === "en" ? "/en" : "";
  const callbackUrl = searchParams.get("callbackUrl") || `${prefix}/account`;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, phone, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "রেজিস্ট্রেশন ব্যর্থ হয়েছে।");
          setLoading(false);
          return;
        }
      }

      const signInRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (signInRes?.error) {
        setError(
          locale === "en"
            ? "Invalid email or password"
            : "ইমেইল বা পাসওয়ার্ড সঠিক নয়।"
        );
        setLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে।");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />

      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
        <div className="w-full rounded-3xl border border-border bg-surface p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-primary">
            <Lock className="h-5 w-5" />
            <h1 className="text-xl font-bold">
              {mode === "login"
                ? locale === "en"
                  ? "Sign In to AS-SAFI"
                  : "AS-SAFI লগইন"
                : locale === "en"
                  ? "Create Customer Account"
                  : "নতুন অ্যাকাউন্ট তৈরি করুন"}
            </h1>
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {locale === "en" ? "Full Name" : "পূর্ণ নাম"}
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {locale === "en" ? "Mobile (01XXXXXXXXX)" : "মোবাইল নম্বর"}
                  </label>
                  <input
                    required
                    pattern="^01[3-9]\d{8}$"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3.5 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "en" ? "Email" : "ইমেইল"}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                {locale === "en" ? "Password (min 8 chars)" : "পাসওয়ার্ড"}
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-white transition hover:opacity-90"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "login"
                ? locale === "en"
                  ? "Sign In"
                  : "লগইন করুন"
                : locale === "en"
                  ? "Create Account"
                  : "রেজিস্টার করুন"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-muted">
            {mode === "login" ? (
              <>
                {locale === "en" ? "New customer?" : "নতুন ক্রেতা?"}{" "}
                <Link
                  href={`${prefix}/register`}
                  className="font-semibold text-primary hover:underline"
                >
                  {locale === "en" ? "Create Account" : "অ্যাকাউন্ট খুলুন"}
                </Link>
              </>
            ) : (
              <>
                {locale === "en"
                  ? "Already have an account?"
                  : "আগে থেকেই অ্যাকাউন্ট আছে?"}{" "}
                <Link
                  href={`${prefix}/login`}
                  className="font-semibold text-primary hover:underline"
                >
                  {locale === "en" ? "Sign In" : "লগইন করুন"}
                </Link>
              </>
            )}
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
