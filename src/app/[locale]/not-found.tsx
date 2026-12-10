import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <span className="rounded-full bg-primary/10 px-4 py-1 text-xs font-bold text-primary">
        404
      </span>
      <h1 className="mt-4 text-3xl font-bold">পৃষ্ঠাটি খুঁজে পাওয়া যায়নি</h1>
      <p className="mt-2 text-sm text-muted">
        আপনি যে লিংকটি খুঁজছেন তা পাওয়া যায়নি বা সরানো হয়েছে।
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
