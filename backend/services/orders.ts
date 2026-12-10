import crypto from "crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/database/index";
import {
  auditLogs,
  coupons,
  couponUsages,
  inventory,
  orderAddresses,
  orderItems,
  orders,
  orderStatusHistory,
  products,
  productTranslations,
  productVariants,
  siteSettings,
  stockMovements,
  stockReservations,
} from "@/database/schema/index";
import { sendEmail } from "@/backend/services/email";

export interface ShippingRates {
  insideDhakaMinor: number;
  outsideDhakaMinor: number;
  freeDeliveryThresholdMinor: number | null;
}

export async function getShippingRates(): Promise<ShippingRates> {
  try {
    const row = await db.query.siteSettings.findFirst({
      where: eq(siteSettings.key, "shipping_rates"),
    });

    if (row) {
      return JSON.parse(row.valueJson) as ShippingRates;
    }
  } catch {
    // Fallback when DB is not yet provisioned
  }

  return {
    insideDhakaMinor: 7000,
    outsideDhakaMinor: 13000,
    freeDeliveryThresholdMinor: null,
  };
}

/**
 * AS-SAFI Cap Bundle Pricing (minor units: 100 = 1 BDT):
 * 1 cap = 200 BDT (20000), 2 caps = 300 BDT (30000), each extra cap = 150 BDT (15000).
 */
export function calculateBundleSubtotalMinor(totalQty: number): number {
  if (totalQty <= 0) return 0;
  if (totalQty === 1) return 20000;
  return 30000 + (totalQty - 2) * 15000;
}

export interface CreateOrderInput {
  userId?: string | null;
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  addressLine: string;
  customerNote?: string;
  couponCode?: string;
  items: { productId: string; quantity: number }[];
}

export async function createCodOrder(input: CreateOrderInput) {
  const rates = await getShippingRates();
  const productIds = input.items.map((i) => i.productId);

  const dbProducts = await db
    .select({
      id: products.id,
      sku: products.sku,
      priceMinor: products.priceMinor,
      nameBn: productTranslations.name,
    })
    .from(products)
    .leftJoin(
      productTranslations,
      and(
        eq(productTranslations.productId, products.id),
        eq(productTranslations.locale, "bn")
      )
    )
    .where(inArray(products.id, productIds));

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));
  const totalQty = input.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalMinor = calculateBundleSubtotalMinor(totalQty);

  const isDhaka = input.district.trim().toLowerCase() === "dhaka" ||
    input.district.trim() === "ঢাকা";
  let shippingMinor = isDhaka
    ? rates.insideDhakaMinor
    : rates.outsideDhakaMinor;

  if (
    rates.freeDeliveryThresholdMinor !== null &&
    subtotalMinor >= rates.freeDeliveryThresholdMinor
  ) {
    shippingMinor = 0;
  }

  let discountMinor = 0;
  let appliedCouponId: string | null = null;
  let normalizedCoupon: string | null = null;

  if (input.couponCode?.trim()) {
    const code = input.couponCode.trim().toUpperCase();
    const coupon = await db.query.coupons.findFirst({
      where: eq(coupons.code, code),
    });
    const now = new Date();
    if (
      coupon &&
      coupon.isActive &&
      (!coupon.startsAt || coupon.startsAt <= now) &&
      (!coupon.endsAt || coupon.endsAt >= now) &&
      (coupon.maxUses === null || coupon.usedCount < coupon.maxUses) &&
      subtotalMinor >= coupon.minOrderMinor
    ) {
      discountMinor =
        coupon.discountType === "PERCENT"
          ? Math.round((subtotalMinor * coupon.discountValue) / 100)
          : Math.min(subtotalMinor, coupon.discountValue);
      appliedCouponId = coupon.id;
      normalizedCoupon = coupon.code;
    }
  }

  const totalMinor = Math.max(0, subtotalMinor - discountMinor + shippingMinor);
  const orderId = `ord_${crypto.randomUUID()}`;
  const orderNumber = `AS-${Date.now().toString().slice(-6)}${Math.floor(
    10 + Math.random() * 89
  )}`;
  const trackingToken = crypto.randomBytes(12).toString("hex");

  await db.transaction(async (tx) => {
    await tx.insert(orders).values({
      id: orderId,
      orderNumber,
      userId: input.userId ?? null,
      guestPhone: input.phone,
      trackingToken,
      status: "PENDING",
      paymentMethod: "COD",
      paymentStatus: "UNPAID",
      subtotalMinor,
      discountMinor,
      shippingMinor,
      totalMinor,
      couponCode: normalizedCoupon,
      customerNote: input.customerNote ?? null,
    });

    if (appliedCouponId) {
      await tx.insert(couponUsages).values({
        id: `cu_${crypto.randomUUID()}`,
        couponId: appliedCouponId,
        orderId,
        phone: input.phone,
      });
      await tx
        .update(coupons)
        .set({ usedCount: sql`${coupons.usedCount} + 1` })
        .where(eq(coupons.id, appliedCouponId));
    }

    await tx.insert(orderAddresses).values({
      orderId,
      recipientName: input.recipientName,
      phone: input.phone,
      division: input.division,
      district: input.district,
      upazila: input.upazila,
      addressLine: input.addressLine,
    });

    await tx.insert(orderStatusHistory).values({
      id: `osh_${crypto.randomUUID()}`,
      orderId,
      fromStatus: null,
      toStatus: "PENDING",
      note: "COD Order placed",
    });

    for (const item of input.items) {
      const prod = productMap.get(item.productId);
      if (!prod) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      const variant = await tx.query.productVariants.findFirst({
        where: eq(productVariants.productId, item.productId),
      });

      if (variant) {
        const inv = await tx.query.inventory.findFirst({
          where: eq(inventory.variantId, variant.id),
        });

        if (inv) {
          const available = inv.quantityOnHand - inv.quantityReserved;
          if (available < item.quantity) {
            throw new Error(`Insufficient stock for ${prod.nameBn ?? prod.sku}`);
          }

          await tx
            .update(inventory)
            .set({
              quantityReserved: sql`${inventory.quantityReserved} + ${item.quantity}`,
            })
            .where(eq(inventory.id, inv.id));

          await tx.insert(stockReservations).values({
            id: `sr_${crypto.randomUUID()}`,
            orderId,
            variantId: variant.id,
            quantity: item.quantity,
            status: "ACTIVE",
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          });

          await tx.insert(stockMovements).values({
            id: `sm_${crypto.randomUUID()}`,
            inventoryId: inv.id,
            type: "RESERVE",
            quantityDelta: item.quantity,
            referenceType: "ORDER",
            referenceId: orderId,
          });
        }
      }

      await tx.insert(orderItems).values({
        id: `oi_${crypto.randomUUID()}`,
        orderId,
        productId: prod.id,
        variantId: variant?.id ?? null,
        productNameSnapshot: prod.nameBn ?? prod.sku,
        variantTitleSnapshot: variant?.title ?? "Standard",
        skuSnapshot: prod.sku,
        unitPriceMinor: prod.priceMinor,
        quantity: item.quantity,
        lineTotalMinor: prod.priceMinor * item.quantity,
      });
    }
  });

  // Non-blocking admin alert email via Resend
  void sendEmail({
    to: "jubojubayer34@gmail.com",
    subject: `New COD Order ${orderNumber} (৳${Math.round(totalMinor / 100)})`,
    html: `<p>New order <strong>${orderNumber}</strong> from ${input.recipientName} (${input.phone}), ${input.district}. Total COD: ৳${Math.round(totalMinor / 100)}.</p>`,
  }).catch(() => {});

  return { orderId, orderNumber, totalMinor, shippingMinor, subtotalMinor, discountMinor };
}

