import type { ReactNode } from "react";
import { orderText, untilText, worthText, type Worth } from "@/lib/vouchers";

const sentence = (text: string) => text[0].toUpperCase() + text.slice(1);

/** A paper ticket with a tear-off end. Anything inside goes under its words, such as a button. */
export function VoucherTicket({ voucher: v, chosen = false, children }: { voucher: Worth & { note: string; until: string }; chosen?: boolean; children?: ReactNode }) {
  return (
    <div className="ticket" data-chosen={chosen}>
      <p className="display">{worthText(v)}</p>
      <div>
        {v.note && <p className="note">{v.note}</p>}
        <p>{sentence(orderText(v))}</p>
        <p>{untilText(v.until)}</p>
        {children}
      </div>
    </div>
  );
}
