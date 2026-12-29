"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, ViewTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { LIFT, calm, useCart } from "@/components/cart-provider";
import { useCurrency } from "@/components/currency-provider";
import { toggleWishlist } from "@/app/actions/member-actions";
import { AskAbout } from "@/components/ask-about";
import { Cell } from "@/app/collection/collection-client";
import { useWayBack } from "@/lib/cabinet-view";
import { askLink, conditionText, pageOf, type Figure } from "@/lib/figures";

/** As large as the screen allows: long names shrink to stay on one line. */
const nameSize = (name: string, largest = 215) => `min(${largest}px, max(23vw, 130px), ${(215 / Math.max(name.length, 1)).toFixed(1)}vw)`;

function stockText({ sold, preorder, stock }: Figure) {
  if (sold) return "She has already gone home with someone.";
  if (preorder) return "Pre-order. She comes to us from overseas first, so allow extra time.";
  return stock === 1 ? "The last one we have." : `${stock} in stock.`;
}

interface Props {
  figure: Figure;
  /** Null when nobody is signed in */
  watching: boolean | null;
  /** Shown when she has sold */
  similar?: Figure[];
}

/** Puts a figure in the cart and opens it, after her box has left the light */
export function useTake(f: Figure) {
  const router = useRouter();
  const { cart, takeHome } = useCart();
  const inCart = cart.some((i) => i.id === f.id);
  const [leaving, setLeaving] = useState(false);

  const take = () => {
    if (leaving) return;
    const lift = !inCart && !calm();
    takeHome({ id: f.id, deploymentId: f.code, name: f.name, price: f.price });
    if (!lift) return router.push("/checkout");
    setLeaving(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => router.push("/checkout"), LIFT);
  };
  return { inCart, leaving, take };
}

export default function ArtifactClient({ figure: f, watching, similar = [] }: Props) {
  const { formatPrice } = useCurrency();
  const { inCart, leaving, take } = useTake(f);
  const her = f.version === "set of two" ? "them" : "her";
  const sealed = f.condition === "MISB", opened = f.condition === "BIB";
  const cameFromCabinet = useWayBack();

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
      <PhotoStage figure={f} leaving={leaving} />

      <section className="gutter" style={{ background: "var(--v6-wine)", paddingTop: 34, paddingBottom: 42, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "24px 56px" }}>
        {f.note && <p className="note" style={{ fontSize: 25, lineHeight: 1.45, flex: "1.2 1 300px", maxWidth: "17em" }}>{f.note}</p>}
        <div style={{ flex: "1 1 230px" }}>
          <p style={{ fontWeight: 700, fontSize: 19 }}>{f.series}{f.version && `, ${f.version}`}</p>
          <p style={{ marginTop: 2 }}>By {f.maker}. {stockText(f)}</p>
          <AskAbout figure={f} her={her} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px 18px" }}>
          {f.sold ? (
            <>
              <p className="display" style={{ fontSize: 60, lineHeight: 1, marginRight: 8 }}>Sold</p>
              <a className="btn btn-big" href={askLink(f.name)} target="_blank" rel="noopener noreferrer">Ask us to find one</a>
            </>
          ) : (
            <>
              <p className="price" style={{ fontSize: 60, lineHeight: 1, marginRight: 8 }}>{formatPrice(f.price)}</p>
              <button type="button" className="btn btn-big" onClick={take}>{inCart && !leaving ? "Go to your cart" : `Take ${her} home`}</button>
              <WatchButton figure={f} her={her} watching={watching} />
            </>
          )}
        </div>
      </section>

      {similar.length > 0 && (
        <section aria-labelledby="similar">
          <h2 id="similar" className="gutter display" style={{ paddingTop: 34, paddingBottom: 22, fontSize: 40, lineHeight: 1 }}>Still here</h2>
          <div className="cabinet" data-short="true">{similar.map((s) => <Cell key={s.id} figure={s} chosen={false} />)}</div>
        </section>
      )}

      <section className="gutter fill" style={{ background: "var(--v6-wine)", paddingTop: similar.length > 0 ? 42 : 0, paddingBottom: 52 }}>
        <dl className="facts">
          {facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd className="display">{value}</dd></div>)}
        </dl>
        {f.highlights.length > 0 && (
          <ul style={{ marginTop: 28, maxWidth: "46em", listStyle: "disc", paddingLeft: "1.1em" }}>
            {f.highlights.map((h, i) => <li key={i} style={{ marginTop: 4 }}>{h}</li>)}
          </ul>
        )}
        <p style={{ marginTop: 26, maxWidth: "42em" }}>
          {sealed && !f.sold && "Factory sealed means the box has never been opened. Look it over to check the corners and edges before you buy. "}
          {opened && !f.sold && "The box has been opened and the figure put back inside. Look through the photos to check her before you buy. "}
          <Link prefetch={false} href="/collection" scroll={!cameFromCabinet} className="text-link">Back to the cabinet</Link>
        </p>
      </section>
      <Footer />
    </main>
  );
}

