# Vault 6 Studios — Preview Sites Evaluation Report

**Evaluated on:** 24 December 2026  
**Repository:** `seng1218/vault6-studios` (`claude/hopeful-curie-bympgk`)  
**Evaluation methods:** Source code & config audit, automated checks (`node --test`, `tsc --noEmit`, `eslint`, `next build`), and live headless browser inspection at desktop (`1280×800`) and mobile (`390×844`).

---

## Executive Scorecard

| Criterion | Next.js Redesigned Preview (`claude/hopeful-curie-bympgk`) | Static Offline Preview (`preview.html`) |
|---|---|---|
| **Production Readiness** | **B-** (80/100) | **F** (20/100) |
| **Aesthetics** | **A** (94/100) | **D+** (58/100) |
| **Functionality** | **B+** (86/100) | **F** (25/100) |
| **SEO & AI-Search Optimization** | **A-** (90/100) | **F** (15/100) |
| **Overall Look & Feel** | **A-** (91/100) | **D-** (40/100) |
| **Overall Grade** | **B+ (88/100)** | **F (32/100)** |

---

## 1. Next.js Redesigned Preview (`claude/hopeful-curie-bympgk`) — **B+ (88/100)**

### Production Readiness — **B- (80/100)**

**Strengths**
- **Build & verification:** All unit tests in `tests/*.test.mjs` pass, `npx tsc --noEmit` passes with zero errors, and `npm run build` succeeds cleanly across all 35 routes.
- **Security & checkout integrity:** Strong HTTP security headers in `next.config.ts` (`Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`), HMAC-signed admin/member sessions, admin-gated `/api/db-test`, and server-authoritative pricing + 35-minute stock holds + atomic D1 batch updates in `src/lib/orders.ts`.

**Issues Blocking Clean Launch**
1. **Outdated payment processor across legal/policy pages (High):**
   - `src/app/payment-policy/page.tsx` (lines 29–36, 40–93, 130–213), `src/app/terms/page.tsx` (lines 112, 128–131), `src/app/privacy-policy/page.tsx` (lines 56, 128), and `src/app/about/page.tsx` (lines 31, 121) all still name **Fiuu (formerly MOLPay)** and Fiuu's IPN system.
   - Live checkout routes actually use **Razorpay Curlec** (`src/app/api/checkout/my/route.ts`) for Malaysia and **Stripe** (`src/app/api/checkout/stripe/route.ts`) for overseas orders.
2. **Credibility & policy contradictions on `/about` and `/shipping` (High):**
   - `src/app/about/page.tsx` (line 70) lists `"Bootleg — Non-genuine, openly disclosed as unlicensed reproduction. Sold transparently under clear buyer acknowledgement."` — directly contradicting `"We do not deal in unlicensed artifacts"` (`src/app/shipping/page.tsx:51`), `"No fakes"` (`src/app/alternatives/toypanic/page.tsx:205`), and `"Genuine anime figures"` across the storefront.
   - Conflicting founding year: `Established: 2023` (`src/app/about/page.tsx:23,34,109`) vs `Founded: 2024` (`src/app/vs/toypanic/page.tsx:106`).
   - Conflicting operating hours: `Monday through Friday, 0900 – 1700 [GMT+8]` (`src/app/shipping/page.tsx:59`) vs `Monday – Friday, 10:00 AM – 10:00 PM (Malaysia Time, UTC+8)` (`src/app/contact/page.tsx:101`).
   - `src/app/shipping/page.tsx` metadata promises `"what it costs"` and `"Free delivery in Malaysia from RM 100"`, yet the page body omits domestic RM 10 / RM 15 shipping rates.
3. **160.8 MB of unused legacy assets in `public/` (Medium):**
   - `public/frames/` (`152 MB`), `public/models/` (`8.8 MB`), and starter SVGs (`public/vercel.svg`, `public/next.svg`, `public/globe.svg`, `public/window.svg`, `public/file.svg`) have zero references anywhere in `src/` and bloat Cloudflare asset uploads.
4. **Unnecessary D1 database query on every page load (Medium):**
   - `src/app/layout.tsx` (line 32) calls `getSettings()` on every request to populate `hero_title`, `hero_subtitle`, `hero_subheading`, and `hero_description`. None of these are rendered on any redesigned public page (only `/admin` reads `useSettings()`), consuming Cloudflare Workers/D1 time unnecessarily.
