import { NextResponse } from "next/server";

// NOT RECOVERED. The live site has a Razorpay Curlec integration here, but server code cannot be
// read from the public site. This fails closed until the original is restored.
// Contract used by the checkout page: POST order JSON -> { paymentUrl: string }
export async function POST() {
  return NextResponse.json(
    { error: "Online payment is temporarily unavailable. Please contact us to complete your order." },
    { status: 503 }
  );
}