export function WatchButton({ figure, her, watching }: { figure: Figure; her: string; watching: boolean | null }) {
  const router = useRouter();
  const [on, setOn] = useState(watching ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const toggle = async () => {
    const signIn = () => router.push(`/login?next=${pageOf(figure)}`);
    if (watching === null) return signIn();
    setBusy(true);
    setError("");
    const res = await toggleWishlist(figure.id).catch(() => null);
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
        {error || (on && <>You’re watching {her}. <Link prefetch={false} href="/member?tab=watchlist" className="text-link">{figure.bts ? "See your watch list" : "See everyone you’re watching"}</Link></>)}
      </p>
    </div>
  );
}

export function PhotoStage({ figure: f, leaving }: { figure: Figure; leaving: boolean }) {
  const [shown, setShown] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  // A toy cut out of its photo comes before the photos themselves
  const photos = f.cut ? [f.cut.src, ...f.photos] : f.photos;
  const photo = photos[shown], isCut = Boolean(f.cut) && shown === 0;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setZoomed(false);
      } else if (e.key === "ArrowRight" && photos.length > 1) {
        setShown((i) => (i + 1) % photos.length);
        setZoomed(false);
      } else if (e.key === "ArrowLeft" && photos.length > 1) {
        setShown((i) => (i - 1 + photos.length) % photos.length);
        setZoomed(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, photos.length]);

  const close = () => {
    setOpen(false);
    setZoomed(false);
  };

  return (
    <>
      <section className="stage" data-leaving={leaving}>
        <h1 className="display" style={{ fontSize: nameSize(f.name, 215) }}>{f.name}</h1>
        <div className="stage-beam" />
        {photo && (
          <div className="stage-photo">
            <button type="button" onClick={() => setOpen(true)} aria-label="Inspect this photo closely">
              <ViewTransition name={`box-${f.id}`} share={f.box ? "box opening" : "box"} default="none">
                <img src={photo} data-cut={isCut} alt={`${f.name}, photo ${shown + 1} of ${photos.length}`} />
              </ViewTransition>
            </button>
          </div>
        )}
      </section>
      <section className="gutter" style={{ paddingTop: 22, paddingBottom: 22, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "14px 32px" }}>
        <p style={{ flex: "1 1 280px" }}>
          {photos.length > 0
            ? (f.sold || f.stock !== 1 || f.preorder ? "We took these photos ourselves. Tap the photo to look closer." : "Our own photos of the one you’ll get. Tap the photo to look closer.")
            : "Photos are on their way."}
        </p>
        {photos.length > 1 && (
          <div role="group" aria-label="Photos" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {photos.map((src, i) => (
              <button key={src} type="button" className="thumb" aria-pressed={i === shown} aria-label={`Photo ${i + 1}`} onClick={() => setShown(i)}><img src={src} data-cut={Boolean(f.cut) && i === 0} alt="" /></button>
            ))}
          </div>
        )}
      </section>

      {open && photo && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${f.name} photo viewer`} onClick={close}>
          <div className="lightbox-frame" onClick={(e) => e.stopPropagation()}>
            <img
              src={photo}
              alt={`${f.name}, photo ${shown + 1} of ${photos.length}`}
              data-zoomed={zoomed}
              onClick={() => setZoomed((z) => !z)}
            />
          </div>
          <div className="lightbox-bar" onClick={(e) => e.stopPropagation()}>
            {photos.length > 1 && (
              <button type="button" className="chip" onClick={() => { setShown((i) => (i - 1 + photos.length) % photos.length); setZoomed(false); }}>Previous</button>
            )}
            <button type="button" className="chip" aria-pressed={zoomed} onClick={() => setZoomed((z) => !z)}>{zoomed ? "Reset zoom" : "Zoom in"}</button>
            {photos.length > 1 && (
              <button type="button" className="chip" onClick={() => { setShown((i) => (i + 1) % photos.length); setZoomed(false); }}>Next</button>
            )}
            <span style={{ fontSize: 15, opacity: 0.85 }}>{shown + 1} / {photos.length}</span>
            <button type="button" className="btn" style={{ minHeight: 44 }} onClick={close}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}
