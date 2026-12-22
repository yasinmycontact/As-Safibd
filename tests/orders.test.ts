import { describe, expect, it } from "vitest";
import {
  calculateBundleSubtotalMinor,
  calculateCartSubtotalMinor,
} from "@/backend/services/orders";
import { mapSteadfastToOrderStatus } from "@/backend/services/steadfast";

describe("AS-SAFI Bundle Pricing", () => {
  it("calculates 1, 2, and 3+ cap prices in minor units", () => {
    expect(calculateBundleSubtotalMinor(0)).toBe(0);
    expect(calculateBundleSubtotalMinor(1)).toBe(20000); // 200 BDT
    expect(calculateBundleSubtotalMinor(2)).toBe(30000); // 300 BDT bundle
    expect(calculateBundleSubtotalMinor(3)).toBe(45000); // 450 BDT
    expect(calculateBundleSubtotalMinor(4)).toBe(60000); // 600 BDT
  });

  it("applies bundle discount only to 200 BDT caps and preserves non-cap prices", () => {
    const res = calculateCartSubtotalMinor([
      { priceMinor: 20000, quantity: 2 }, // 2 caps -> 300 BDT (30000)
      { priceMinor: 85000, quantity: 1 }, // 1 Pakol -> 850 BDT (85000)
    ]);
    expect(res.bundleCapQty).toBe(2);
    expect(res.nonBundleMinor).toBe(85000);
    expect(res.subtotalMinor).toBe(115000); // 1150 BDT total
  });
});

describe("Steadfast Status Mapping", () => {
  it("maps Steadfast courier statuses accurately", () => {
    expect(mapSteadfastToOrderStatus("delivered")).toBe("DELIVERED");
    expect(mapSteadfastToOrderStatus("cancelled")).toBe("FAILED_DELIVERY");
    expect(mapSteadfastToOrderStatus("in_review")).toBe("SHIPPED");
    expect(mapSteadfastToOrderStatus("hold")).toBe("SHIPPED");
  });
});
