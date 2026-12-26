/* eslint-disable @next/next/no-img-element -- the shop's own photos */
import Link from "next/link";
import type { ShownLine } from "@/lib/home-line";

/** The line under the machine on the home page. In the admin page it is only a preview. */
export function HomeLineStrip({ line, preview = false }: { line: ShownLine; preview?: boolean }) {
  const { picture } = line, look = `home-line gutter ${line.bts ? "bts" : ""}`;
  const inside = (
    <>
      {picture && <img src={picture.src} alt="" width={picture.w} height={picture.h} loading="lazy" />}
      <span className="home-line-text">
        <span className="note">{line.text}</span>
        {line.more && <span>{line.more}</span>}
      </span>
      <span className="text-link">{line.button}</span>
    </>
  );
  return preview ? <div className={look}>{inside}</div> : <Link prefetch={false} href={line.href} className={look}>{inside}</Link>;
}
