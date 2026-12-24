# Grown-up redesign

Approved 24 December 2026 from the design canvas (bottom row: claw machine, cabinet, turn the box, checkout).

## Why
The old site looked dated and generic. The new one should only make sense for this shop: real boxes, mostly one of each, a prize-machine heritage, and a novelist's voice.

## Goals
- Home: a claw machine holding figures that are really in stock. Its spotlight follows the claw. "Take her home" adds the figure to the cart and opens checkout; "Put her back" resets it.
- Cabinet (`/collection`): every figure standing on lit shelves, newest 15 first. Search, series, figure line and price sort. A sold figure leaves a lit, empty spot.
- Figure page: her name very large, her box on a turntable. Figures with photos of every side turn in 3D; the others show their photos.
- Checkout: one page. Chosen boxes stand under spotlights and leave the light on when put back.
- Every other public page in the same colours and lettering.

## Not changing
Prices, stock, orders, payment routes, the database, the admin's functions, page addresses and search-engine data.

## Look
- Cherry `#6d1024`, `#470816`, `#22040b`; cream `#f7ebdf`; yellow `#ffd21f` for prices only.
- Sofia Sans Extra Condensed 600 (headings, prices), Zen Kaku Gothic New (text), Klee One (character notes).
- 1px lines, 4px corners, no pills, no all-caps, no light/dark switch, cursor effects, sounds or loading screen.
- Text at least 14px, contrast at least 4.5:1. Motion stops under `prefers-reduced-motion`.

## Approaches
1. **Presentation layer over the existing data (chosen).** A small file holds each figure's box picture and note, keyed by item number. No database change, so the preview cannot affect the live shop.
2. New database columns edited in admin. Better long term, but the preview shares the live database.
3. A separate site. Two shops to keep in step.

## Rules
- The database stays the source of truth. A tidied name, series or maker is used only while the listing still has the exact text it corrects, so an admin edit always wins.
- A new listing without a box picture stands in the cabinet as its first photo.
- Regions outside Malaysia are offered only when `STRIPE_PAUSED` is not `"true"`.
