import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/tracking",
  title: "Track your parcel",
  description: "Follow your Vault 6 parcel with the courier’s tracking number.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
