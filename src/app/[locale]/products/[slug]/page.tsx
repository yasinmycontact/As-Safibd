import { notFound } from "next/navigation";
import {
  getLiveApprovedReviews,
  getLiveProductBySlug,
} from "@/backend/services/catalog";
import ProductDetailView from "@/frontend/pages/ProductDetailView";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product, related } = await getLiveProductBySlug(slug);
  if (!product) notFound();

  const approvedReviews = await getLiveApprovedReviews(product.id);
  return (
    <ProductDetailView
      product={product}
      related={related}
      approvedReviews={approvedReviews}
    />
  );
}
