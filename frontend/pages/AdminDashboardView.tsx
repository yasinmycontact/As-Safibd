import {
  adminApproveReviewAction,
  adminCreateCategoryAction,
  adminCreateCouponAction,
  adminCreateFaqAction,
  adminCreateProductAction,
  adminDeleteProductAction,
  adminDispatchSteadfastAction,
  adminEnableTotpAction,
  adminToggleCouponAction,
  adminUpdateAnnouncementAction,
  adminUpdateOrderStatusAction,
  adminUpdateProductAction,
  adminUpdateShippingRatesAction,
} from "@/backend/actions/admin";

export interface AdminDashboardProps {
  stats: {
    totalOrders: number;
    pendingOrders: number;
    revenueBdt: number;
    totalProducts: number;
    subscribersCount: number;
    lowStockCount: number;
  };
  ordersList: {
    id: string;
    orderNumber: string;
    guestPhone: string;
    status: string;
    totalMinor: number;
  }[];
  productsList: {
    id: string;
    sku: string;
    nameBn: string;
    priceMinor: number;
    quantityOnHand: number;
    lowStockThreshold: number;
  }[];
  categoriesList: { id: string; slug: string; nameBn: string }[];
  couponsList: {
    id: string;
    code: string;
    discountType: string;
    discountValue: number;
    usedCount: number;
    isActive: boolean;
  }[];
  pendingReviews: {
    id: string;
    reviewerName: string;
    rating: number;
    comment: string;
  }[];
  customersList: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  }[];
  shippingRates: {
    insideDhakaMinor: number;
    outsideDhakaMinor: number;
    freeDeliveryThresholdMinor: number | null;
  };
  announcement: { bn: string; en: string } | null;
  adminTotp: { enabled: boolean; secret: string | null };
  auditLogsList: {
    id: string;
    action: string;
    entityType: string;
    entityId: string;
    createdAt: Date;
  }[];
}

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "FAILED_DELIVERY",
  "RETURNED",
];

