# Commit plan

The site is finished in the working tree. This is how it goes into git: 165 commits in 14 parts, one feature or fix each, in the order the site would really be built.

## Rules

- Commit as SeanRDC only. No `Co-Authored-By` line and no tool attribution in any message.
- Messages follow `type: what changed, in plain words` (`feat`, `fix`, `chore`, `docs`, `test`, `perf`, `style`).
- After each part, `npm run build` should still pass. Within a part, a commit may lean on the next one.

## Files that go in more than once

Most commits add whole files. A few files grow over several commits. For those, the earlier commit takes a cut-down copy of the final file, and the note says what to leave out. Work from the finished tree: copy the file aside, cut it down, commit, then restore the next stage.

| File | Stages |
| --- | --- |
| `src/app/layout.tsx` | fonts and metadata → skip link and `js` class → Providers → Bar → Foot → Drawer → page-change sheet |
| `src/app/page.tsx` | one home section added per commit |
| `src/components/home/Poster.tsx`, `src/styles/home/poster.css` | still sheets → pinned wipe → arrival → altitude count → pointer lean → phone layout → timing fix |
| `src/components/shop/CoffeeView.tsx`, `src/styles/shop/coffee.css` | head and buying form → taste → story and facts → recipe → next link → nutrition → pictures |
| `src/components/shop/Spin.tsx` | still → frames and drag → keys → scroll turn |
| `assets/3d/wako_bag.py`, `render.py`, `beans.py`, `labels/label.html` | as listed in parts 2 and 3; `render.py` keeps 24 spin frames and the row at lens 110, 2000 × 900 until 138; `beans.py` has three looser bed layers until 37; `label.html` has no nutrition panel until 131 |
| `assets/3d/README.md` | no step 3, specimens, pictures section or nutrition panel at 32 → step 3 at 33 → pictures section at 35 → specimens at 72 → nutrition panel at 131 |
| `src/content/coffees.json` | without `caffeine` until part 12 |
| `scripts/images.mjs` | one block per kind of picture |
| `README.md` | short in part 1, full in part 14 |

`package.json` and `package-lock.json` go in complete in part 1.

---

## Part 1 · Foundation

| # | Message | Files |
| --- | --- | --- |
| 1 | `chore: start a Next.js 16 app with TypeScript` | `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `.gitignore`, `AGENTS.md` |
| 2 | `chore: add ESLint with the Next.js rules` | `eslint.config.mjs` |
| 3 | `chore: add Vitest` | `vitest.config.mts` |
| 4 | `feat: colour and type tokens, and the reset` | `src/styles/base.css` (without the reduced-motion block at the end) |
| 5 | `feat: type roles and colour fields` | `src/styles/type.css` |
| 6 | `feat: root layout with the Unbounded and Onest fonts` | `src/app/layout.tsx` (fonts, metadata, viewport, `base.css` and `type.css`, `<main>` only) |
| 7 | `feat: a first home page that says what Wako Beans is` | `src/app/page.tsx` (a `field` section with the `display` title and one `lead` sentence) |
| 8 | `feat: favicon, a bean on carmine` | `src/app/icon.svg` |
| 9 | `feat: buttons and text links, with a fill that rises on hover` | `src/styles/controls.css` (buttons and `.link` only), import in `layout.tsx` |
| 10 | `docs: say what the project is and how to run it` | `README.md` (title, first paragraph, "Run it") |

## Part 2 · The bag in Blender, then labels, renders and beans

| # | Message | Files |
| --- | --- | --- |
| 11 | `feat: the bag's shape, a loft of cross-sections that closes into the seal` | `assets/3d/wako_bag.py` (constants, helpers, `_ring` without rounding, zipper or pillow; `bag_points` with no wrinkles or lean; `build_bag` with a plain grey material and no valve) |
| 12 | `feat: gussets fold in by the paper's own length` | `wako_bag.py` (`fold` and `side` in `_ring`) |
| 13 | `feat: round the bag's corners, more at the base than at the top` | `wako_bag.py` (the smoothing in `_ring`, the rounded bottom rings) |
| 14 | `feat: pillow the panels and add the zipper ridge` | `wako_bag.py` (`pillow`, `ridge`) |
| 15 | `feat: a studio scene and a quick test render` | `assets/3d/render.py` (`setup`, lights, camera, `render`, `job_test`) |
| 16 | `feat: wrinkle the bag: dents, diagonal creases and folds from a seed` | `wako_bag.py` (the displacement loop, without the clamp or `tuck`) |
| 17 | `fix: near the seal, one panel showed through the next` | `wako_bag.py` (`tuck`, the `max(d, -0.45 * abs(y))` clamp) |
| 18 | `feat: each bag leans and twists a little` | `wako_bag.py` (the lean, twist and wavy seal at the end of `bag_points`) |
| 19 | `feat: matte paper with a fine tooth and a crimped seal` | `wako_bag.py` (`paper_material`, UVs) |
| 20 | `feat: a one-way valve on the back of the bag` | `wako_bag.py` (`plastic_material`, `build_valve`) |
| 21 | `feat: the five coffees as data` | `src/content/coffees.json` (no `caffeine`) |
| 22 | `feat: the bag's front label, with the name up the side and an altitude column` | `assets/3d/labels/label.html` (front panel only) |

