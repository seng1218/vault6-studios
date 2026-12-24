import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/join",
  title: "Make an account",
  description: "Make a free Vault 6 account to keep your orders and the anime figures you’re watching in one place.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