export default function AdminDashboardView({
  stats,
  ordersList,
  productsList,
  categoriesList,
  couponsList,
  pendingReviews,
  customersList,
  shippingRates,
  announcement,
  adminTotp,
  auditLogsList,
}: AdminDashboardProps) {
  return (
    <div className="space-y-8">
      {/* 1. Analytics Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <div className="rounded-2xl border border-border bg-background p-4">
          <p className="text-xs text-muted">Total Orders</p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {stats.totalOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-background p-4">
          <p className="text-xs text-muted">Pending</p>
          <p className="mt-1 text-2xl font-bold text-accent">
            {stats.pendingOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-background p-4">
          <p className="text-xs text-muted">Revenue</p>
          <p className="mt-1 text-2xl font-bold">৳{stats.revenueBdt}</p>
        </div>
        <div className="rounded-2xl border border-border bg-background p-4">
          <p className="text-xs text-muted">Products</p>
          <p className="mt-1 text-2xl font-bold">{stats.totalProducts}</p>
        </div>
        <div className="rounded-2xl border border-border bg-background p-4">
          <p className="text-xs text-muted">Low Stock</p>
          <p className="mt-1 text-2xl font-bold text-red-600">
            {stats.lowStockCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-background p-4">
          <p className="text-xs text-muted">Newsletter</p>
          <p className="mt-1 text-2xl font-bold">{stats.subscribersCount}</p>
        </div>
      </section>

      {/* 2. Orders & Steadfast Dispatch */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="text-lg font-bold">
          Order Management &amp; Steadfast Dispatch
        </h2>
        {ordersList.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No orders placed yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs text-muted">
                <tr>
                  <th className="py-2 pr-4">Order #</th>
                  <th className="py-2 pr-4">Phone</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Steadfast</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ordersList.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-semibold text-primary">
                      {o.orderNumber}
                    </td>
                    <td className="py-3 pr-4">{o.guestPhone}</td>
                    <td className="py-3 pr-4">
                      ৳{Math.round(o.totalMinor / 100)}
                    </td>
                    <td className="py-3 pr-4">
                      <form
                        action={adminUpdateOrderStatusAction}
                        className="flex items-center gap-2"
                      >
                        <input type="hidden" name="orderId" value={o.id} />
                        <select
                          name="status"
                          defaultValue={o.status}
                          className="rounded-lg border border-border bg-surface px-2 py-1 text-xs"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          Save
                        </button>
                      </form>
                    </td>
                    <td className="py-3">
                      <form action={adminDispatchSteadfastAction}>
                        <input type="hidden" name="orderId" value={o.id} />
                        <button
                          type="submit"
                          className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-semibold hover:border-primary"
                        >
                          Send to Steadfast
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 3. Add Product + Category Manager */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-border bg-background p-4 sm:p-6">
          <h2 className="text-lg font-bold">Add New Product</h2>
          <form action={adminCreateProductAction} className="mt-4 space-y-3">
            <input
              required
              name="nameBn"
              placeholder="পণ্যের নাম (বাংলা) *"
              className="w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2 text-sm"
            />
            <input
              name="nameEn"
              placeholder="Product Name (English)"
              className="w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                required
                name="sku"
                placeholder="SKU (AS-CAP-21)"
                className="w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              />
              <input
                required
                type="number"
                name="priceBdt"
                defaultValue={200}
                placeholder="Price ৳"
                className="w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              />
              <input
                required
                type="number"
                name="stockQty"
                defaultValue={25}
                placeholder="Stock"
                className="w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select
                name="categoryId"
                className="w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              >
                {categoriesList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameBn}
                  </option>
                ))}
              </select>
              <input
                name="imageUrl"
                placeholder="/images/products/cap-01.webp"
                className="w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white"
            >
              Add Product
            </button>
          </form>
        </section>

        <section className="min-w-0 rounded-2xl border border-border bg-background p-4 sm:p-6">
          <h2 className="text-lg font-bold">Categories &amp; Coupons</h2>
          <form
            action={adminCreateCategoryAction}
            className="mt-4 flex flex-wrap gap-2 sm:flex-nowrap"
          >
            <input
              required
              name="nameBn"
              placeholder="ক্যাটাগরি (বাংলা)"
              className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 py-2 text-xs"
            />
            <input
              required
              name="slug"
              placeholder="slug"
              className="w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2 text-xs sm:w-28"
            />
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-white"
            >
              Add
            </button>
          </form>

          <form
            action={adminCreateCouponAction}
            className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4 sm:grid-cols-4"
          >
            <input
              required
              name="code"
              placeholder="CODE (SAFI10)"
              className="w-full min-w-0 rounded-xl border border-border bg-surface px-2.5 py-2 text-xs uppercase"
            />
            <select
              name="discountType"
              className="w-full min-w-0 rounded-xl border border-border bg-surface px-2 py-2 text-xs"
            >
              <option value="PERCENT">%</option>
              <option value="FIXED">৳</option>
            </select>
            <input
              required
              type="number"
              name="discountValue"
              defaultValue={10}
              className="w-full min-w-0 rounded-xl border border-border bg-surface px-2.5 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-primary px-3 py-2 text-xs font-bold text-white"
            >
              Create
            </button>
          </form>

          {couponsList.length > 0 && (
            <div className="mt-3 space-y-1.5 text-xs">
              {couponsList.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-lg bg-surface px-3 py-1.5"
                >
                  <span>
                    <strong>{c.code}</strong> (
                    {c.discountType === "PERCENT"
                      ? `${c.discountValue}%`
                      : `৳${Math.round(c.discountValue / 100)}`}
                    ) &middot; Used: {c.usedCount}
                  </span>
                  <form action={adminToggleCouponAction}>
                    <input type="hidden" name="couponId" value={c.id} />
                    <input
                      type="hidden"
                      name="isActive"
                      value={String(c.isActive)}
                    />
                    <button
                      type="submit"
                      className="font-semibold text-primary underline"
                    >
                      {c.isActive ? "Active" : "Paused"}
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 4. Products & Inventory Editor */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="text-lg font-bold">Products &amp; Inventory Editor</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs text-muted">
              <tr>
                <th className="py-2 pr-4">SKU</th>
                <th className="py-2 pr-4">Product Name</th>
                <th className="py-2">Price (৳), Stock &amp; Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {productsList.map((p) => {
                const isLow = p.quantityOnHand <= p.lowStockThreshold;
                return (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs text-muted">
                      {p.sku}
                    </td>
                    <td className="py-2.5 pr-4 font-medium">
                      {p.nameBn}
                      {isLow && (
                        <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                          Low Stock
                        </span>
                      )}
                    </td>
                    <td className="py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <form
                          action={adminUpdateProductAction}
                          className="flex flex-wrap items-center gap-2"
                        >
                          <input type="hidden" name="productId" value={p.id} />
                          <input
                            type="number"
                            name="priceBdt"
                            defaultValue={Math.round(p.priceMinor / 100)}
                            min={0}
                            className="w-20 rounded-lg border border-border bg-surface px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            name="stockQty"
                            defaultValue={p.quantityOnHand}
                            min={0}
                            className="w-16 rounded-lg border border-border bg-surface px-2 py-1 text-xs"
                          />
                          <button
                            type="submit"
                            className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-white"
                          >
                            Update
                          </button>
                        </form>
                        <form action={adminDeleteProductAction}>
                          <input type="hidden" name="productId" value={p.id} />
                          <button
                            type="submit"
                            className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Archive
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Delivery Rates, Announcement Bar, Review Moderation, TOTP 2FA */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-background p-6">
          <h2 className="text-lg font-bold">Delivery Charge Settings</h2>
          <form
            action={adminUpdateShippingRatesAction}
            className="mt-4 space-y-3"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Inside Dhaka (BDT)
              </label>
              <input
                type="number"
                name="insideDhakaBdt"
                defaultValue={Math.round(
                  shippingRates.insideDhakaMinor / 100
                )}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Outside Dhaka (BDT)
              </label>
              <input
                type="number"
                name="outsideDhakaBdt"
                defaultValue={Math.round(
                  shippingRates.outsideDhakaMinor / 100
                )}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Free Delivery Above (BDT, optional)
              </label>
              <input
                type="number"
                name="freeDeliveryBdt"
                defaultValue={
                  shippingRates.freeDeliveryThresholdMinor
                    ? Math.round(
                        shippingRates.freeDeliveryThresholdMinor / 100
                      )
                    : ""
                }
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white"
            >
              Save Shipping Settings
            </button>
          </form>
        </section>

        <section className="space-y-6 rounded-2xl border border-border bg-background p-6">
          <div>
            <h2 className="text-lg font-bold">Announcement Bar Editor</h2>
            <form
              action={adminUpdateAnnouncementAction}
              className="mt-3 space-y-2"
            >
              <input
                required
                name="announcementBn"
                defaultValue={announcement?.bn ?? ""}
                placeholder="বাংলা অ্যানাউন্সমেন্ট..."
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs"
              />
              <input
                name="announcementEn"
                defaultValue={announcement?.en ?? ""}
                placeholder="English announcement..."
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white"
              >
                Update Announcement
              </button>
            </form>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="text-sm font-bold">Admin Security (TOTP 2FA)</h3>
            {adminTotp.enabled && adminTotp.secret ? (
              <p className="mt-1 text-xs text-primary">
                2FA Secret Active: <code>{adminTotp.secret}</code>
              </p>
            ) : (
              <form action={adminEnableTotpAction} className="mt-2">
                <button
                  type="submit"
                  className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold hover:border-primary"
                >
                  Generate Optional TOTP 2FA Secret
                </button>
              </form>
            )}
          </div>
        </section>
      </div>

      {/* 6. FAQ Publisher, Review Moderation, Customers */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-background p-6">
          <h2 className="text-lg font-bold">Add New FAQ</h2>
          <form action={adminCreateFaqAction} className="mt-4 space-y-3">
            <input
              required
              name="questionBn"
              placeholder="প্রশ্ন (বাংলা) *"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
            />
            <input
              name="questionEn"
              placeholder="Question (English)"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={2}
              name="answerBn"
              placeholder="উত্তর (বাংলা) *"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white"
            >
              Publish FAQ
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-border bg-background p-6">
          <h2 className="text-lg font-bold">Pending Reviews</h2>
          {pendingReviews.length === 0 ? (
            <p className="mt-3 text-xs text-muted">No pending reviews.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {pendingReviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-border bg-surface p-3 text-xs"
                >
                  <p className="font-bold">
                    {r.reviewerName} ({r.rating}★)
                  </p>
                  <p className="mt-1 text-muted">{r.comment}</p>
                  <form action={adminApproveReviewAction} className="mt-2">
                    <input type="hidden" name="reviewId" value={r.id} />
                    <button
                      type="submit"
                      className="rounded-lg bg-primary px-2.5 py-1 font-semibold text-white"
                    >
                      Approve
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-background p-6">
          <h2 className="text-lg font-bold">Registered Customers</h2>
          <div className="mt-3 space-y-2 text-xs">
            {customersList.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-border bg-surface p-2.5"
              >
                <p className="font-bold">{c.name}</p>
                <p className="text-muted">
                  {c.email} &middot; {c.phone ?? "No phone"}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 7. Immutable Audit Logs */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="text-lg font-bold">Immutable Audit Logs</h2>
        {auditLogsList.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No admin actions logged yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-xs text-muted">
            {auditLogsList.map((log) => (
              <li
                key={log.id}
                className="flex justify-between border-b border-border pb-1.5"
              >
                <span>
                  <strong className="text-foreground">{log.action}</strong>{" "}
                  &middot; {log.entityType} ({log.entityId})
                </span>
                <span>{new Date(log.createdAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