## Part 3 · Labels, renders and beans, then pictures and content

| # | Message | Files |
| --- | --- | --- |
| 23 | `feat: print labels with headless Chrome, colour and print mask` | `assets/3d/labels/make-labels.mjs` |
| 24 | `feat: gusset and back labels: story, facts, roast stamp` | `label.html` (gussets and back, without the nutrition panel) |
| 25 | `feat: render a portrait of each bag` | `render.py` (`job_hero`, `wanted`, `SEEDS`) |
| 26 | `fix: the studio was two stops too bright and blew out the print` | `render.py` (light powers and world strength; the earlier copy has 34, 7, 22, 9 and 0.30) |
| 27 | `feat: render 24 frames of a full turn of each bag` | `render.py` (`job_spin`, skip files that exist; `--force` read with `"--force" in sys.argv`) |
| 28 | `feat: render all five bags in a row` | `render.py` (`job_row`) |
| 29 | `feat: render each bag almost straight on, for narrow screens` | `render.py` (`job_phone`) |
| 30 | `feat: a coffee bean for each of the four species` | `assets/3d/beans.py` (`SPECIES`, `bean_mesh`, `bean_material`) |
| 31 | `feat: render a handful of each species and a bed of mixed beans` | `beans.py` (`scatter`, `job_species`, `job_bed`) |
| 32 | `docs: how the 3D work is built and rendered` | `assets/3d/README.md` |
| 33 | `feat: convert the bag portraits to WebP` | `scripts/images.mjs` (`make`, the hero loop, no feather), `assets/3d/README.md` (step 3, `node scripts/images.mjs`) |
| 34 | `feat: add the five bag portraits` | `public/images/bags/*` |

## Part 4 · Pictures and content, then the shell

