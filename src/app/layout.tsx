import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./shop.css";
import { CartProvider } from "@/components/cart-provider";
import { CurrencyProvider } from "@/components/currency-provider";
import { PageLights } from "@/components/page-lights";
import { Snowfall } from "@/components/snowfall";
import { SITE } from "@/lib/seo";

const display = localFont({ variable: "--font-sofia", src: "./fonts/sofia-sans-extra-condensed-600.woff2", weight: "600" });
const body = localFont({
  variable: "--font-zen",
  src: [{ path: "./fonts/zen-kaku-gothic-new-500.woff2", weight: "500" }, { path: "./fonts/zen-kaku-gothic-new-700.woff2", weight: "700" }],
});
const note = localFont({ variable: "--font-klee", src: "./fonts/klee-one-600.woff2", weight: "600" });

export const viewport: Viewport = { themeColor: "#22040b", colorScheme: "dark" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  // No canonical here: every page would inherit it and tell search engines to skip it
  title: "Vault 6 Studios | Anime figures in Malaysia",
  description: "Genuine anime figures from Hololive, Re:Zero, Nikke and more, checked by hand in Malaysia. Free delivery in Malaysia from RM 100.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${display.variable} ${body.variable} ${note.variable}`}>
      <head>
        {/* esbuild helper polyfill — OpenNext/reactCompiler can reference __name in RSC boundaries */}
        <script dangerouslySetInnerHTML={{ __html: 'var __name=(t,v)=>Object.defineProperty(t,"name",{value:v,configurable:true});' }} />
        {/* Organization + WebSite schema — helps AI engines identify and cite us correctly */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://www.vault6studios.com/#organization",
                  "name": "Vault 6 Studios",
                  "url": "https://www.vault6studios.com",
                  "logo": "https://www.vault6studios.com/logo.png",
                  "description": "Malaysia's dedicated waifu and anime figure store. Every figure hand-inspected before listing. Free shipping on orders RM100 and above.",
                  "address": {
                    "@type": "PostalAddress",
                    "addressCountry": "MY"
                  },
                  "areaServed": "MY",
                  "currenciesAccepted": "MYR",
                  "paymentAccepted": "FPX, Credit Card, Debit Card, E-wallet",
                  "foundingDate": "2023"
                },
                {
                  "@type": "WebSite",
                  "@id": "https://www.vault6studios.com/#website",
                  "url": "https://www.vault6studios.com",
                  "name": "Vault 6 Studios",
                  "description": "Malaysia's dedicated waifu and anime figure store",
                  "publisher": { "@id": "https://www.vault6studios.com/#organization" },
                  "potentialAction": {
                    "@type": "SearchAction",
                    "target": {
                      "@type": "EntryPoint",
                      "urlTemplate": "https://www.vault6studios.com/collection?q={search_term_string}"
                    },
                    "query-input": "required name=search_term_string"
                  }
                }
              ]
            })
          }}
        />
      </head>
      <body className="antialiased">
        <CurrencyProvider>
          <CartProvider>
            <PageLights>{children}</PageLights>
          </CartProvider>
        </CurrencyProvider>
        <Snowfall />
      </body>
    </html>
  );
}
