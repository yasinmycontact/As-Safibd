import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ADMIN_GATE_COOKIE,
  isAdminGateUnlocked,
} from "@/backend/auth/adminGate";
import { AdminPasswordGate } from "@/frontend/components/AdminPasswordGate";
import { BrandLogo } from "@/frontend/components/BrandLogo";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const unlocked = await isAdminGateUnlocked();

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-surface text-foreground">
        <AdminPasswordGate />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-foreground">
      <header className="border-b border-border bg-background px-6 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo sizeClass="h-10 w-10" />
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              Admin (Super Admin)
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
                const cookieStore = await cookies();
                cookieStore.delete(ADMIN_GATE_COOKIE);
                cookieStore.delete("assafi_admin_gate");
                redirect("/admin");
              }}
            >
              <button
                type="submit"
                className="rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold hover:border-red-500 hover:text-red-600"
              >
                Lock Admin
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-6">{children}</main>
    </div>
  );
}
