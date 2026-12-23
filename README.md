# Wako Beans

**Five Philippine coffees, from 1,800 metres down to 310, covering all four coffee species.**
A scroll-driven concept coffee shop, with bags and beans modelled in Blender, a film that plays as you scroll, and a shop that works from the bag to the order confirmation.

**Live: [wako-beans.vercel.app](https://wako-beans.vercel.app)**

[![Status](https://img.shields.io/badge/status-live-0f3d30?style=for-the-badge)](https://wako-beans.vercel.app)
![Portfolio project](https://img.shields.io/badge/portfolio-concept%20project-9c1220?style=for-the-badge)

### Built with

**Framework**

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-149ECA?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript_5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_24-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![CSS](https://img.shields.io/badge/Plain_CSS-663399?style=for-the-badge&logo=css&logoColor=white)

**Motion**

![GSAP](https://img.shields.io/badge/GSAP_3_+_ScrollTrigger-0AE448?style=for-the-badge&logo=greensock&logoColor=black)
![Lenis](https://img.shields.io/badge/Lenis_smooth_scroll-1E1C1B?style=for-the-badge)
![Web Animations API](https://img.shields.io/badge/Web_Animations_API-E34F26?style=for-the-badge&logo=html5&logoColor=white)

**State and data**

![Zustand](https://img.shields.io/badge/Zustand_5-443E38?style=for-the-badge)
![Zod](https://img.shields.io/badge/Zod_4-3E67B1?style=for-the-badge&logo=zod&logoColor=white)

**3D, film and images**

![Blender](https://img.shields.io/badge/Blender_5.2_Cycles-E87D0D?style=for-the-badge&logo=blender&logoColor=white)
![Python](https://img.shields.io/badge/Python_%28bpy%29-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Headless Chrome](https://img.shields.io/badge/Headless_Chrome-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![FFmpeg](https://img.shields.io/badge/FFmpeg-007808?style=for-the-badge&logo=ffmpeg&logoColor=white)
![sharp](https://img.shields.io/badge/sharp-99CC00?style=for-the-badge&logo=sharp&logoColor=black)

**Testing and quality**

![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge)
![axe-core](https://img.shields.io/badge/axe--core_a11y-663399?style=for-the-badge)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)
![Lighthouse](https://img.shields.io/badge/Lighthouse-100-0F3D30?style=for-the-badge&logo=lighthouse&logoColor=white)

> **This is a portfolio project.** Wako Beans is not a real company. The shop works end to end so you can try it, but nothing is charged and no coffee ships. It is the sibling of [Wako Matcha](https://wako-matcha.vercel.app/), with a design of its own.

---

## What it is

The Philippines is one of the few countries that grows all four coffee species (Arabica, Robusta, Excelsa and Liberica), on farms that run from the sea up to nearly two thousand metres. Wako Beans turns that into a page you walk down: the highest farm comes first, the altitude counts down as you scroll, and every bag carries an altitude column, so the five bags in a row read as a chart of the mountain.

The project has three aims:

1. **Motion with a reason.** Every animation carries something about the coffee: the descent, the true sizes of the beans, the path from tree to roaster, the weekly roast.
2. **Real 3D, made by script.** No stock mock-ups. The bags and beans are built from numbers in Python, rendered in Blender's Cycles renderer, and carry labels printed from the same data the site uses.
3. **A shop that works.** A real bag and checkout flow, checked by tests, accessible, and fast.

| Coffee | Species | Grown at | From |
| --- | --- | --- | --- |
| Atok | Arabica | 1,800 m | Atok, Benguet |
| Apo | Arabica | 1,500 m | Mount Apo, Davao del Sur |
| Kulaman | Robusta | 900 m | Kulaman, Sultan Kudarat |
| Amadeo | Excelsa | 480 m | Amadeo, Cavite |
| Lipa | Liberica | 310 m | Lipa, Batangas |

## What's on the page

**The home page, top to bottom**

- **A pinned poster.** A loading screen climbs to 1,800 m, then the title holds still while five sheets of colour rise over one another, one coffee to a screen, the altitude counting down to 310. The bag leans toward the pointer.
- **A wall of beans.** A bed of all four species, with the coffee of this week's roast pinned to it.
- **Four species as a specimen plate.** One bean of each species, modelled in detail, turns as you scroll over a millimetre ruler. At each change it scales to the next species' real size while the background, the name and the figures (caffeine, altitude, share of the world's coffee) change with it.
- **Grow, pick, dry, roast.** A 26-second film from tree to roaster plays as you scroll, a chapter for each verb, while the verb holds the centre of its screen. Then the brew guide rises over the last frame.
- **Pick your brewer.** Choose a brewer and the bag beside it changes to the coffee for it. A cups stepper works out the dose and the water.
- **Good to know.** Six questions on a stack of cards in the coffees' colours. Each card slides over the last, and that coffee's bag rises at its edge.
- **Take the whole hill.** All five bags in a row, with a set price and a live roast clock.

**The shop**

- A band of colour for each coffee, and a page for each one, with a bag you can drag round: 24 rendered frames of a full turn.
- Sizes (250 g, 500 g, 1 kg), grinds for each brewer, and standing orders every two or four weeks at 10% off.
- A bag that survives a reload and follows other tabs, ₱240 off when all five are bought together, and free shipping from ₱1,500.
- A checkout form that says what's wrong under each field, a confirmation page, and a page of past orders, all kept in the browser.

**Throughout**

- **A live roast clock.** Wako roasts every Tuesday, Manila time. The site works out the next roast, how long orders stay open and the ship day on the visitor's own clock.
- **Page changes:** a sheet of colour covers the old page before the next one loads, then lifts.
- **A roasted-bean pointer** in the colour of the section under it, and a thin scrollbar in the same colours.
- **A portfolio note** that rises once a visit and leaves after five seconds, or when you close it.

## How it's built

| Part | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, every page prerendered), React 19, TypeScript |
| Motion | GSAP 3 with ScrollTrigger (pinning, scrubbing, timelines), Lenis smooth scrolling, the Web Animations API |
| State and rules | Zustand (the bag, saved to `localStorage`), Zod (checkout rules) |
| Styling | Plain CSS, one file per feature; two typefaces (Unbounded and Onest); square corners, flat colour, no gradients or shadows |
| 3D | Blender 5.2, Cycles, Python scripts; labels printed from HTML with headless Chrome |
| Film and images | FFmpeg (cutting, cropping, grading, joining), sharp (WebP conversion) |
| Tests | Vitest (unit), Playwright in Chrome on desktop and phone (end to end), axe-core (accessibility) |

### The 3D work

Everything in `assets/3d` is built by script, so every render can be made again from nothing; no `.blend` file is kept.

- **The bag** (`wako_bag.py`) is a loft of 258 cross-sections of 252 points each: a flat-bottom pouch whose folds, dents, creases, zipper ridge, crimped seal and one-way valve are all computed. Each coffee has its own seed, so each bag has its own wrinkles.
- **The labels** (`labels/label.html`) are one HTML page per bag, read from `src/content/coffees.json`, so the bag and the site can never disagree. The back carries the story, the facts and a nutrition panel. Headless Chrome prints each label as a colour image and a print mask.
- **The specimen beans** (`specimen.py`) are about 36,000 faces each: a crease whose lip folds over, fine lengthwise wrinkles, silverskin caught in the crease. They're rendered by an orthographic camera with a 21 mm frame, so all four keep their true sizes against one another.

### The film

`scripts/film.mjs` cuts eleven shots from two openly licensed films, crops them clear of logos, grades them to one look, and joins them with short dissolves. It writes the chapter timings to `src/content/film.json`. The film is encoded with a keyframe every six frames, so it can be scrubbed smoothly by the scroll.

### Accessibility and fallbacks

- Every animation has a still version for `prefers-reduced-motion`, and the page reads in full with JavaScript off.
- The bean pointer and the custom scrollbar are mouse-only. Touch screens keep the system ones, and text fields get the normal text cursor.
- Every page is scanned with axe in the end-to-end tests.

## Checks

| Check | Result |
| --- | --- |
| Lighthouse, desktop (live site, 23 December 2026) | Performance 100 · Accessibility 100 · Best practices 100 · SEO 100 |
| Lighthouse, phone (live site, 23 December 2026) | Performance 100 · Accessibility 100 · Best practices 100 · SEO 100 |
| Scrolling the whole home page (local production build) | no frames over 33 ms on desktop; layout shift 0.0001 |
| Unit tests (Vitest) | prices, discounts, standing orders, roast days, order rules |
| End to end (Playwright) | buying a coffee, the saved bag, set prices, standing orders, the Q&A, the portfolio note, a 404, and an accessibility scan of every page, on desktop and phone |

## Run it

Node 24.

```sh
npm install
npm run dev          # http://localhost:3000
npm run build        # every page is prerendered
npm start            # serve the build
npm test             # unit tests (Vitest)
npm run test:e2e     # end to end and accessibility (Playwright, after a build)
npm run lint
npm run typecheck
```

Rebuilding the pictures and the film (not needed to run the site; their output is committed):

```sh
node assets/3d/labels/make-labels.mjs                                     # print the bag labels
blender -b --factory-startup -P assets/3d/render.py   -- --job hero      # bag renders (see assets/3d/README.md)
blender -b --factory-startup -P assets/3d/specimen.py -- --job turn      # the four turning beans
npm run images                                                            # renders to WebP
node scripts/film.mjs                                                     # the farm film
```

## Project layout

| Part | Where |
| --- | --- |
| Pages (App Router) | `src/app` |
| Home sections | `src/components/home` |
| Shop, product page, turning bag | `src/components/shop` |
| Bag drawer and add-to-bag | `src/components/cart`, `src/store/cart.ts` |
| Pointer, scrollbar, portfolio note | `src/components` |
| Coffees, brew methods, copy, film timings | `src/content` |
| Roast day, checkout rules, scroll, page change | `src/lib` |
| Styles, one file per feature | `src/styles` |
| Blender scripts and label artwork | `assets/3d` |
| Render conversion, the farm film | `scripts` |
| Unit tests | next to their code, `*.test.ts` |
| End-to-end tests | `e2e` |

## Status

Complete and live at [wako-beans.vercel.app](https://wako-beans.vercel.app), hosted on Vercel.

The Lighthouse scores are from one run each on the home page, the shop and the Atok page.

## Credits

- **Bags and beans:** modelled and rendered in Blender for this project.
- **The farm film** is cut from [The bean that could save coffee from climate change](https://commons.wikimedia.org/wiki/File:The_bean_that_could_save_coffee_from_climate_change.webm) by Context (Thomson Reuters Foundation), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), and [Kaffe - Ystad-2024](https://commons.wikimedia.org/wiki/File:Kaffe_-_Ystad-2024.ogg) by Jonn Leffmann, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), both via Wikimedia Commons. The edited film is shared under CC BY-SA 4.0. Credits are also on the site's `/credits` page and in `assets/found/credits.json`.
- **Sample content:** the farm details, tasting notes, prices, nutrition panel and species figures are written for the concept. The places and the four species are real, and the altitudes are typical of each place.

---

Designed and built by **Sean Rhani Dela Cruz**: [LinkedIn](https://www.linkedin.com/in/sean-rhani-dela-cruz-834573334) · [GitHub](https://github.com/SeanRDC) · sibling project [Wako Matcha](https://wako-matcha.vercel.app/)