5. **ESLint failures (Medium):**
   - `npm run lint` fails with **39 errors and 8 warnings**, including:
     - `react-hooks/set-state-in-effect` in `src/components/cart-provider.tsx:46` and `src/components/currency-provider.tsx:28`
     - `react/no-unescaped-entities` in `src/app/privacy-policy/page.tsx`, `src/app/return-policy/page.tsx`, `src/app/shipping/page.tsx`, and `src/app/terms/page.tsx`
     - `@typescript-eslint/no-explicit-any` in `src/app/admin/page.tsx`, `src/app/sitemap.ts`, `src/lib/prisma.ts`, and API routes.
6. **Overseas payments paused (Expected / Operational):**
   - `wrangler.jsonc` (line 38) sets `"STRIPE_PAUSED": "true"`. Checkout handles this cleanly, but international checkout cannot accept orders until Stripe is connected and the flag is lifted.

---

### Aesthetics — **A (94/100)**

**Strengths**
- **Distinctive art direction:** Deep cherry/wine/ink palette (`#6d1024`, `#470816`, `#22040b`), warm cream `#f7ebdf`, and strict restraint using `#ffd21f` yellow for prices only (`src/app/globals.css`, `src/app/shop.css`).
- **Typography:** Self-hosted `Sofia Sans Extra Condensed 600` (display headings & prices), `Zen Kaku Gothic New` (body), and `Klee One` (character notes) give the storefront a tailored, editorial feel with zero external font latency.
- **Physical retail metaphors:** Lit display shelves, directional spotlight beams, standing 3D-angled boxes, floor reflections, and empty lit spots for sold figures make the shop immediately recognizable.
- **Accessibility & motion discipline:** Clean `:focus-visible` outlines, readable base font sizes, strong contrast, and full `prefers-reduced-motion` support across CSS and View Transitions.

**Minor Polish Opportunity**
- At `1280×800` desktop, the cabinet grid's 5-column layout can leave trailing blank space on partial last rows (cosmetic, expected for `auto-fill` grids).

---

### Functionality — **B+ (86/100)**

**Verified Working in Browser (Desktop `1280×800` & Mobile `390×844`)**
- Zero JavaScript console errors, zero broken images, and zero horizontal scrollbars across Home, Cabinet, Figure Detail, Checkout, Blog, Tracking, About, and Comparison pages.
- **Claw Machine (`/`):** Left/right movement, drop animation, won card (`Take her home`, `Put her back`, `Look at her first`), and reset all operate cleanly.
- **Cabinet (`/collection`):** Live search, series dropdown, figure-line chips, price sorting (`Newest first`, `Price, low to high`, `Price, high to low`), empty-slot sold state, and MYR/SGD currency toggle in the footer all work smoothly.
- **3D Box Turntable (`/collection/[id]`):** Dragging and preset buttons (`Front`, `Side`, `Back`, `Top`) rotate the CSS 3D box and update captions cleanly for `V6-029` (Maomao), with clean fallback to `PhotoStage` for all other listings.
- **One-Page Checkout (`/checkout`):** Live spotlight shelf, accurate subtotal/shipping/free-delivery math, `Put her back` spotlight preservation, empty-cart state, and clean mobile stacking.
- **Parcel Tracking (`/tracking`):** Cleanly distinguishes `V6-*` order numbers (routing to WhatsApp) from courier tracking numbers (routing to 17TRACK).

**Functional Bugs & Gaps**
1. **Missing Wishlist ("Watching") button (High):**
   - Saving/watching figures is advertised on `/join`, `/vs/toypanic`, `/alternatives/toypanic`, `/alternatives/toypanic-alternatives`, and `public/llms.txt`, and `MemberDashboard` (`src/components/member-dashboard.tsx:523`) + `toggleWishlist()` (`src/app/actions/member-actions.ts:175`) are implemented — **but there is no UI button on `/collection` or `/collection/[id]` to add a figure to the wishlist**.
