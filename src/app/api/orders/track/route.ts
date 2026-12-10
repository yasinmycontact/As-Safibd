import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/database/index";
import {
  orderItems,
  orders,
  orderStatusHistory,
  shipments,
} from "@/database/schema/index";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber")?.trim();
  const phone = searchParams.get("phone")?.trim();

  if (!orderNumber || !phone) {
    return NextResponse.json(
      { error: "Order Number and Phone are required" },
      { status: 400 }
    );
  }

  const order = await db.query.orders.findFirst({
    where: and(
      eq(orders.orderNumber, orderNumber),
      eq(orders.guestPhone, phone)
    ),
  });

  if (!order) {
    return NextResponse.json(
      { error: "Order not found. Check your Order ID and Phone number." },
      { status: 404 }
    );
  }

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  const history = await db
    .select()
    .from(orderStatusHistory)
    .where(eq(orderStatusHistory.orderId, order.id))
    .orderBy(desc(orderStatusHistory.createdAt));

  const shipment = await db.query.shipments.findFirst({
    where: eq(shipments.orderId, order.id),
  });

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      totalMinor: order.totalMinor,
      shippingMinor: order.shippingMinor,
      createdAt: order.createdAt,
    },
    items,
    history,
    shipment: shipment
      ? {
          consignmentId: shipment.consignmentId,
          trackingCode: shipment.trackingCode,
          status: shipment.status,
        }
      : null,
  });
}
