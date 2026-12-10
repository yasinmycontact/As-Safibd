"use server";

import crypto from "crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { generateSecret } from "otplib";
import { requirePermission } from "@/backend/auth/rbac";
import { updateOrderStatusAdmin } from "@/backend/services/orders";
import { createSteadfastConsignment } from "@/backend/services/steadfast";
import { db } from "@/database/index";
import {
  auditLogs,
  categories,
  categoryTranslations,
  coupons,
  faqs,
  inventory,
  orderAddresses,
  orders,
  productCategories,
  productImages,
  products,
  productTranslations,
  productVariants,
  reviews,
  shipments,
  siteSettings,
  users,
} from "@/database/schema/index";

export async function adminUpdateOrderStatusAction(formData: FormData) {
  const admin = await requirePermission("orders:write");
  const orderId = String(formData.get("orderId") ?? "");
  const nextStatus = String(formData.get("status") ?? "");
  if (!orderId || !nextStatus) return;

  await updateOrderStatusAdmin({
    orderId,
    nextStatus,
    actorUserId: admin.id,
    note: "Updated from Admin Dashboard",
  });
  revalidatePath("/admin");
}

export async function adminDispatchSteadfastAction(formData: FormData) {
  const admin = await requirePermission("orders:write");
  const orderId = String(formData.get("orderId") ?? "");
  if (!orderId) return;

  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
  });
  const addr = await db.query.orderAddresses.findFirst({
    where: eq(orderAddresses.orderId, orderId),
  });
  if (!order || !addr) return;

  const result = await createSteadfastConsignment({
    invoice: order.orderNumber,
    recipientName: addr.recipientName,
    recipientPhone: addr.phone,
    recipientAddress: `${addr.addressLine}, ${addr.upazila}, ${addr.district}`,
    codAmountBdt: Math.round(order.totalMinor / 100),
  });

  await db.insert(shipments).values({
    id: `shp_${crypto.randomUUID()}`,
    orderId: order.id,
    courierId: "courier_steadfast",
    consignmentId: result.consignmentId,
    trackingCode: result.trackingCode,
    status: result.status,
    codAmountMinor: order.totalMinor,
  });

  await updateOrderStatusAdmin({
    orderId: order.id,
    nextStatus: "SHIPPED",
    actorUserId: admin.id,
    note: `Steadfast Consignment: ${result.trackingCode}`,
  });
  revalidatePath("/admin");
}

export async function adminCreateProductAction(formData: FormData) {
  const admin = await requirePermission("products:write");
  const nameBn = String(formData.get("nameBn") ?? "").trim();
  const nameEn = String(formData.get("nameEn") ?? "").trim();
  const sku = String(formData.get("sku") ?? "").trim().toUpperCase();
  const categoryId = String(formData.get("categoryId") ?? "cat_islamic_caps");
  const imageUrl =
    String(formData.get("imageUrl") ?? "").trim() ||
    "/images/products/cap-01.webp";
  const priceBdt = Number(formData.get("priceBdt") ?? 200);
  const stockQty = Number(formData.get("stockQty") ?? 20);

  if (!nameBn || !sku || Number.isNaN(priceBdt)) return;

  const productId = `prod_${crypto.randomUUID().slice(0, 8)}`;
  const slug = `${sku.toLowerCase()}-${productId.slice(-4)}`;
  const priceMinor = Math.max(0, Math.round(priceBdt * 100));

  await db.transaction(async (tx) => {
    await tx.insert(products).values({
      id: productId,
      slug,
      sku,
      priceMinor,
      isFeatured: false,
      isBestSeller: false,
      isActive: true,
    });
    await tx.insert(productTranslations).values([
      { productId, locale: "bn", name: nameBn },
      { productId, locale: "en", name: nameEn || nameBn },
    ]);
    await tx.insert(productCategories).values({ productId, categoryId });

    const variantId = `var_${productId}`;
    await tx.insert(productVariants).values({
      id: variantId,
      productId,
      sku: `${sku}-STD`,
      title: "Free Size",
      priceMinor,
      isActive: true,
    });
    await tx.insert(productImages).values({
      id: `img_${productId}`,
      productId,
      url: imageUrl,
      altText: nameEn || nameBn,
      isPrimary: true,
    });
    await tx.insert(inventory).values({
      id: `inv_${productId}`,
      warehouseId: "wh_main",
      variantId,
      quantityOnHand: Math.max(0, Math.floor(stockQty)),
      quantityReserved: 0,
      lowStockThreshold: 5,
    });
    await tx.insert(auditLogs).values({
      id: `aud_${crypto.randomUUID()}`,
      actorUserId: admin.id,
      action: "PRODUCT_CREATE",
      entityType: "product",
      entityId: productId,
      metadataJson: JSON.stringify({ sku, priceBdt }),
    });
  });

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
}

