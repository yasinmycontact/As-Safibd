import { getLiveStorefrontProducts } from "@/backend/services/catalog";
import ShopView from "@/frontend/pages/ShopView";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const liveProducts = await getLiveStorefrontProducts();
  return <ShopView liveProducts={liveProducts} initialQuery={q ?? ""} />;
}
