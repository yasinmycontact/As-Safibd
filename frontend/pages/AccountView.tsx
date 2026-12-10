import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/backend/auth/auth";
import { requireSession } from "@/backend/auth/rbac";
import { db } from "@/database/index";
import { orders } from "@/database/schema/index";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";

export default async function AccountView({ locale }: { locale: string }) {
  let user;
  try {
    user = await requireSession();
  } catch {
    redirect(locale === "en" ? "/en/login" : "/login");
  }

  const userOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, user.id))
    .orderBy(desc(orders.createdAt));

  const prefix = locale === "en" ? "/en" : "";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-surface p-6">
          <div>
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-sm text-muted">{user.email}</p>
          </div>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: prefix || "/" });
            }}
          >
            <button
              type="submit"
              className="min-h-[42px] rounded-xl border border-border bg-background px-5 text-xs font-semibold hover:border-red-500 hover:text-red-600"
            >
              {locale === "en" ? "Sign Out" : "লগআউট"}
            </button>
          </form>
        </div>

        <section className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">
              {locale === "en" ? "My Orders" : "আমার অর্ডারসমূহ"}
            </h2>
            <Link
              href={`${prefix}/track-order`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {locale === "en" ? "Track Guest Order" : "অর্ডার ট্র্যাক"}
            </Link>
          </div>

          {userOrders.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
              {locale === "en"
                ? "You have not placed any orders while signed in yet."
                : "আপনার অ্যাকাউন্টে এখনো কোনো অর্ডার নেই।"}
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {userOrders.map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5"
                >
                  <div>
                    <p className="font-bold text-primary">{o.orderNumber}</p>
                    <p className="text-xs text-muted">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold">
                      ৳{Math.round(o.totalMinor / 100)}
                    </span>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                      {o.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
