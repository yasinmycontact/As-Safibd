import { notFound } from "next/navigation";
import { getLiveCategoryPageData } from "@/backend/services/catalog";
import CategoryLandingView from "@/frontend/pages/CategoryLandingView";

export const dynamic = "force-dynamic";

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getLiveCategoryPageData(slug);
  if (!data) notFound();

  return (
    <CategoryLandingView
      category={data.category}
      products={data.products}
      allCategories={data.allCategories}
    />
  );
}
