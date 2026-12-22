import { and, desc, eq, isNull } from "drizzle-orm";
import { isAdminGateUnlocked } from "@/backend/auth/adminGate";
import { requireAdminAccess } from "@/backend/auth/rbac";
import {
  getAnnouncementText,
  getLiveCategories,
} from "@/backend/services/catalog";
import { getShippingRates } from "@/backend/services/orders";
import { db } from "@/database/index";
import {
  auditLogs,
  coupons,
  inventory,
  newsletterSubscribers,
  orders,
  products,
  productTranslations,
  productVariants,
  reviews,
  users,
} from "@/database/schema/index";
import AdminDashboardView from "@/frontend/pages/AdminDashboardView";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (!(await isAdminGateUnlocked())) {
    return null;
  }

  const admin = await requireAdminAccess();

  const [
    ordersList,
    rawProducts,
    categoriesList,
    couponsList,
    pendingReviews,
    customersList,
    shippingRates,
    announcement,
    subscribers,
    auditLogsList,
    adminRecord,
  ] = await Promise.all([
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(50),
    db
      .select({
        id: products.id,
        sku: products.sku,
        priceMinor: products.priceMinor,
        nameBn: productTranslations.name,
        quantityOnHand: inventory.quantityOnHand,
        lowStockThreshold: inventory.lowStockThreshold,
      })
      .from(products)
      .leftJoin(
        productTranslations,
        and(
          eq(productTranslations.productId, products.id),
          eq(productTranslations.locale, "bn")
        )
      )
      .leftJoin(productVariants, eq(productVariants.productId, products.id))
      .leftJoin(inventory, eq(inventory.variantId, productVariants.id))
      .where(isNull(products.deletedAt)),
    getLiveCategories(),
    db.select().from(coupons),
    db.select().from(reviews).where(eq(reviews.isApproved, false)).limit(20),
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
      })
      .from(users)
      .where(isNull(users.deletedAt))
      .limit(25),
    getShippingRates(),
    getAnnouncementText(),
    db.select().from(newsletterSubscribers),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(15),
    db.query.users.findFirst({
      where: eq(users.id, admin.id),
      columns: { totpEnabled: true, totpSecret: true },
    }),
  ]);

  const revenueMinor = ordersList
    .filter((o) => o.status !== "CANCELLED" && o.status !== "RETURNED")
    .reduce((sum, o) => sum + o.totalMinor, 0);

  const mappedProducts = rawProducts.map((p) => ({
    id: p.id,
    sku: p.sku,
    nameBn: p.nameBn ?? p.sku,
    priceMinor: p.priceMinor,
    quantityOnHand: p.quantityOnHand ?? 0,
    lowStockThreshold: p.lowStockThreshold ?? 5,
  }));

  return (
    <AdminDashboardView
      stats={{
        totalOrders: ordersList.length,
        pendingOrders: ordersList.filter((o) => o.status === "PENDING").length,
        revenueBdt: Math.round(revenueMinor / 100),
        totalProducts: mappedProducts.length,
        subscribersCount: subscribers.length,
        lowStockCount: mappedProducts.filter(
          (p) => p.quantityOnHand <= p.lowStockThreshold
        ).length,
      }}
      ordersList={ordersList}
      productsList={mappedProducts}
      categoriesList={categoriesList}
      couponsList={couponsList}
      pendingReviews={pendingReviews}
      customersList={customersList}
      shippingRates={shippingRates}
      announcement={announcement}
      adminTotp={{
        enabled: Boolean(adminRecord?.totpEnabled),
        secret: adminRecord?.totpSecret ?? null,
      }}
      auditLogsList={auditLogsList}
    />
  );
}
