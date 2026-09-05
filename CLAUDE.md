# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this repository is

A **pixel-perfect clone of https://nutdesign.vn**, rebuilt as a Next.js 16 App Router app. The
original is a Vue 3 + Quasar 2 + Swiper 11 SPA whose page content comes from a public JSON CMS API.
This is not a greenfield site: almost every decision here exists to reproduce the original's output
byte for byte, and "improving" the markup or styling is usually a regression.

Read `docs/research/nutdesign-vn-5bc309da/` before changing anything visual — `OUTPUT_PLAN.md`
(scope and route mapping), `PAGE_TOPOLOGY.md` (which CMS blocks build which page), `BEHAVIORS.md`
(exact triggers/timings for every interaction), `VISUAL_QA.md` (what was verified and the traps that
were already hit once).

## Commands

```bash
npm run dev        # dev server on :3000
npm run build      # production build; also runs the TypeScript check
npx tsc --noEmit   # types only, much faster than a build
npm run lint       # eslint (flat config, next/core-web-vitals + next/typescript)
```

There is no test framework. Verification is: `tsc` + `lint` + `build` clean, plus the geometry diff
described under "How to verify a change" below.

## The one rule that governs the whole codebase

The original site's stylesheets are vendored **verbatim** into `src/styles/` and imported globally
from `src/app/globals.css`:

- `site.css` — the original 622 KB bundle: Quasar 2 base + Swiper's CSS + animate keyframes + every
  component's scoped rules
- `layout.css` — the original header/footer scoped rules
- `dynamic-page.css`

Because of that:

- **Never write new CSS** (no CSS modules, no styled-jsx, no utility classes of your own). If
  something looks wrong, the markup is wrong, not the stylesheet.
- **Never import Swiper's CSS** (`swiper/css`, …) — it is already inside `site.css`.
- Components must emit the original class names **and the original `data-v-********` scope
  attribute**, because the vendored rules select on them:
  ```tsx
  const V = "data-v-618820db";
  <section {...{ [V]: "" }} className="block-intro">
  ```
  Several scoped rules are *deep* selectors (`[data-v-25c260f5] .swiper-button-next`), so the
  attribute must also land on `<Swiper>` roots, slides and external pagination nodes — not just the
  section wrapper.
- **Tailwind is deliberately absent.** It was installed by `create-next-app` and then removed
  (along with `postcss.config.mjs`) because its preflight fights Quasar's reset. Do not reintroduce it.

## How a page is assembled

```
src/app/<slug>/page.tsx      3-line wrapper: <CategoryPage slug="…" /> + categoryMetadata("…")
  └─ CategoryPage            looks the slug up in the CMS snapshot
      └─ DynamicRenderer     maps each body block { name, props } to a section component
          └─ sections/*.tsx  one file per original Vue component
```

Every route is an explicit `page.tsx` (no dynamic segments) so each cloned pathname matches the
source URL exactly. `src/app/layout.tsx` wraps everything in `MainLayout`, which is the port of the
original's Quasar `QLayout` (header + page container + footer + floating buttons + mobile bottom bar).

Content lives in `src/data/` as a snapshot of the live CMS API, read through `src/lib/content.ts`:

| File | Source endpoint |
|---|---|
| `categories.json` | `/api/public/category` — 17 categories, each with a `body: {name, props}[]` |
| `posts.json` | `/api/public/service/detail?id=…` — card fields for 77 posts |
| `contact.json` | `/api/public/contact-info` |

`resolveItems()` in `content.ts` is the port of the original's `loadByIds`: list blocks reference
items as `"post-79"` / `"cat-9"` strings and it resolves them, in order, against those files. The
clone makes **no** network calls to nutdesign.vn.

Assets keep their original paths (`public/files/…`, `public/assets/…`) so CMS-authored HTML
fragments, which embed raw `/files/…` URLs, need no rewriting.

## Ported framework pieces

These exist so section components can be written the way the Vue source reads. Import them; do not
reimplement or bypass them.

- `components/site/quasar/` — markup-compatible ports of `QBtn`, `QImg`, `QIcon`, `QInput`,
  `QPagination`. They reproduce Quasar's computed class strings (e.g. QBtn's
  `q-btn--unelevated q-btn--rectangle q-btn--rounded …` and its `q-focus-helper` / `q-btn__content`
  spans), which is what the vendored CSS targets.
- `components/site/IntersectAnimate.tsx` — `useIntersectAnimate(animation, delay?, threshold?)`,
  the exact port of the original's `v-intersect-animate` directive: it adds a bare `fadeInUp` /
  `fadeInLeft` / `fadeInRight` class once, on first intersection. Elements are fully visible before
  it fires, as on the original.
- `lib/screen.ts` — `useScreen()` is the port of Quasar's `$q.screen` (`ltSm` < 600, `ltMd` < 1024,
  `gtSm` ≥ 600). It renders the **desktop** branch on the server and on the first client render, so
  keep SSR-visible markup on that branch to avoid hydration mismatches.
