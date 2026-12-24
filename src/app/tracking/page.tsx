"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const WHATSAPP = "https://wa.me/60103581396";

function TrackingForm() {
  const [number, setNumber] = useState(useSearchParams().get("id")?.toUpperCase() ?? "");
  // Our own order numbers mean nothing to a courier
  const isOrder = /^V6-/i.test(number.trim());
  const ask = `${WHATSAPP}?text=${encodeURIComponent(`Hi Vault 6, where is my order ${number.trim()}?`)}`;

  const track = (e: React.FormEvent) => {
    e.preventDefault();
    const url = isOrder ? ask : `https://www.17track.net/en/track?nums=${encodeURIComponent(number.trim())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <form onSubmit={track} style={{ maxWidth: 560, display: "grid", gap: 18 }}>
      <label className="field">
        <span>Tracking number or order number</span>
        <input required value={number} onChange={(e) => setNumber(e.target.value.toUpperCase())} autoComplete="off" />
      </label>
      <p role="status">
        {isOrder
          ? "That’s one of our order numbers. Ask us about it on WhatsApp and we’ll tell you where she is."
          : "Use the number we sent you when your order left. It opens on 17TRACK, which follows most couriers."}
      </p>
      <div><button type="submit" className="btn btn-big">{isOrder ? "Ask on WhatsApp" : "Track my parcel"}</button></div>
    </form>
  );
}

export default function TrackingPage() {
  return (
    <main className="shop">
      <Header />
      <div className="gutter fill" style={{ paddingTop: 30, paddingBottom: 70 }}>
        <h1 className="display big-title" style={{ marginBottom: 34 }}>Where is she now?</h1>
        <Suspense><TrackingForm /></Suspense>
      </div>
      <Footer />
    </main>
  );
}