export async function adminUpdateProductAction(formData: FormData) {
  const admin = await requirePermission("products:write");
  const productId = String(formData.get("productId") ?? "");
  const priceBdt = Number(formData.get("priceBdt") ?? 200);
  const stockQty = Number(formData.get("stockQty") ?? 0);

  if (!productId || Number.isNaN(priceBdt) || priceBdt < 0) return;

  const priceMinor = Math.round(priceBdt * 100);
  await db
    .update(products)
    .set({ priceMinor, updatedAt: new Date() })
    .where(eq(products.id, productId));

  const variant = await db.query.productVariants.findFirst({
    where: eq(productVariants.productId, productId),
  });
  if (variant && !Number.isNaN(stockQty) && stockQty >= 0) {
    await db
      .update(inventory)
      .set({ quantityOnHand: Math.floor(stockQty), updatedAt: new Date() })
      .where(eq(inventory.variantId, variant.id));
  }

  await db.insert(auditLogs).values({
    id: `aud_${crypto.randomUUID()}`,
    actorUserId: admin.id,
    action: "PRODUCT_UPDATE",
    entityType: "product",
    entityId: productId,
    metadataJson: JSON.stringify({ priceBdt, stockQty }),
  });

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
}

export async function adminDeleteProductAction(formData: FormData) {
  const admin = await requirePermission("products:write");
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;

  await db
    .update(products)
    .set({ deletedAt: new Date(), isActive: false })
    .where(eq(products.id, productId));

  await db.insert(auditLogs).values({
    id: `aud_${crypto.randomUUID()}`,
    actorUserId: admin.id,
    action: "PRODUCT_SOFT_DELETE",
    entityType: "product",
    entityId: productId,
  });

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
}

export async function adminCreateCategoryAction(formData: FormData) {
  const admin = await requirePermission("products:write");
  const nameBn = String(formData.get("nameBn") ?? "").trim();
  const nameEn = String(formData.get("nameEn") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
  if (!nameBn || !slug) return;

  const id = `cat_${crypto.randomUUID().slice(0, 8)}`;
  await db.insert(categories).values({ id, slug, sortOrder: 10, isActive: true });
  await db.insert(categoryTranslations).values([
    { categoryId: id, locale: "bn", name: nameBn },
    { categoryId: id, locale: "en", name: nameEn || nameBn },
  ]);
  await db.insert(auditLogs).values({
    id: `aud_${crypto.randomUUID()}`,
    actorUserId: admin.id,
    action: "CATEGORY_CREATE",
    entityType: "category",
    entityId: id,
  });
  revalidatePath("/admin");
}

export async function adminCreateCouponAction(formData: FormData) {
  const admin = await requirePermission("*");
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const discountType = String(formData.get("discountType") ?? "PERCENT");
  const discountVal = Number(formData.get("discountValue") ?? 10);
  const minOrderBdt = Number(formData.get("minOrderBdt") ?? 0);

  if (!code || Number.isNaN(discountVal) || discountVal <= 0) return;

  const valueStored =
    discountType === "PERCENT"
      ? Math.min(100, Math.round(discountVal))
      : Math.round(discountVal * 100);

  await db.insert(coupons).values({
    id: `cpn_${crypto.randomUUID().slice(0, 8)}`,
    code,
    discountType,
    discountValue: valueStored,
    minOrderMinor: Math.max(0, Math.round(minOrderBdt * 100)),
    isActive: true,
  });

  await db.insert(auditLogs).values({
    id: `aud_${crypto.randomUUID()}`,
    actorUserId: admin.id,
    action: "COUPON_CREATE",
    entityType: "coupon",
    entityId: code,
  });
  revalidatePath("/admin");
}

export async function adminToggleCouponAction(formData: FormData) {
  await requirePermission("*");
  const couponId = String(formData.get("couponId") ?? "");
  const isActive = formData.get("isActive") === "true";
  if (!couponId) return;

  await db
    .update(coupons)
    .set({ isActive: !isActive })
    .where(eq(coupons.id, couponId));
  revalidatePath("/admin");
}

export async function adminApproveReviewAction(formData: FormData) {
  const admin = await requirePermission("*");
  const reviewId = String(formData.get("reviewId") ?? "");
  if (!reviewId) return;

  await db
    .update(reviews)
    .set({ isApproved: true })
    .where(eq(reviews.id, reviewId));

  await db.insert(auditLogs).values({
    id: `aud_${crypto.randomUUID()}`,
    actorUserId: admin.id,
    action: "REVIEW_APPROVE",
    entityType: "review",
    entityId: reviewId,
  });
  revalidatePath("/admin");
}

export async function adminUpdateShippingRatesAction(formData: FormData) {
  const admin = await requirePermission("*");
  const insideDhakaBdt = Number(formData.get("insideDhakaBdt") ?? 70);
  const outsideDhakaBdt = Number(formData.get("outsideDhakaBdt") ?? 130);
  const freeRaw = String(formData.get("freeDeliveryBdt") ?? "").trim();

  const payload = {
    insideDhakaMinor: Math.max(0, Math.round(insideDhakaBdt * 100)),
    outsideDhakaMinor: Math.max(0, Math.round(outsideDhakaBdt * 100)),
    freeDeliveryThresholdMinor: freeRaw
      ? Math.max(0, Math.round(Number(freeRaw) * 100))
      : null,
  };

  await db
    .insert(siteSettings)
    .values({
      key: "shipping_rates",
      valueJson: JSON.stringify(payload),
    })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { valueJson: JSON.stringify(payload), updatedAt: new Date() },
    });

  await db.insert(auditLogs).values({
    id: `aud_${crypto.randomUUID()}`,
    actorUserId: admin.id,
    action: "SHIPPING_RATES_UPDATE",
    entityType: "site_settings",
    entityId: "shipping_rates",
    metadataJson: JSON.stringify(payload),
  });
  revalidatePath("/admin");
}

