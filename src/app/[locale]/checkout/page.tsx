import { getShippingRates } from "@/backend/services/orders";
import CheckoutView from "@/frontend/pages/CheckoutView";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const shippingRates = await getShippingRates();
  return <CheckoutView shippingRates={shippingRates} />;
}
