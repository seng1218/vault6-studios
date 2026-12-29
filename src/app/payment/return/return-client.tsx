"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, Suspense, useSyncExternalStore } from "react";
import { useCart } from "@/components/cart-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import Link from "next/link";
import { ADDRESS_LINE, KEEP_DAYS } from "@/lib/store";

/** The order the cart said would be collected from the shop */
function collected() {
  try {
    return localStorage.getItem("v6_collect");
  } catch {
    return null;
  }
}
const never = () => () => {};

function ReturnContent({ hello }: { hello?: string }) {
  const searchParams = useSearchParams();
  const { clearCart } = useCart();

  // Razorpay payment-link redirect params; other gateways use status/orderid/tranID
  const rzpStatus = searchParams.get("razorpay_payment_link_status");
  const rzpOrderId = searchParams.get("razorpay_payment_link_reference_id");
  const rzpPaymentId = searchParams.get("razorpay_payment_id");

  const status = rzpStatus ? (rzpStatus === "paid" ? "00" : "failed") : searchParams.get("status");
  const orderId = rzpOrderId ?? searchParams.get("orderid");
  const tranID = rzpPaymentId ?? searchParams.get("tranID");

  const saved = useSyncExternalStore(never, collected, () => null), pickup = Boolean(orderId) && saved === orderId;
  const isSuccess = status === "00";
  const isPending = status === "22";

  useEffect(() => {
    if (isSuccess) clearCart();
  }, [isSuccess, clearCart]);

  const [title, message] = isSuccess && pickup
    ? ["See you soon", `Thank you. Your payment went through. We’ll message you when your order is ready to collect. Please wait for that before you come, and bring your order number. We’ll keep your order for ${KEEP_DAYS} days.`]
    : isSuccess
    ? ["Coming home soon", "Thank you. Your payment went through. We’ll pack your order and send you the courier’s tracking number."]
    : isPending
      ? ["Nearly there", "Your bank is still working on the payment. Please don’t pay again. We’ll confirm your order once it clears."]
      : ["That didn’t go through", "The payment wasn’t completed. Everyone is still in your cart if you’d like to try again."];

  return (
    <main className="shop">
      <Header />
      <div className="gutter fill" style={{ paddingTop: 30, paddingBottom: 70 }}>
        <h1 className="display big-title">{title}</h1>
        <p role="status" style={{ margin: "20px 0", maxWidth: "34em", fontSize: 19 }}>{message}</p>
        {isSuccess && pickup && <p style={{ marginBottom: 20 }}>{ADDRESS_LINE}. <Link href="/visit" className="text-link">Opening hours and map</Link></p>}
        {isSuccess && hello && <p className="note" style={{ fontSize: 21 }}>{hello} We’ll pack your order by hand.</p>}
        {orderId && (
          <dl className="facts" style={{ maxWidth: 640, margin: "34px 0" }}>
            <div><dt>Order number</dt><dd className="display">{orderId}</dd></div>
            {tranID && <div><dt>Payment reference</dt><dd className="display">{tranID}</dd></div>}
          </dl>
        )}
        <Link href={!isSuccess && !isPending ? "/checkout" : "/collection"} className="btn">{!isSuccess && !isPending ? "Try again" : "Back to the cabinet"}</Link>
      </div>
      <Footer />
    </main>
  );
}

/** hello: the festival's greeting, if there is one */
export function PaymentReturn({ hello }: { hello?: string }) {
  return (
    <Suspense>
      <ReturnContent hello={hello} />
    </Suspense>
  );
}
