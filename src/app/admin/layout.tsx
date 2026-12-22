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
      <header className="border-b border-border bg-background px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BrandLogo sizeClass="h-9 w-9 sm:h-10 sm:w-10" />
            <span className="whitespace-nowrap rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary sm:px-3 sm:text-xs">
              Admin <span className="hidden sm:inline">(Super Admin)</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="whitespace-nowrap text-xs font-semibold text-muted hover:text-primary"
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
                className="whitespace-nowrap rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold hover:border-red-500 hover:text-red-600 sm:px-3.5 sm:py-2"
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
