/**
 * AS-SAFI Cap Bundle Pricing (minor units: 100 = 1 BDT):
 * Standard ৳200 caps (priceMinor === 20000) qualify for the bundle:
 * 1 cap = 200 BDT (20000), 2 caps = 300 BDT (30000), each extra cap = 150 BDT (15000).
 * Non-bundle items (e.g. Pakol, Afghani Shirt, Jubba) are priced at priceMinor * quantity.
 */
export const BUNDLE_CAP_UNIT_MINOR = 20000;

export function calculateBundleSubtotalMinor(totalQty: number): number {
  if (totalQty <= 0) return 0;
  if (totalQty === 1) return 20000;
  return 30000 + (totalQty - 2) * 15000;
}

export function calculateCartSubtotalMinor(
  items: { priceMinor: number; quantity: number }[]
): { subtotalMinor: number; bundleCapQty: number; nonBundleMinor: number } {
  let bundleCapQty = 0;
  let nonBundleMinor = 0;

  for (const item of items) {
    const qty = Math.max(0, item.quantity);
    if (item.priceMinor === BUNDLE_CAP_UNIT_MINOR) {
      bundleCapQty += qty;
    } else {
      nonBundleMinor += item.priceMinor * qty;
    }
  }

  const subtotalMinor =
    calculateBundleSubtotalMinor(bundleCapQty) + nonBundleMinor;

  return { subtotalMinor, bundleCapQty, nonBundleMinor };
}
