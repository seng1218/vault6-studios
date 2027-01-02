import { NextRequest, NextResponse } from "next/server";
import { makeLink } from "@/lib/curlec";
import { CheckoutError, createPendingOrder, failOrder, PAYMENT_WINDOW_MINUTES, siteOrigin } from "@/lib/orders";
import { TOO_MANY_TRIES, tooManyTries } from "@/lib/try-limit";
import { keepLink } from "@/lib/voucher-records";

// Malaysian orders: Razorpay Curlec payment link, charged in MYR
export async function POST(req: NextRequest) {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return NextResponse.json({ error: "Payment gateway not configured." }, { status: 503 });
  }

  let orderNumber: string | null = null;
  try {
    if (await tooManyTries("checkout")) throw new CheckoutError(TOO_MANY_TRIES, 429);
    const order = await createPendingOrder(await req.json(), (r) => r.country === "MALAYSIA");
    orderNumber = order.orderNumber;

    const link = await makeLink({
      amount: Math.round(order.total * 100),
      currency: "MYR",
      description: `Vault 6 Studios Order ${orderNumber}`,
      reference_id: orderNumber,
      expire_by: Math.floor(Date.now() / 1000) + PAYMENT_WINDOW_MINUTES * 60,
      customer: {
        name: order.customerName,
        email: order.customerEmail,
        contact: order.phone.replace(/[^\d+]/g, ""),
      },
      callback_url: `${siteOrigin(req)}/payment/return`,
      callback_method: "get",
      notify: { sms: false, email: false },
      reminder_enable: false,
      options: { checkout: { method: { card: 1, fpx: 1, wallet: 1 } } },
    });
    if (order.withVoucher) await keepLink(orderNumber, link.id);

    return NextResponse.json({ paymentUrl: link.short_url, orderNumber });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[checkout/my]", error);
    if (orderNumber) await failOrder(orderNumber).catch((e) => console.error("[checkout/my] failOrder", e));
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 500 });
  }
}