- `lib/link.ts` — `normalizedLink()` (the original's URL helper) and `categoryHref()`, which is the
  single place that maps the `home` slug to `/`.
- `layout/useVueTransition.ts` — reproduces Vue `<Transition>`'s class choreography so ported
  components can use the site's own `*-enter-active` / `*-leave-to` CSS.

## Layout invariants that look like bugs but are not

- `MainLayout` writes the two inline styles Quasar writes (`min-height` on `.q-layout`,
  `padding-top` on `.q-page-container`). The desktop offset is **112px, not the header's real
  120px** — every nutdesign.vn page ships 112px because Quasar samples the header before
  `MainLayout-*.css` raises the nav links. Changing it to 120 shifts every page down by 8px.
- `QImg` renders a filler `<div>` whose `padding-bottom` encodes the aspect ratio; that spacer is
  what gives QImg height, since the real `<img>` is `absolute-full`. It starts at Quasar's
  `initialRatio` default (`1.7778`) and switches to the image's natural ratio on load. Remove it and
  every image card collapses.
- Anything that sets state from a `ResizeObserver`/`resize` handler must bail out when the value is
  unchanged. `MainLayout` observes an element whose size depends on its own state; an unconditional
  `setState` re-renders continuously and **restarts every CSS scroll-reveal animation beneath it**,
  which shows up as sections stuck at opacity 0.
- Some faithfulness quirks are intentional and documented in the component's doc comment — e.g.
  `StrengthsSection` renders its summary as HTML in the mobile-swiper branch and as plain text in
  the grid branch, because the original does; `minHeight` is only suffixed with `px` for numbers, so
  a CMS-supplied string is silently dropped, as on the original. Don't "fix" these.

## Porting or fixing a section component

The authoritative source for every component is kept in the repo:

- `docs/research/nutdesign-vn-5bc309da/source/vue/<Name>.js` — the original's **compiled render
  function**, lifted from the site's bundle. Ground truth for DOM structure, class names,
  conditional branches and prop defaults. (`index-bundle.js` is the full bundle if you need more
  context; `_MainLayout.js` covers header/footer/floating buttons.)
- `docs/research/nutdesign-vn-5bc309da/source/css/data-v-*.css` — that component's scoped rules,
  split out of `site.css`, so you can see the exact contract the markup must satisfy.
- `docs/research/nutdesign-vn-5bc309da/components/<Name>.spec.md` — the two above plus every real
  CMS payload the component receives, and its scope id.

Minified render-function aliases you will meet in those files: `N`/`e` = createElementVNode,
`G`/`h` = openBlock+createElementBlock, `be`/`$` = normalizeClass, `nt`/`Y` = normalizeStyle,
`Ee`/`F` = toDisplayString, `Xe`/`L` = renderList, `Oe`/`H` = the `v-if` else branch,
`ct` = QBtn, `wt` = QImg, `St`/`z` = QIcon, `io` = QPagination, `Jr`/`Zr` = Swiper/SwiperSlide,
`pe` = the `defaultNoImage` placeholder. A component's scope id is the
`De(X, [["__scopeId","data-v-…"]])` call right after its `__name:"…"` object — trust that over any
table, and note that a few components (`MapSection`, `SpaceSection`, `ProjectFilter`) genuinely have none.

## How to verify a change

Compare against the live site numerically, not by eye — run the same snippet in a tab on
`localhost:3000` and one on `nutdesign.vn` and diff the output:

```js
const cp = document.querySelector('.content-page');
JSON.stringify({
  total: document.documentElement.scrollHeight,
  sections: [...cp.children].map(s => [Math.round(s.getBoundingClientRect().top + scrollY),
                                       Math.round(s.getBoundingClientRect().height)]),
  footer: Math.round(document.querySelector('footer').getBoundingClientRect().top + scrollY),
});
```

All seven requested pages currently match exactly. For responsive checks, note that window resizing
may be ignored by the browser profile; a throwaway page in `public/` holding a 390px-wide `<iframe
src="/">` gives a real mobile viewport (delete it afterwards).

## Scope boundaries

Cloned: the 7 requested routes (`/`, `/du-an`, `/dich-vu`, `/video`, `/gioi-thieu`, `/tin-tuc`,
`/lien-he`) plus the 10 sub-category routes the header dropdown links to, and a port of the
original's 404 view.

Not cloned: project and news **detail** pages (their galleries are ~3,000 further images). Card
links to them land on the 404 page. Contact/booking forms are client-only — the original's
`/public/contact` endpoint is not called.

Per the user's explicit request, **both the logo and the "TRANG CHỦ" menu entry link to `/`**, the
cloned homepage. On nutdesign.vn "TRANG CHỦ" points at `/home` instead.
