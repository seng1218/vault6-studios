# Grown-up redesign Implementation Plan

> **For agentic workers:** implement task by task with superpowers:executing-plans.

**Goal:** Put the approved grown-up design on the private preview.

**Architecture:** `toFigure()` turns a database listing into what the pages show. Four new client views (claw, cabinet, figure, checkout) share one stylesheet. Remaining pages are restyled by changing their classes.

**Tech Stack:** Next.js 16, React 19, Tailwind 4, OpenNext on Cloudflare.

**Spec:** docs/superpowers/specs/2026-12-24-grown-up-redesign-design.md

## Global Constraints
- No database, payment-route or order-logic change. Push to `claude/hopeful-curie-bympgk` only.
- Yellow `#ffd21f` on prices only. Text at least 14px.

## Review Focus
- A listing with no box picture: shows its photo, never a broken image.
- A figure sold while in someone's cart: marked sold, and payment is stopped with a clear reason.
- Fewer than eight figures in stock, or none: the claw still works or steps aside.
- Two clicks on "Take her home": one figure in the cart, not two.
- An admin edit to a tidied name: the edited name shows.

### Task 1: Figure data
Files: `src/lib/figures.ts`, `public/boxes/`, `tests/figures.test.mjs`.
Produces `Figure`, `toFigure(row): Figure`, `clawLineup(figures): Figure[]`, `searchFigures(figures, filters): Figure[]`.
- [ ] Tests for tidy names, admin edits winning, sold rules, missing box, line-up replacement, search. Run `node --test "tests/*.test.mjs"`.

### Task 2: Shell
Files: `layout.tsx`, `globals.css`, `shop.css`, `header.tsx`, `footer.tsx`, `cart-provider.tsx` (`takeHome`, `loaded`), `currency-provider.tsx`.
- [ ] Type check passes.

### Task 3: Home, cabinet, figure, checkout
Files: `app/page.tsx`, `components/claw-machine.tsx`, `collection/*`, `checkout/page.tsx`, `checkout/checkout-client.tsx`.
- [ ] Browser check at 1280 and 390: drop, take home, put back, search, turn, totals against `lib/pricing.ts`, no sideways scroll, no console errors.

### Task 4: Remaining pages
- [ ] Restyle, replace invented tracking data with a real courier link, remove components nothing uses.
- [ ] Every public page loads, checked by screenshot.

### Task 5: Preview
- [ ] Lint, types, tests, production build. Push. Check the preview address.