export async function updateOrderStatusAdmin(params: {
  orderId: string;
  nextStatus: string;
  actorUserId: string;
  note?: string;
}) {
  const existing = await db.query.orders.findFirst({
    where: eq(orders.id, params.orderId),
  });
  if (!existing) throw new Error("Order not found");

  await db.transaction(async (tx) => {
    await tx
      .update(orders)
      .set({ status: params.nextStatus, updatedAt: new Date() })
      .where(eq(orders.id, params.orderId));

    await tx.insert(orderStatusHistory).values({
      id: `osh_${crypto.randomUUID()}`,
      orderId: params.orderId,
      fromStatus: existing.status,
      toStatus: params.nextStatus,
      note: params.note ?? null,
      actorUserId: params.actorUserId,
    });

    // Auto-release / restock on CANCELLED or RETURNED
    if (
      (params.nextStatus === "CANCELLED" || params.nextStatus === "RETURNED") &&
      existing.status !== "CANCELLED" &&
      existing.status !== "RETURNED"
    ) {
      const reservations = await tx
        .select()
        .from(stockReservations)
        .where(
          and(
            eq(stockReservations.orderId, params.orderId),
            eq(stockReservations.status, "ACTIVE")
          )
        );

      for (const res of reservations) {
        await tx
          .update(inventory)
          .set({
            quantityReserved: sql`MAX(0, ${inventory.quantityReserved} - ${res.quantity})`,
          })
          .where(eq(inventory.variantId, res.variantId));

        await tx
          .update(stockReservations)
          .set({ status: "RELEASED" })
          .where(eq(stockReservations.id, res.id));
      }
    }

    await tx.insert(auditLogs).values({
      id: `aud_${crypto.randomUUID()}`,
      actorUserId: params.actorUserId,
      action: "ORDER_STATUS_CHANGE",
      entityType: "order",
      entityId: params.orderId,
      metadataJson: JSON.stringify({
        from: existing.status,
        to: params.nextStatus,
        note: params.note,
      }),
    });
  });
}