| # | Message | Files |
| --- | --- | --- |
| 35 | `fix: fade the floor shadow out before the edge of the frame` | `scripts/images.mjs` (`feather`), `public/images/bags/*` again, `assets/3d/README.md` ("The pictures on the site") |
| 36 | `feat: add the bean pictures` | `scripts/images.mjs` (species and bed), `public/images/beans/*` (the bed's picture waits for 37) |
| 37 | `fix: pack the bed of beans closer, so no tray shows through` | `beans.py` (four layers), `public/images/beans/bed.webp` |
| 38 | `feat: add the row of five` | `scripts/images.mjs` (row), `public/images/row.webp` |
| 39 | `feat: typed coffees, sizes, grinds and prices` | `src/content/coffees.ts` |
| 40 | `feat: five brew methods with their recipes` | `src/content/brew.ts` |
| 41 | `feat: copy for the species, the process and the questions` | `src/content/home.ts` |
| 42 | `feat: format pesos and whole numbers` | `src/lib/format.ts` |
| 43 | `test: the shelf has five coffees, four species and sound prices` | `src/content/coffees.test.ts` |
| 44 | `feat: smooth scrolling with Lenis, on ScrollTrigger's clock` | `src/lib/scroll.ts` |
| 45 | `feat: start scrolling once, and reveal parts as they come into view` | `src/components/Providers.tsx` (without `SavedBag`), `src/styles/reveal.css`, `layout.tsx` |
| 46 | `feat: a skip link, and a js class so nothing hides without script` | `layout.tsx`, `.skip` and `.sr` are already in `base.css` |

## Part 5 · The shell, then the poster

| # | Message | Files |
| --- | --- | --- |
| 47 | `feat: the bar: wordmark, links and the bag count` | `src/components/Bar.tsx` (no colour or hide logic, count fixed at 0), `src/styles/bar.css`, `layout.tsx` |
| 48 | `feat: the bar takes the colours of the field under it` | `Bar.tsx` (`paint`) |
| 49 | `feat: the bar hides on the way down and returns on the way up` | `Bar.tsx` (`hidden`) |
| 50 | `feat: a footer in one quiet line` | `src/components/Foot.tsx`, `src/styles/foot.css`, `layout.tsx` |
| 51 | `feat: page change, a sheet of colour crosses the screen` | `src/lib/transition.ts`, `src/components/TLink.tsx`, `src/styles/sheet.css`, `layout.tsx`; `Bar.tsx` and `Foot.tsx` switch from `Link` to `TLink` |
| 52 | `feat: respect reduced motion everywhere` | `base.css` (the last block) |
| 53 | `feat: plain pages for not found and small notes` | `src/styles/plain.css`, `src/app/not-found.tsx`, `layout.tsx` |
| 54 | `feat: five sheets, one for each coffee, in its own colours` | `src/components/home/Poster.tsx` (markup only, no effect), `src/styles/home/poster.css` (the stacked layout, desktop), `page.tsx` |
| 55 | `feat: pin the poster and wipe from sheet to sheet with the scroll` | `Poster.tsx` (the `story` timeline, clip-path only), `poster.css` (the pinned rules) |
| 56 | `feat: bags rise into each sheet and fall back out of the last` | `Poster.tsx` (the bag tweens) |
| 57 | `feat: the altitude counts down as you scroll` | `Poster.tsx` (`height`, `write`) |
| 58 | `feat: letters rise and the bag settles on arrival` | `Poster.tsx` (`intro`), `poster.css` (hidden starts) |

## Part 6 · The poster, then coffee of the week, four species

| # | Message | Files |
| --- | --- | --- |
| 59 | `feat: the bag leans toward the pointer` | `Poster.tsx` (`quickTo`) |
| 60 | `fix: one sheet's bag and text showed through the next` | `poster.css` (`isolation: isolate`) |
| 61 | `feat: the poster on a phone: title in two lines, button full width` | `poster.css` (the `max-width: 860px` block) |
| 62 | `feat: on a phone the poster uses the straight-on bags` | `scripts/images.mjs` (phone), `public/images/bags/*-phone.webp`, `Poster.tsx` (`picture`), `poster.css` |
| 63 | `feat: add to bag from the poster` | `src/components/cart/AddToBag.tsx` (adds to the store but does not open a drawer yet), `src/store/cart.ts`, `Poster.tsx` |
| 64 | `perf: one screen of scroll for each coffee, and only one sheet alive at a time` | `Poster.tsx` (timing 0.15 / 0.7, the `visibility` sets, `scrub: true`), `poster.css` (500svh, `visibility: hidden`) |
| 65 | `feat: count up the mountain while the first bag loads` | `Poster.tsx` (loader), `poster.css` (`.loader`) |
| 66 | `feat: work out the next roast day in Manila time` | `src/lib/roast.ts` (`nextRoast`, `formatDay`, `formatLeft`) |
| 67 | `test: roast days, including a visitor in another time zone` | `src/lib/roast.test.ts` (without the `weekIndex` tests) |
| 68 | `feat: a shared clock that stays quiet until the page is live` | `src/lib/useNow.ts` |
| 69 | `feat: a wall of beans with one card on it` | `src/components/home/Closeup.tsx` (always the first coffee, no date), `src/styles/home/closeup.css`, `page.tsx` |
| 70 | `feat: the card shows the coffee of this week's roast` | `roast.ts` (`weekIndex`), `roast.test.ts` (the rest), `Closeup.tsx` |

## Part 7 · Coffee of the week, four species, then process and brew

| # | Message | Files |
| --- | --- | --- |
| 71 | `feat: the bean wall drifts and settles with the scroll` | `Closeup.tsx` (the effect) |
| 72 | `feat: one bean of each species, modelled in detail, turning at true scale` | `assets/3d/specimen.py`, `scripts/images.mjs` (the specimen frames), `public/images/specimen/*`, `assets/3d/README.md` (the specimen command and section) |
| 73 | `feat: four species as a specimen plate: bean, ruler, name and figures` | `src/components/home/Species.tsx` (no effect), `src/styles/home/species.css` (the stacked part), `src/content/home.ts` (length, caffeine, grown, share), `page.tsx` |
| 74 | `feat: on a phone each bean turns as it crosses the screen` | `Species.tsx` (the effect: frame loading and the narrow-screen triggers) |
| 75 | `feat: on a wide screen the plate pins and hands each bean to the next at true scale` | `Species.tsx` (the wide-screen part), `species.css` (the pinned part) |
| 76 | `feat: grow, pick, dry, roast: one verb to a screen` | `src/components/home/Process.tsx` (no stage, no effect, verb directly in the article), `src/styles/home/process.css`, `page.tsx` |
| 77 | `fix: the verb ran into the sentence in the corner as its screen left` | `Process.tsx` (`step-track`), `process.css` |
| 78 | `feat: one film from tree to roaster, cut from two open films` | `scripts/film.mjs`, `assets/found/kaffe-ystad-2024.webm`, `assets/found/credits.json`, `public/video/process.mp4`, `public/video/process-sm.mp4`, `public/images/found/process.webp`, `src/content/film.json`, `.gitignore` (`assets/found/film`) |
| 79 | `feat: the scroll plays the film, a chapter for each verb` | `Process.tsx` (the stage and the effect, without the brewer part), `process.css` (the stage) |
| 80 | `feat: credit the films` | `src/content/credits.json`, `src/app/credits/page.tsx`; `Foot.tsx` gains the link |
| 81 | `feat: pick your brewer: a list that opens the recipe` | `src/components/home/Brew.tsx` (list and rows, no picture, no calculator), `src/styles/home/brew.css`, `page.tsx` |
| 82 | `feat: the bag beside the list changes to the coffee for that brewer` | `Brew.tsx` (`brew-frame`), `brew.css` |

## Part 8 · Process and brew, then questions, the close, and the home page whole

| # | Message | Files |
| --- | --- | --- |
| 83 | `feat: a quantity stepper` | `controls.css` (`.stepper`) |
| 84 | `feat: choose your cups and get the dose and the water` | `Brew.tsx` (`cups`), `controls.css` (`.brew-calc`) |
| 85 | `feat: on a phone the row at the middle of the screen lights up and shows its bag; a tap opens it` | `Brew.tsx` (the observer, `active` apart from `open`), `brew.css` (phone block, `data-active`) |
| 86 | `fix: the bag in the brew tile rendered at full size` | `brew.css` (absolute image; the earlier copy centres it with grid) |
| 87 | `feat: the brewer rises over the film's last frame, which sinks back` | `Process.tsx` (the brewer part), `process.css` (`.process-tail`, `.process + .brew`) |
| 88 | `feat: good to know as a stack of cards: one question each, in the coffees' colours` | `src/components/home/FaqStack.tsx` (no effect), `src/styles/home/faq-stack.css`, `page.tsx` |
| 89 | `feat: each card slides over the last, which sinks back, and its bag rises at the edge` | `FaqStack.tsx` (the effect), `faq-stack.css` (`.card-dusk`) |
| 90 | `feat: the roast clock: next roast, time left to order, ship day` | `src/components/home/RoastClock.tsx` |
| 91 | `feat: take the whole hill: all five in a row and one button` | `src/components/home/Closing.tsx`, `src/styles/home/closing.css`, `page.tsx` |
| 92 | `feat: the row slides in as the section arrives` | `Closing.tsx` (the effect) |
| 93 | `feat: headlines rise line by line from behind a mask` | `reveal.css` (`.lines`), `Brew.tsx`, `Closing.tsx` (`data-lines`) |
| 94 | `style: bring the home page down to five type sizes` | `base.css` (`--step-small`, `--step-sub`), `closeup.css`, `faq-stack.css`, `bar.css`, `foot.css` |

## Part 9 · Questions, the close, and the home page whole, then the bag

| # | Message | Files |
| --- | --- | --- |
| 95 | `style: the liberica tile in pink, not cream` | `src/content/home.ts` |
| 96 | `feat: page title and description for search and sharing` | `layout.tsx` (metadata) |
| 97 | `feat: a bag that survives a reload` | `src/store/cart.ts` (persist), `Providers.tsx` (rehydrate in the main effect) |
| 98 | `test: adding, stacking, limits and totals` | `src/store/cart.test.ts` |
| 99 | `feat: the bag drawer slides in over a veil` | `src/components/cart/Drawer.tsx` (lines and close, no totals), `src/styles/drawer.css`, `layout.tsx` |
| 100 | `feat: change quantities and remove lines in the drawer` | `Drawer.tsx` (stepper, remove) |
| 101 | `feat: subtotal, shipping and total` | `Drawer.tsx`, `controls.css` (`.sum`) |
| 102 | `feat: show how far the order is from free shipping` | `Drawer.tsx`, `drawer.css` (`.ship-meter`) |
| 103 | `feat: all five together cost ₱240 less` | `cart.ts` (`setsIn`, `SET_OFF`, `discount`), `Drawer.tsx`, `Closing.tsx` |
| 104 | `test: the set price, and when it does not apply` | `cart.test.ts` ("the whole hill") |
| 105 | `feat: adding a coffee opens the drawer and says so on the button` | `AddToBag.tsx` |
| 106 | `feat: the count in the bar bumps when something is added` | `Bar.tsx` (count from the store, `bump`), `bar.css` |

## Part 10 · The bag, then the shop and a coffee's page

| # | Message | Files |
| --- | --- | --- |
| 107 | `feat: keep focus inside the drawer, close on Escape, hold the page still` | `Drawer.tsx` (keys, focus), `scroll.ts` (`lockScroll`) |
| 108 | `fix: the saved bag was wiped on every reload` | `Providers.tsx` (`SavedBag` first), `Drawer.tsx` (close only if open) |
| 109 | `feat: the bag follows other tabs` | `Providers.tsx` (the `storage` listener) |
| 110 | `fix: the closed veil still covered the page for hit-testing` | `drawer.css` (`visibility`) |
| 111 | `fix: the drawer took no focus with reduced motion, and the bag button's spoken name did not match its text` | `Drawer.tsx` (focus after a moment), `Bar.tsx` |
| 112 | `feat: the shop: a band of colour for each coffee` | `src/app/shop/page.tsx`, `src/components/shop/Bands.tsx` (no effect; the first bag loads first, phones get the small bags), `src/styles/shop/bands.css` |
| 113 | `feat: bags tilt through each band as it scrolls` | `Bands.tsx` (the effect) |
| 114 | `fix: seven-letter names ran off the page` | `bands.css` (`--n`), `Bands.tsx` |
| 115 | `feat: a page for each coffee` | `src/app/coffee/[slug]/page.tsx`, `src/components/shop/CoffeeView.tsx` (stage with the still, head), `src/components/shop/Spin.tsx` (still only), `src/styles/shop/coffee.css` (layout, head, spin) |
| 116 | `feat: choose a size, a grind and how many` | `CoffeeView.tsx` (the form), `coffee.css` (`.buy`, `.chips`, stepper) |
| 117 | `feat: a standing order every two or four weeks, a tenth cheaper` | `cart.ts` (`plans`, `unitPrice`, `planLabel`), `AddToBag.tsx`, `CoffeeView.tsx`, `Drawer.tsx` |
| 118 | `test: standing-order prices and lines` | `cart.test.ts` ("standing orders") |

## Part 11 · The shop and a coffee's page, then the turning bag and the label's small print

| # | Message | Files |
| --- | --- | --- |
| 119 | `fix: a click on an option could land on its label, not the control` | `coffee.css` (`.chip input`) |
| 120 | `feat: body, acidity, sweetness and roast as bars` | `CoffeeView.tsx`, `coffee.css` (`.taste`) |
| 121 | `feat: where it comes from, and the facts` | `CoffeeView.tsx`, `coffee.css` (`.facts`, `.coffee-story`) |
| 122 | `feat: the best way to brew it, with the cups calculator` | `CoffeeView.tsx`, `coffee.css` (`.recipe`) |
| 123 | `feat: a link on to the next coffee down the mountain` | `CoffeeView.tsx`, `coffee.css` (`.next`) |
| 124 | `feat: the poster and the brew guide link to each coffee's page` | `Poster.tsx`, `Brew.tsx`, `Closeup.tsx` (`TLink`s) |
| 125 | `feat: add the turn frames` | `scripts/images.mjs` (spin loop), `public/images/spin/*` |
| 126 | `feat: drag the bag to turn it` | `Spin.tsx` (frames, canvas, pointer) |
| 127 | `feat: turn the bag with the arrow keys` | `Spin.tsx` (`keys`, label) |
| 128 | `feat: the bag turns once as you read down its page` | `Spin.tsx` (`ScrollTrigger`) |
| 129 | `feat: sharper turn frames, 720 by 1080` | `scripts/images.mjs` (prefers `renders-hi`), `public/images/spin/*`, `Spin.tsx` (canvas size) |
| 130 | `feat: caffeine for each coffee` | `coffees.json`, `coffees.ts` |

## Part 12 · The turning bag and the label's small print, then checkout

| # | Message | Files |
| --- | --- | --- |
| 131 | `feat: a nutrition panel on the back of every bag` | `label.html` (`.nf`, the `.cols` grid with a 470 px column, one-column `.facts`), `assets/3d/README.md` ("a nutrition panel"); the turn frames already show it |
| 132 | `feat: nutrition facts on each coffee's page` | `CoffeeView.tsx`, `coffee.css` (`.nutrition`) |
| 133 | `feat: the species' beans and a band of beans on each coffee's page` | `CoffeeView.tsx`, `coffee.css` (`.origin`, `.coffee-band`) |
| 134 | `feat: a coffee's page arrives: the bag rises in and the words follow` | `CoffeeView.tsx` (the effect) |
| 135 | `feat: between pages of one colour the field holds and only the content changes` | `transition.ts` |
| 136 | `fix: the page sheet stopped below the screen, so the next page showed before it was covered` | `transition.ts` (`y: 0` in `leave`) |
| 137 | `feat: each coffee's page on a phone` | `coffee.css` (phone block) |
| 138 | `fix: the row of five was cut at both ends` | `render.py` (the finished file: lens 90, 2400 × 900, and `--frames` default 32), `public/images/row.webp`, `Closing.tsx`, `closing.css` (full width) |
| 139 | `feat: the rules of an order` | `src/lib/checkout.ts` (schema, `validate`) |
| 140 | `test: good orders pass and each wrong field gets one plain message` | `src/lib/checkout.test.ts` (without the `orderId` test) |
| 141 | `feat: the checkout form` | `src/app/checkout/page.tsx` (fields, no submit handling), `src/styles/shop/checkout.css` |
| 142 | `feat: the order beside the form` | `checkout/page.tsx` (`aside`) |

## Part 13 · Checkout, then polish

| # | Message | Files |
| --- | --- | --- |
| 143 | `feat: show what is wrong under each field and move to the first` | `checkout/page.tsx` (`submit`, errors) |
| 144 | `feat: say plainly that nothing is charged, and offer no card form` | `checkout/page.tsx` (note, payment choice), `checkout.css` |
| 145 | `feat: an order number, and the order kept for this tab` | `checkout.ts` (`orderId`, `Order`), `checkout.test.ts`, `checkout/page.tsx` |
| 146 | `feat: the order is in` | `src/app/checkout/done/page.tsx`, `src/styles/shop/done.css` |
| 147 | `feat: one summary for checkout, the confirmation and past orders` | `src/components/shop/Summary.tsx`, `checkout/page.tsx`, `checkout/done/page.tsx` |
| 148 | `feat: orders are kept in the browser and open by their number` | `src/lib/orders.ts`, `checkout.ts`, `checkout/page.tsx`, `checkout/done/page.tsx` |
| 149 | `feat: a page of your past orders` | `src/app/orders/page.tsx`, `done.css` (`.orders`), `Foot.tsx` |
| 150 | `feat: an empty bag at checkout points back to the shop` | `checkout/page.tsx` |
| 151 | `fix: one message for a wrong mobile number, not the library's` | `checkout.ts` (a single pattern) |
| 152 | `fix: read the clock and saved order as outside stores, not in effects` | `RoastClock.tsx`, `Closeup.tsx`, `checkout/done/page.tsx` (the earlier copies set state in an effect) |
| 153 | `style: square controls drawn with borders, not inset shadows` | `controls.css`, `coffee.css` |

## Part 14 · Polish

| # | Message | Files |
| --- | --- | --- |
| 154 | `fix: on a phone the plate names ran off the page` | `species.css` (the stacked `.plate-name` size) |
| 155 | `fix: on a phone the coffee's name sat on the bag` | `poster.css` |
| 156 | `feat: the next link says so when it loops back to the top` | `CoffeeView.tsx` |
| 157 | `feat: a roasted bean for a pointer and a thin scrollbar, both in the colours of the field under them` | `src/components/Cursor.tsx`, `src/styles/cursor.css`, `src/components/Scrollbar.tsx`, `src/styles/scrollbar.css`, `src/lib/field.ts`, `scroll.ts` (`scrollToY`), `layout.tsx`, `data-cursor` in `Spin.tsx`, `Bands.tsx`, `Closeup.tsx`, `CoffeeView.tsx`; `data-ink` on the note, `data-field` on the drawer, and clipped species grounds out of hit-testing (`Species.tsx`, `species.css`) |
| 158 | `feat: LinkedIn in the footer` | `Foot.tsx` |
| 159 | `chore: let plain images and apostrophes through the linter` | `eslint.config.mjs` |
| 160 | `test: buy a coffee end to end, in Chrome on desktop and phone` | `playwright.config.ts`, `e2e/shop.spec.ts`, `e2e/faq.spec.ts`, `package.json`, `tsconfig.json`, `.gitignore`, `.vercelignore` |
| 161 | `test: no serious accessibility problems on any page` | `e2e/a11y.spec.ts` |
| 162 | `feat: a sharing picture` | `scripts/images.mjs`, `public/og.jpg`, `layout.tsx` |
| 163 | `feat: say it is a portfolio project: a card that rises once a visit and leaves after five seconds or at the ×` | `src/components/Notice.tsx`, `src/styles/notice.css`, `layout.tsx`, `e2e/notice.spec.ts`, the `beforeEach` in `e2e/shop.spec.ts`, `e2e/faq.spec.ts` and `e2e/a11y.spec.ts` |
| 164 | `docs: the full README` | `README.md` |
| 165 | `docs: keep the commit plan with the project` | `docs/commit-plan.md` |

---

## Not in git

`node_modules`, `.next`, `assets/3d/out` (labels and raw renders, rebuilt by script), `assets/found/film` (the film's cut shots, fetched again by `scripts/film.mjs`), and working folders (`.taste-skill`, `.claude`).
