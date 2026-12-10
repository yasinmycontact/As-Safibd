import crypto from "crypto";

const STEADFAST_BASE_URL = "https://portal.packzy.com/api/v1";

export interface SteadfastConsignmentInput {
  invoice: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  codAmountBdt: number;
  note?: string;
}

export interface SteadfastCreateResult {
  consignmentId: string;
  trackingCode: string;
  status: string;
}

export async function createSteadfastConsignment(
  input: SteadfastConsignmentInput
): Promise<SteadfastCreateResult> {
  const apiKey = process.env.STEADFAST_API_KEY;
  const secretKey = process.env.STEADFAST_SECRET_KEY;

  if (!apiKey || !secretKey) {
    throw new Error(
      "STEADFAST_API_KEY and STEADFAST_SECRET_KEY must be configured"
    );
  }

  const res = await fetch(`${STEADFAST_BASE_URL}/create_order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Api-Key": apiKey,
      "Secret-Key": secretKey,
    },
    body: JSON.stringify({
      invoice: input.invoice,
      recipient_name: input.recipientName,
      recipient_phone: input.recipientPhone,
      recipient_address: input.recipientAddress,
      cod_amount: input.codAmountBdt,
      note: input.note ?? "",
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Steadfast API error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    status?: number;
    consignment?: {
      consignment_id?: number | string;
      tracking_code?: string;
      status?: string;
    };
  };

  if (!data.consignment?.consignment_id || !data.consignment?.tracking_code) {
    throw new Error("Unexpected Steadfast response payload");
  }

  return {
    consignmentId: String(data.consignment.consignment_id),
    trackingCode: data.consignment.tracking_code,
    status: data.consignment.status ?? "in_review",
  };
}

export function verifySteadfastBearerToken(authHeader: string | null): boolean {
  const expected = process.env.STEADFAST_WEBHOOK_SECRET;
  if (!expected || !authHeader?.startsWith("Bearer ")) return false;

  const provided = authHeader.slice(7).trim();
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function mapSteadfastToOrderStatus(steadfastStatus: string): string {
  const s = steadfastStatus.toLowerCase();
  if (s === "delivered" || s === "delivered_approval_pending") {
    return "DELIVERED";
  }
  if (s === "cancelled" || s === "cancelled_approval_pending") {
    return "FAILED_DELIVERY";
  }
  if (s === "partial_delivered" || s === "hold" || s === "in_review") {
    return "SHIPPED";
  }
  return "SHIPPED";
}
