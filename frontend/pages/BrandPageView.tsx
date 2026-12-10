import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";

export default function BrandPageView({
  title,
  subtitle,
  sections,
}: {
  title: string;
  subtitle?: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-border bg-surface p-8 sm:p-12">
          <h1 className="text-3xl font-bold text-foreground">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}

          <div className="mt-8 space-y-6">
            {sections.map((s) => (
              <section key={s.heading} className="border-t border-border pt-5">
                <h2 className="text-lg font-bold text-primary">{s.heading}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {s.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
