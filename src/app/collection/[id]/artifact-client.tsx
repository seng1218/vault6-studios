"use client";

/* eslint-disable @next/next/no-img-element */
import { useState, ViewTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { LIFT, calm, useCart } from "@/components/cart-provider";
import { useCurrency } from "@/components/currency-provider";
import { useWayBack } from "@/lib/cabinet-view";
import { toggleWishlist } from "@/app/actions/member-actions";
import { askLink, BOX_SIDES, conditionText, type Figure } from "@/lib/figures";
import { BoxStage, nameSize } from "./box-stage";

function stockText({ sold, preorder, stock }: Figure) {
  if (sold) return "She has already gone home with someone.";
  if (preorder) return "Pre-order. She comes to us from overseas first, so allow extra time.";
  return stock === 1 ? "The last one we have." : `${stock} in stock.`;
}

interface Props {
  figure: Figure;
  /** Null when nobody is signed in */
  watching: boolean | null;
}

export default function ArtifactClient({ figure: f, watching }: Props) {
  const router = useRouter();
  const { cart, takeHome } = useCart();
  const { formatPrice } = useCurrency();
  const inCart = cart.some((i) => i.id === f.id);
  const her = f.version === "set of two" ? "them" : "her";
  const sealed = f.condition === "MISB", opened = f.condition === "BIB";

  const cameFromCabinet = useWayBack();
  const [leaving, setLeaving] = useState(false);

  const take = () => {
    if (leaving) return;
    const lift = !inCart && !calm();
    takeHome({ id: f.id, deploymentId: f.code, name: f.name, price: f.price });
    if (!lift) return router.push("/checkout");
    // Her box leaves the light before the cart opens
    setLeaving(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => router.push("/checkout"), LIFT);
  };

  const facts = [
    ["Box", conditionText(f.condition)],
    ["Maker", f.maker],
    ["Material", f.material],
    ["Scale", f.scale],
    ["Figure line", f.line],
    ["Item number", f.code],
  ].filter(([, value]) => value);

  return (
    <main className="shop">
      <Header />
      {BOX_SIDES[f.code] && f.box ? <BoxStage figure={f} leaving={leaving} /> : <PhotoStage figure={f} leaving={leaving} />}

      <section className="gutter" style={{ background: "var(--v6-wine)", paddingTop: 34, paddingBottom: 42, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "24px 56px" }}>
        {f.note && <p className="note" style={{ fontSize: 25, lineHeight: 1.45, flex: "1.2 1 300px", maxWidth: "17em" }}>{f.note}</p>}
        <div style={{ flex: "1 1 230px" }}>
          <p style={{ fontWeight: 700, fontSize: 19 }}>{f.series}{f.version && `, ${f.version}`}</p>
          <p style={{ marginTop: 2 }}>By {f.maker}. {stockText(f)}</p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px 26px" }}>
          {f.sold ? (
            <>
              <p className="display" style={{ fontSize: 60, lineHeight: 1 }}>Sold</p>
              <a className="btn btn-big" href={askLink(f.name)} target="_blank" rel="noopener noreferrer">Ask us to find one</a>
            </>
          ) : (
            <>
              <p className="price" style={{ fontSize: 60, lineHeight: 1 }}>{formatPrice(f.price)}</p>
              <button type="button" className="btn btn-big" onClick={take}>{inCart && !leaving ? "Go to your cart" : `Take ${her} home`}</button>
              <WatchButton id={f.id} her={her} watching={watching} />
            </>
          )}
        </div>
      </section>

      <section className="gutter fill" style={{ background: "var(--v6-wine)", paddingBottom: 52 }}>
        <dl className="facts">
          {facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd className="display">{value}</dd></div>)}
        </dl>
        {f.highlights.length > 0 && (
          <ul style={{ marginTop: 28, maxWidth: "46em", listStyle: "disc", paddingLeft: "1.1em" }}>
            {f.highlights.map((h, i) => <li key={i} style={{ marginTop: 4 }}>{h}</li>)}
          </ul>
        )}
        <p style={{ marginTop: 26, maxWidth: "42em" }}>
          {sealed && "Factory sealed means the box has never been opened. Look it over to check the corners and edges before you buy. "}
          {opened && "The box has been opened and the figure put back inside. Look through the photos to check her before you buy. "}
          <Link prefetch={false} href="/collection" scroll={!cameFromCabinet} className="text-link">Back to the cabinet</Link>
        </p>
      </section>
      <Footer />
    </main>
  );
}

function WatchButton({ id, her, watching }: { id: string; her: string; watching: boolean | null }) {
  const router = useRouter();
  const [on, setOn] = useState(watching ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const toggle = async () => {
    const signIn = () => router.push(`/login?next=/collection/${id}`);
    if (watching === null) return signIn();
    setBusy(true);
    setError("");
    const res = await toggleWishlist(id).catch(() => null);
    setBusy(false);
    if (res?.success) return setOn(res.added ?? false);
    if (res?.error === "Not authenticated.") return signIn();
    setError("That didn’t save. Please try again.");
  };

  return (
    <div>
      <button type="button" className="btn-line" style={{ minHeight: 58 }} disabled={busy} onClick={toggle}>
        {on ? `Stop watching ${her}` : `Keep an eye on ${her}`}
      </button>
      <p role="status" style={{ fontSize: 16 }}>
        {error || (on && <>You’re watching {her}. <Link prefetch={false} href="/member?tab=watchlist" className="text-link">See everyone you’re watching</Link></>)}
      </p>
    </div>
  );
}

function PhotoStage({ figure: f, leaving }: { figure: Figure; leaving: boolean }) {
  const [shown, setShown] = useState(0);
  const photo = f.photos[shown];
  return (
    <>
      <section className="stage" data-leaving={leaving}>
        <h1 className="display" style={{ fontSize: nameSize(f.name, 215) }}>{f.name}</h1>
        <div className="stage-beam" />
        {photo && (
          <div className="stage-photo">
            <a href={photo} target="_blank" rel="noopener noreferrer" aria-label="Open this photo full size" style={{ height: "100%" }}>
              <ViewTransition name={`box-${f.id}`} share={f.box ? "box opening" : "box"} default="none">
                <img src={photo} alt={`${f.name}, photo ${shown + 1} of ${f.photos.length}`} />
              </ViewTransition>
            </a>
          </div>
        )}
      </section>
      <section className="gutter" style={{ paddingTop: 22, paddingBottom: 22, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "14px 32px" }}>
        <p style={{ flex: "1 1 280px" }}>{f.photos.length > 0 ? (f.sold || f.stock !== 1 || f.preorder ? "We took these photos ourselves." : "Our own photos of the one you’ll get.") : "Photos are on their way."}</p>
        {f.photos.length > 1 && (
          <div role="group" aria-label="Photos" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {f.photos.map((src, i) => (
              <button key={src} type="button" className="thumb" aria-pressed={i === shown} aria-label={`Photo ${i + 1}`} onClick={() => setShown(i)}><img src={src} alt="" /></button>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
