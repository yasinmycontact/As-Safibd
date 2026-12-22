"use client";

import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/frontend/components/BrandLogo";

export function AdminPasswordGate() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "ভুল পাসওয়ার্ড!");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-accent/50 bg-background p-7 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandLogo sizeClass="h-12 w-12" showWordmark />
          <div className="mt-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-xl font-bold text-foreground">
            অ্যাডমিন ড্যাশবোর্ড লক করা
          </h1>
          <p className="mt-1 text-xs text-muted">
            ড্যাশবোর্ডে প্রবেশ করতে অনুগ্রহ করে অ্যাডমিন পাসওয়ার্ড দিন।
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3 text-center text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleUnlock} className="mt-5 space-y-4">
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              required
              autoFocus
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="পাসওয়ার্ড লিখুন..."
              className="min-h-[48px] w-full rounded-xl border border-border bg-surface pl-4 pr-11 text-center text-base font-semibold tracking-widest focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label="Toggle passcode visibility"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
            >
              {show ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            ড্যাশবোর্ড আনলক করুন
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-muted hover:text-primary hover:underline"
          >
            &larr; হোমপেজে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
