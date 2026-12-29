"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { maybeSignedIn } from "@/lib/next-page";

export function Header() {
  const path = usePathname();
  const { totalItems, justAdded } = useCart();
  const [isMember, setIsMember] = React.useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the cookie can only be read in the browser
  React.useEffect(() => setIsMember(maybeSignedIn()), []);

  const links = [
    { name: "Home", href: "/" },
    { name: "Cabinet", href: "/collection" },
    { name: "BTS", href: "/bts" },
    { name: "Visit", href: "/visit" },
    { name: "Delivery", href: "/shipping" },
    isMember ? { name: "My vault", href: "/member" } : { name: "Log in", href: "/login" },
    { name: totalItems > 0 ? `Cart (${totalItems})` : "Cart", href: "/checkout" },
  ];

  return (
    <header className="site-head gutter">
      <Link prefetch={false} href="/" className="display">Vault 6 Studios</Link>
      <nav aria-label="Main" className="site-nav">
        {links.map(({ name, href }) => (
          <Link prefetch={false} key={href} href={href} aria-current={path === href ? "page" : href === "/bts" && path.startsWith("/bts/") ? "true" : undefined} data-added={href === "/checkout" && justAdded}>{name}</Link>
        ))}
      </nav>
    </header>
  );
}