2. **Broken logged-in redirect on `/login` and `/join` (Medium):**
   - `src/app/login/page.tsx:22` and `src/app/join/page.tsx:19` run `if (document.cookie.includes("v6_member_session")) router.replace("/member");`.
   - Because `v6_member_session` is set with `httpOnly: true` (`src/app/actions/member-actions.ts:46`), client-side JavaScript can never read it, so logged-in members are never auto-redirected. Fix by checking `v6_member_name` (matching `src/components/header.tsx:14`) or redirecting server-side.
3. **3D turntable coverage (Low):**
   - Only `V6-029` currently has multi-side photos in `BOX_SIDES` (`src/lib/figures.ts:108-118`). Adding multi-angle photos for more flagship figures will expand one of the site's strongest differentiators.

---

### SEO & AI-Search Optimization — **A- (90/100)**

**Strengths**
- Consistent per-page canonicals, titles, OpenGraph (`en_MY`, `1200×630` share image), and Twitter Cards via `pageMetadata()` (`src/lib/seo.ts:15-24`), with `noindex` (`HIDDEN`) on checkout, login, payment return, member dashboard, and admin routes.
- Dynamic `src/app/sitemap.ts` pulling live figure pages alongside static, comparison, and blog routes.
- Strong structured data coverage:
  - `Organization` + `WebSite` + `SearchAction` (`src/app/layout.tsx`)
  - `FAQPage` (`src/app/page.tsx`, `src/app/vs/toypanic/page.tsx`)
  - `CollectionPage` + `ItemList` (`src/app/collection/page.tsx`)
  - `Product` + `Offer` (`InStock`/`SoldOut`/`PreOrder`, `NewCondition` only for MISB) + `BreadcrumbList` (`src/lib/seo.ts`, verified by `tests/seo.test.mjs`)
- Proactive AI-search setup: `public/robots.txt` explicitly allows `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `anthropic-ai`, and `Google-Extended` while blocking `CCBot`, paired with `public/llms.txt` and `public/pricing.md`.
- High-intent organic content: 9 Malaysia/Singapore collector blog guides + 3 ToyPanic comparison/alternative landing pages.

**Gaps to Fix**
1. **`www` vs apex URL mismatch:** `wrangler.jsonc` (lines 35–36) sets `https://vault6studios.com` while `src/lib/seo.ts:4`, `src/app/sitemap.ts:5`, `src/app/layout.tsx:55`, and `public/robots.txt:30` hardcode `https://www.vault6studios.com`. Standardize on one host and enforce a 301 redirect at Cloudflare.
2. **Missing `BlogPosting` / `Article` & `BreadcrumbList` JSON-LD** on `src/app/blog/[slug]/page.tsx`.
3. **Empty `Organization.sameAs: []`** in `src/app/layout.tsx:67` — populate with official social links if available.
4. **Stale launch dates in AI docs:** `public/llms.txt:29` and `public/pricing.md:19` still say 3D Kits are `"Coming Q3 2026"` (now past).

---

### Overall Look & Feel — **A- (91/100)**

**Strengths**
- The core shopping loop (`Home` → `Cabinet` → `Figure Page` → `Checkout` → `Tracking`) feels cohesive, intimate, and memorable — a genuine upgrade over generic dark-mode storefronts.

**Visual & Consistency Bugs Found**
1. **Squashed Footer on all 3 comparison pages (Medium):**
   - `src/app/vs/toypanic/page.tsx:228`, `src/app/alternatives/toypanic/page.tsx:223`, and `src/app/alternatives/toypanic-alternatives/page.tsx:328` nest `<Footer />` *inside* the inner `max-w-5xl pb-32` container instead of directly inside `<main>`. In the browser this narrows the footer to `928px` (instead of full-bleed `1265px`), clips its top divider line, and collapses its two-column layout.
2. **Home controls sit just below the `800px` desktop fold (Low):**
   - `.claw-stage` has a fixed `height: 680px` (`src/app/shop.css:50`), pushing `"Drop the claw"`, the left/right arrows, and `"Or browse the whole cabinet"` slightly below the fold on `1280×800` laptop screens. Making stage height responsive (e.g., `clamp(500px, 68vh, 640px)`) would keep primary controls immediately visible.
