import { autoVouchers } from "@/lib/settings";
import { offerText } from "@/lib/vouchers";
import { JoinForm } from "./join-form";

export const dynamic = "force-dynamic";

export default async function JoinPage() {
  const { WELCOME } = await autoVouchers();
  return <JoinForm gift={WELCOME.on ? offerText(WELCOME) : ""} />;
}
