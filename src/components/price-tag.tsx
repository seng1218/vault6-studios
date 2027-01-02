"use client";

import { useCurrency } from "@/components/currency-provider";
import type { Figure } from "@/lib/figures";
import { dayText } from "@/lib/store";

/** What a figure costs: the price as it is, or written on the paper tag the shop hung up */
export function Price({ figure: f, className = "", size }: { figure: Figure; className?: string; size?: number }) {
  const { formatPrice } = useCurrency();
  if (f.sold) return <p className={`display sold ${className}`}>Sold</p>;
  if (!f.tag) return <p className={`price ${className}`} style={size ? { fontSize: size, lineHeight: 1 } : undefined}>{formatPrice(f.price)}</p>;
  return <PaperTag className={className} big={Boolean(size)} words={f.tag.words} was={f.tag.was && formatPrice(f.tag.was)} price={formatPrice(f.price)} until={f.tag.was && f.tag.until} />;
}

interface PaperTagProps {
  words: string;
  price: string;
  /** The usual price, or "" when it has not changed */
  was: string;
  /** The last day of the special price, or "" */
  until: string;
  big?: boolean;
  className?: string;
}

export function PaperTag({ words, price, was, until, big = false, className = "" }: PaperTagProps) {
  return (
    <div className={`price-tag ${className}`} data-big={big}>
      <p className="note">{words}</p>
      <p className="display">
        {was && <><s><span className="sr-only">Usual price </span>{was}</s> </>}
        <strong>{was && <span className="sr-only">now </span>}{price}</strong>
      </p>
      {big && until && <p className="price-tag-until">Until {dayText(until, { day: "numeric", month: "long" })}</p>}
    </div>
  );
}
