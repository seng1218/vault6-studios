import Link from "next/link";
import { inStore, pageOf, type Figure } from "@/lib/figures";
import { SITE } from "@/lib/seo";
import { chatLink } from "@/lib/store";

/** One quiet line for shoppers who want to ask, or look for themselves, before they buy */
export function AskAbout({ figure: f, her }: { figure: Figure; her: string }) {
  if (f.sold) return null;
  const is = { her: "She’s", it: "It’s", them: "They’re" }[her] ?? "It’s";
  return (
    <p className="ask-about">
      {inStore(f) && <>{is} in our shop in Cheras. <Link prefetch={false} href="/visit" className="text-link">See {her} in person</Link> </>}
      <a className="text-link" href={chatLink(`Hi Vault 6, I have a question about ${f.name} (${f.code}): ${SITE}${pageOf(f)}`)} target="_blank" rel="noopener noreferrer">Ask about {her} on WhatsApp</a>
    </p>
  );
}
