import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { markOrderPaid } from "@/lib/orders";

// The address registered in the Razorpay Curlec dashboard: do not move this route
export async function POST(req: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  if (!secret) {
    console.error("[curlec/webhook] RAZORPAY_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  const payload = await req.text();
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const received = Buffer.from(req.headers.get("x-razorpay-signature") ?? "");
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    console.error("[curlec/webhook] signature mismatch");
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  try {
    const event = JSON.parse(payload);
    if (event.event === "payment_link.paid") {
      const orderNumber = event.payload?.payment_link?.entity?.reference_id;
      const paymentId = event.payload?.payment?.entity?.id ?? null;
      if (orderNumber && !(await markOrderPaid(orderNumber, paymentId))) {
        console.error("[curlec/webhook] paid order not found:", orderNumber, paymentId);
      }
    }
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("[curlec/webhook]", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
