import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { CheckoutError, createPendingOrder, failOrder, PAYMENT_WINDOW_MINUTES, siteOrigin } from "@/lib/orders";
import { MYR_TO_SGD } from "@/lib/pricing";

// Orders outside Malaysia: Stripe Checkout, charged in SGD for Singapore and MYR elsewhere
export async function POST(req: NextRequest) {
  // Switched on in wrangler.jsonc. The webhook stays open for payments already made.
  if (process.env.STRIPE_PAUSED === "true") {
    return NextResponse.json(
      { error: "Orders outside Malaysia are paused for now. You have not been charged. Please check back soon." },
      { status: 503 }
    );
  }

  const secretKey = process.env.STRIPE_SECRET_KEY ?? "";
  if (!secretKey) {
    return NextResponse.json({ error: "Payment gateway not configured." }, { status: 503 });
  }

  let orderNumber: string | null = null;
  try {
    const order = await createPendingOrder(await req.json(), (r) => r.country !== "MALAYSIA");
    orderNumber = order.orderNumber;

    const singapore = order.region.country === "SINGAPORE";
    const line = (name: string, myr: number, quantity: number) => ({
      price_data: {
        currency: singapore ? "sgd" : "myr",
        product_data: { name },
        unit_amount: Math.round(myr * (singapore ? MYR_TO_SGD : 1) * 100),
      },
      quantity,
    });
    const lineItems = order.items.map((i) => line(i.artifactName, i.price, i.quantity));
    if (order.shipping > 0) lineItems.push(line("Logistics Protocol (Shipping Fee)", order.shipping, 1));

    const origin = siteOrigin(req);
    const stripe = new Stripe(secretKey, { httpClient: Stripe.createFetchHttpClient() });
    const session = await stripe.checkout.sessions.create({
      // No payment_method_types: Stripe offers what is switched on in its dashboard. Naming a
      // method the account cannot use (PayNow needs a Singapore business) fails the whole checkout.
      line_items: lineItems,
      mode: "payment",
      expires_at: Math.floor(Date.now() / 1000) + PAYMENT_WINDOW_MINUTES * 60,
      success_url: `${origin}/payment/return?status=00&orderid=${orderNumber}&tranID={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout`,
      customer_email: order.customerEmail,
      client_reference_id: orderNumber,
      metadata: { orderNumber },
    });
    if (!session.url) throw new Error("Stripe returned no checkout URL");

    return NextResponse.json({ paymentUrl: session.url });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[checkout/stripe]", error);
    if (orderNumber) await failOrder(orderNumber).catch((e) => console.error("[checkout/stripe] failOrder", e));
    // Code only: Stripe's full message can contain account details
    const reason = error instanceof Stripe.errors.StripeError ? [error.code ?? error.type, error.param].filter(Boolean).join(" ") : "";
    return NextResponse.json(
      { error: `Could not start the payment. Please try again.${reason ? ` (Stripe: ${reason})` : ""}` },
      { status: 500 }
    );
  }
}
