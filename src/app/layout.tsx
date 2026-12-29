import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { connection } from "next/server";
import "./globals.css";
import "./shop.css";
import { CartProvider } from "@/components/cart-provider";
import { CurrencyProvider } from "@/components/currency-provider";
import { EarlyTaps } from "@/components/early-taps";
import { PageLights } from "@/components/page-lights";
import { FestivePieces } from "@/components/festive-pieces";
import { EARLY_TAPS } from "@/lib/early-taps";
import { COMPANY, EMAIL, PHONE, postalAddress } from "@/lib/store";
import { HOUSE, lookColours } from "@/lib/look";
import { SITE } from "@/lib/seo";
import { exchangeRates } from "@/lib/settings";
import { currentFestival } from "@/lib/theme";

const display = localFont({ variable: "--font-sofia", src: "./fonts/sofia-sans-extra-condensed-600.woff2", weight: "600" });
const body = localFont({
  variable: "--font-zen",
  src: [{ path: "./fonts/zen-kaku-gothic-new-500.woff2", weight: "500" }, { path: "./fonts/zen-kaku-gothic-new-700.woff2", weight: "700" }],
});
const note = localFont({ variable: "--font-klee", src: "./fonts/klee-one-600.woff2", weight: "600" });

/** Every page is made when it is asked for, so that a change of theme shows at once */
async function look() {
  await connection();
  return (await currentFestival())?.look ?? null;
}

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: lookColours(await look())["--v6-ink"] ?? HOUSE["--v6-ink"], colorScheme: "dark" };
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  // No canonical here: every page would inherit it and tell search engines to skip it
  title: "Vault 6 Studios | Anime figures in Malaysia",
  description: "Genuine anime figures from Hololive, Re:Zero, Nikke and more, checked by hand in Malaysia. Free delivery in Malaysia from RM 100.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [theme, rates] = await Promise.all([look(), exchangeRates()]);
  return (
    <html lang="en" data-look={theme ?? undefined} style={lookColours(theme)} className={`dark ${display.variable} ${body.variable} ${note.variable}`}>
      <head>
        {/* esbuild helper polyfill — OpenNext/reactCompiler can reference __name in RSC boundaries */}
        <script dangerouslySetInnerHTML={{ __html: 'var __name=(t,v)=>Object.defineProperty(t,"name",{value:v,configurable:true});' }} />
        <script dangerouslySetInnerHTML={{ __html: EARLY_TAPS }} />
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
                  "legalName": COMPANY.name,
                  "identifier": COMPANY.number,
                  "email": EMAIL,
                  "telephone": `+${PHONE.digits}`,
                  "description": "An anime figure and official BTS merch shop in Cheras, Malaysia, and online. Every item is genuine and checked by hand.",
                  "address": postalAddress(),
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
                  "description": "Anime figures and official BTS merch in Malaysia",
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
        <CurrencyProvider rates={rates}>
          <CartProvider>
            <PageLights>{children}</PageLights>
          </CartProvider>
        </CurrencyProvider>
        {theme && <FestivePieces look={theme} />}
        <EarlyTaps />
      </body>
    </html>
  );
}
