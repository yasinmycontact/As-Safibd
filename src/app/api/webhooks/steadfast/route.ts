import crypto from "crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import {
  mapSteadfastToOrderStatus,
  verifySteadfastBearerToken,
} from "@/backend/services/steadfast";
import { db } from "@/database/index";
import {
  orders,
  shipmentEvents,
  shipments,
  webhookEvents,
} from "@/database/schema/index";

export async function POST(request: Request) {
  if (!verifySteadfastBearerToken(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as {
    consignment_id?: string | number;
    status?: string;
    updated_at?: string;
    event_id?: string;
  };

  if (!payload.consignment_id || !payload.status) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const consignmentId = String(payload.consignment_id);
  const eventId =
    payload.event_id ??
    crypto
      .createHash("sha256")
      .update(
        `${consignmentId}:${payload.status}:${payload.updated_at ?? ""}`
      )
      .digest("hex");

  // Idempotency check
  const existingEvent = await db.query.webhookEvents.findFirst({
    where: eq(webhookEvents.eventId, eventId),
  });
  if (existingEvent) {
    return NextResponse.json({ ok: true, deduplicated: true });
  }

  await db.insert(webhookEvents).values({
    id: `wh_${crypto.randomUUID()}`,
    provider: "steadfast",
    eventId,
    payloadJson: JSON.stringify(payload),
  });

  const shipment = await db.query.shipments.findFirst({
    where: eq(shipments.consignmentId, consignmentId),
  });

  if (shipment) {
    await db
      .update(shipments)
      .set({ status: payload.status, updatedAt: new Date() })
      .where(eq(shipments.id, shipment.id));

    await db.insert(shipmentEvents).values({
      id: `se_${crypto.randomUUID()}`,
      shipmentId: shipment.id,
      status: payload.status,
      rawPayloadJson: JSON.stringify(payload),
    });

    const mappedOrderStatus = mapSteadfastToOrderStatus(payload.status);
    await db
      .update(orders)
      .set({ status: mappedOrderStatus, updatedAt: new Date() })
      .where(eq(orders.id, shipment.orderId));
  }

  return NextResponse.json({ ok: true });
}
