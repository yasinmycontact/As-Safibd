"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

export function NewsletterSection() {
  const t = useTranslations("sections");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), locale: "bn" }),
    });
    setSubmitted(true);
    setEmail("");
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-border bg-surface p-8 text-center sm:p-12">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
          {t("newsletterTitle")}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
          {t("newsletterSub")}
        </p>

        {submitted ? (
          <p className="mt-6 text-sm font-semibold text-primary">
            {t("newsletterSuccess")}
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("newsletterPlaceholder")}
              className="min-h-[44px] flex-1 rounded-xl border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-primary px-6 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {t("newsletterBtn")}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
