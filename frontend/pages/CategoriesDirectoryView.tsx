import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AnnouncementBar } from "@/frontend/components/AnnouncementBar";
import { Footer } from "@/frontend/components/Footer";
import { Header } from "@/frontend/components/Header";
import { MobileBottomNav } from "@/frontend/components/MobileBottomNav";

interface CategoryDirectoryItem {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  descBn: string;
  descEn: string;
  heroImage: string;
}

export default function CategoriesDirectoryView({
  locale,
  categories,
}: {
  locale: string;
  categories: CategoryDirectoryItem[];
}) {
  const en = locale === "en";
  const prefix = en ? "/en" : "";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-2xl font-bold sm:text-3xl">
          {en ? "Shop by Category" : "সব ক্যাটাগরি"}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {en
            ? "Choose a category to open its dedicated collection landing page."
            : "যেকোনো ক্যাটাগরিতে ক্লিক করে সেই ক্যাটাগরির সব পণ্য দেখুন।"}
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`${prefix}/categories/${cat.slug}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-surface transition hover:border-primary hover:shadow-md"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-background">
                <Image
                  src={cat.heroImage}
                  alt={en ? cat.nameEn : cat.nameBn}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="text-lg font-bold group-hover:text-primary">
                    {en ? cat.nameEn : cat.nameBn}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {en ? cat.descEn : cat.descBn}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                  {en ? "Open Collection" : "কালেকশন দেখুন"}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
