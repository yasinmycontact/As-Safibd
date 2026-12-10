import { getLiveStorefrontProducts } from "@/backend/services/catalog";
import ShopView from "@/frontend/pages/ShopView";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const liveProducts = await getLiveStorefrontProducts();
  return <ShopView liveProducts={liveProducts} />;
}