export async function adminUpdateAnnouncementAction(formData: FormData) {
  const admin = await requirePermission("*");
  const bn = String(formData.get("announcementBn") ?? "").trim();
  const en = String(formData.get("announcementEn") ?? "").trim();
  if (!bn) return;

  const payload = { bn, en: en || bn };
  await db
    .insert(siteSettings)
    .values({
      key: "announcement_bar",
      valueJson: JSON.stringify(payload),
    })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { valueJson: JSON.stringify(payload), updatedAt: new Date() },
    });

  await db.insert(auditLogs).values({
    id: `aud_${crypto.randomUUID()}`,
    actorUserId: admin.id,
    action: "ANNOUNCEMENT_UPDATE",
    entityType: "site_settings",
    entityId: "announcement_bar",
  });
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function adminCreateFaqAction(formData: FormData) {
  const admin = await requirePermission("*");
  const questionBn = String(formData.get("questionBn") ?? "").trim();
  const questionEn = String(formData.get("questionEn") ?? "").trim();
  const answerBn = String(formData.get("answerBn") ?? "").trim();
  const answerEn = String(formData.get("answerEn") ?? "").trim();

  if (!questionBn || !answerBn) return;

  const id = `faq_${crypto.randomUUID().slice(0, 8)}`;
  await db.insert(faqs).values({
    id,
    questionBn,
    questionEn: questionEn || questionBn,
    answerBn,
    answerEn: answerEn || answerBn,
    sortOrder: 10,
    isActive: true,
  });

  await db.insert(auditLogs).values({
    id: `aud_${crypto.randomUUID()}`,
    actorUserId: admin.id,
    action: "FAQ_CREATE",
    entityType: "faq",
    entityId: id,
  });

  revalidatePath("/admin");
  revalidatePath("/faq");
}

export async function adminEnableTotpAction() {
  const admin = await requirePermission("*");
  const secret = generateSecret();

  await db
    .update(users)
    .set({ totpSecret: secret, totpEnabled: true })
    .where(eq(users.id, admin.id));

  await db.insert(auditLogs).values({
    id: `aud_${crypto.randomUUID()}`,
    actorUserId: admin.id,
    action: "ADMIN_TOTP_GENERATED",
    entityType: "user",
    entityId: admin.id,
  });
  revalidatePath("/admin");
}
