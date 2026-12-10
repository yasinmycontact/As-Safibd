import { getLiveCategories } from "@/backend/services/catalog";
import CategoriesDirectoryView from "@/frontend/pages/CategoriesDirectoryView";

export const dynamic = "force-dynamic";

export default async function CategoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const categories = await getLiveCategories();
  return <CategoriesDirectoryView locale={locale} categories={categories} />;
}
