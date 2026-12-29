/* eslint-disable @next/next/no-img-element -- the shop's own photos */
import Link from "next/link";
import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { Announcement } from "@/components/announcement";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { inStore, pageOf, shelfHeight, toFigure } from "@/lib/figures";
import { jsonLd, pageMetadata, SITE } from "@/lib/seo";
import { openingHours } from "@/lib/settings";
import { ADDRESS, awayText, chatLink, MAPS, openNow, PHONE, spanText, storeSchema, WAZE } from "@/lib/store";

// Whether the shop is open, and who is on the shelf, change through the day
export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  path: "/visit",
  title: "Visit our anime figure shop in Cheras",
  description: "See our anime figures and official BTS merch in person in Taman Bukit Angsana, Cheras. Address, opening hours and directions.",
});

export default async function VisitPage() {
  const [res, hours] = await Promise.all([fetchArtifacts(), openingHours()]), now = new Date();
  const here = (res.data ?? []).map(toFigure).filter(inStore);
  const boxes = here.filter((f) => !f.bts && f.box && f.box.w < f.box.h).slice(0, 7);
  const state = openNow(hours, now), away = awayText(hours, now);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(storeSchema(SITE, hours))} />
      <Announcement />
      <main className="shop">
        <Header />
        <section className="gutter visit">
          <div>
            <h1 className="display big-title">Come and see them</h1>
            <p style={{ marginTop: 20, maxWidth: "30em" }}>Our shop is in Cheras. Look at the boxes up close, and take your time.</p>
            <p className="visit-now" data-open={state.open}>{state.text.replace(/ (?=[ap]m)/g, "\u00a0")}</p>
            {away && <p><strong>{away}</strong></p>}
          </div>
          <div>
            <address>
              <strong>Vault 6 Studios</strong><br />
              {ADDRESS.street}<br />
              {ADDRESS.postcode} {ADDRESS.area}, {ADDRESS.state}
            </address>
            <dl>
              <div><dt>Monday to Friday</dt><dd>{spanText(hours.weekday)}</dd></div>
              <div><dt>Saturday and Sunday</dt><dd>{spanText(hours.weekend)}</dd></div>
            </dl>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a className="btn" href={MAPS} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
              <a className="btn-line" href={WAZE} target="_blank" rel="noopener noreferrer">Open in Waze</a>
            </div>
          </div>
        </section>

        {boxes.length > 0 && (
          <section aria-labelledby="waiting">
            <div className="visit-shelf lit">
              {boxes.map((f) => {
                const h = shelfHeight(f.box!);
                return (
                  <Link prefetch={false} key={f.id} href={pageOf(f)} aria-label={`Look at ${f.name}`}>
                    <img src={f.box!.src} alt="" loading="lazy" height={h} width={Math.round((h * f.box!.w) / f.box!.h)} />
                  </Link>
                );
              })}
            </div>
            <div className="shelf-edge" />
            <div className="gutter" style={{ paddingTop: 26, paddingBottom: 34 }}>
              <h2 id="waiting" className="display" style={{ fontSize: 40, lineHeight: 1 }}>Waiting on the shelf today</h2>
              <p style={{ marginTop: 8, maxWidth: "36em" }}>Everything on this site that has a photo is in the shop too, until it’s sold. That’s {here.length} right now. Pre-orders come later, from overseas.</p>
              <p style={{ marginTop: 8, maxWidth: "36em" }}>You can also buy online and collect here for free. Choose it in your cart, and wait for our message before you come.</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0 26px" }}>
                <Link prefetch={false} href="/collection" className="text-link">See the figures</Link>
                <Link prefetch={false} href="/bts" className="text-link">See the BTS corner</Link>
              </div>
            </div>
          </section>
        )}

        <section className="gutter fill" style={{ background: "var(--v6-wine)", paddingTop: 36, paddingBottom: 56 }}>
          <h2 className="display" style={{ fontSize: 40, lineHeight: 1 }}>Coming for someone special?</h2>
          <p style={{ margin: "10px 0 20px", maxWidth: "36em" }}>Most of our figures are the only one we have. Send us her name before you set off, and we’ll tell you if she’s still here.</p>
          <a className="btn" href={chatLink("Hi Vault 6, I’d like to visit your shop. Is this one still there: ")} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
          <p style={{ marginTop: 10, fontSize: 16 }}>{PHONE.shown}</p>
        </section>
        <Footer />
      </main>
    </>
  );
}
