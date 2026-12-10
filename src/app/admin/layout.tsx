import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/backend/auth/auth";
import { ForbiddenError, requireAdminAccess } from "@/backend/auth/rbac";
import { BrandLogo } from "@/frontend/components/BrandLogo";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let admin;
  try {
    admin = await requireAdminAccess();
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
          <span className="rounded-full bg-red-100 px-4 py-1 text-xs font-bold text-red-700">
            403 Forbidden
          </span>
          <h1 className="mt-4 text-2xl font-bold">
            অ্যাডমিন অ্যাক্সেস অনুমোদিত নয়
          </h1>
          <p className="mt-2 text-sm text-muted">
            এই ড্যাশবোর্ডটি শুধুমাত্র অনুমোদিত AS-SAFI অ্যাডমিনদের জন্য সংরক্ষিত।
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-6 text-sm font-semibold text-white"
          >
            হোমপেজে ফিরে যান
          </Link>
        </main>
      );
    }
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <div className="min-h-screen bg-surface text-foreground">
      <header className="border-b border-border bg-background px-6 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo sizeClass="h-10 w-10" />
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              Admin ({admin.roles.join(", ")})
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold text-muted hover:text-primary"
            >
              View Storefront
            </Link>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold hover:border-red-500 hover:text-red-600"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-6">{children}</main>
    </div>
  );
}
