/* eslint-disable @next/next/no-img-element -- the shop's own photos */
import Link from "next/link";
import type { Box } from "@/lib/box";
import type { BtsSign } from "@/lib/bts-sign";

/** The line on the home page that leads to the BTS page. In the admin page it is only a preview. */
export function BtsSignLine({ sign, picture, preview = false }: { sign: BtsSign; picture: Box | null; preview?: boolean }) {
  const inside = (
    <>
      {picture && <img src={picture.src} alt="" width={picture.w} height={picture.h} loading="lazy" />}
      <span className="bts-sign-text">
        <span className="note">{sign.text}</span>
        {sign.more && <span>{sign.more}</span>}
      </span>
      <span className="text-link">{sign.button}</span>
    </>
  );
  return preview ? <div className="bts-sign gutter">{inside}</div> : <Link prefetch={false} href="/bts" className="bts-sign gutter">{inside}</Link>;
}