3. **Brand voice split across secondary pages (Low):**
   - Core pages use the warm novelist voice (*"Cabinet"*, *"Take her home"*, *"Where is she now?"*), while `/shipping`, `/about`, `/admin`, and `/blog` CTAs still contain legacy `"artifacts"`, `"Syndicate"`, `"Operative"`, `"Browse Collection"`, and `"Multi-stage Physical Verification Protocol"` phrasing.

---

## 2. Static Offline Preview (`preview.html`) — **F (32/100)**

`preview.html` is an obsolete single-file prototype from the abandoned blue/dark *"Syndicate"* theme and has multiple broken visual and interactive elements:

- **Menu overlay modal trap (Critical):** `#menu-overlay` uses `z-[105]` (`preview.html:171`) while `<header>` uses `z-[100]` (`preview.html:110`). Opening the menu covers the `CLOSE` button so it cannot be clicked, and all 3 nav links (`01 COLLECTION`, `02 TRACKING`, `03 JOIN SYNDICATE`) are dead `href="#"` anchors.
- **Broken contrast & invisible text (Critical):**
  - `"Studios."` outline text in the hero `<h1>` is invisible in both light and dark modes (only the blue dot shows).
  - The `"Enter Vault"` button (`preview.html:164`) uses `bg-current text-background`, but Tailwind CDN has no `text-background` utility token — so text inherits `currentColor` and renders as an unreadable solid block in both themes.
  - `"[ 3D ARTIFACT PREVIEW ]"` wraps with the closing `]` on a new line, and the fixed transparent header overlaps hero copy on scroll.
- **Broken interactions & fake data:** Clicking `"Enter Vault"` does nothing; `<body class="dark">` (`preview.html:108`) conflicts with CSS `html.dark` (`preview.html:19`) so the theme toggle starts desynchronized and never updates the `🌙` icon; the marquee displays hardcoded fake copy (`847 MEMBERS ACTIVE`); external Tailwind CDN + Google Fonts are required despite the `"Offline Preview"` title.
- **Zero SEO:** Missing meta description, canonical, OpenGraph, Twitter Card, favicon (`404`), and structured data.

**Recommendation:** Delete `preview.html` from the repository so it is not mistaken for an active preview.

---

## Priority Action Plan (B+ → A Launch Readiness)

| Priority | Action | Files Affected |
|---|---|---|
| **P0** | Replace **Fiuu (MOLPay)** with **Razorpay Curlec / Stripe** across all legal & info pages | `src/app/payment-policy/page.tsx`, `src/app/terms/page.tsx`, `src/app/privacy-policy/page.tsx`, `src/app/about/page.tsx` |
| **P0** | Remove `"Bootleg"` sales claim on `/about`; align founding year, business hours, and domestic shipping rates | `src/app/about/page.tsx`, `src/app/shipping/page.tsx`, `src/app/vs/toypanic/page.tsx` |
| **P1** | Move `<Footer />` outside the `max-w-5xl` container on all 3 comparison pages | `src/app/vs/toypanic/page.tsx`, `src/app/alternatives/toypanic/page.tsx`, `src/app/alternatives/toypanic-alternatives/page.tsx` |
| **P1** | Add a Wishlist ("Watch") toggle button to figure pages (or remove wishlist marketing claims) | `src/app/collection/[id]/artifact-client.tsx` |
| **P1** | Fix logged-in redirect check (`v6_member_name` or server-side redirect) on `/login` & `/join` | `src/app/login/page.tsx`, `src/app/join/page.tsx` |
| **P1** | Remove dead legacy weight (`preview.html`, `public/frames/`, `public/models/`, starter SVGs, and unused `getSettings()` call in `RootLayout`) | `preview.html`, `public/frames/`, `public/models/`, `src/app/layout.tsx` |
| **P2** | Align `www` vs apex in `wrangler.jsonc`, add `BlogPosting` + `BreadcrumbList` JSON-LD to blog posts, update stale `Q3 2026` copy | `wrangler.jsonc`, `src/app/blog/[slug]/page.tsx`, `public/llms.txt`, `public/pricing.md` |
| **P2** | Resolve all 39 ESLint errors and adjust `.claw-stage` height so desktop CTA buttons sit above the `800px` fold | `src/components/cart-provider.tsx`, `src/components/currency-provider.tsx`, `src/app/shop.css`, legal/API/admin files |
