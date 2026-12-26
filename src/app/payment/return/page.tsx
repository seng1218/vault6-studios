import { currentFestival } from "@/lib/theme";
import { PaymentReturn } from "./return-client";

export default async function PaymentReturnPage() {
  return <PaymentReturn hello={(await currentFestival())?.hello} />;
}
