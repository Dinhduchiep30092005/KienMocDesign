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
  something looks wrong, the markup is wrong, not the stylesheet. The one exception is `/admin`,
  which is not part of the clone: it owns `src/app/admin/admin.css` and deliberately loads *none*
  of the vendored stylesheets (see "The admin" below). Nothing under `src/app/(site)` or
  `src/components/site` gets an exception.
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
src/app/(site)/<slug>/page.tsx   4-line wrapper: <CategoryPage slug="…" /> + generateMetadata()
  └─ CategoryPage                looks the slug up in the CMS snapshot (async)
      └─ DynamicRenderer         maps each body block { name, props } to a section component
          └─ sections/*.tsx      one file per original Vue component
```

Every route is an explicit `page.tsx` (no dynamic segments) so each cloned pathname matches the
source URL exactly. The clone lives in a `(site)` route group, which contributes no path segment:
`src/app/(site)/layout.tsx` imports `globals.css` and wraps everything in `MainLayout` — the port of
the original's Quasar `QLayout` (header + page container + footer + floating buttons + mobile bottom
bar). `src/app/layout.tsx` above it owns only `<html>`/`<body>`, so `/admin` inherits neither the
site chrome nor the vendored CSS. `src/app/not-found.tsx` sits outside the group (that is where Next
looks for the handler of an unmatched URL) and therefore pulls in the stylesheet and chrome itself.

Content lives in `src/data/` as a snapshot of the live CMS API, read **at runtime** through
`src/lib/content-store.ts`:

| File | Source endpoint |
|---|---|
| `categories.json` | `/api/public/category` — 17 categories, each with a `body: {name, props}[]` |
| `posts.json` | `/api/public/service/detail?id=…` — card fields for 77 posts |
| `contact.json` | `/api/public/contact-info` |

`content-store.ts` reads those three files with `fs` and caches the result against their
mtime+size, so an edit is picked up without a restart. `src/lib/content.ts` is what is left over:
constants plus `resolveItems()`, the port of the original's `loadByIds` (list blocks reference items
as `"post-79"` / `"cat-9"` strings and it resolves them, in order). It must stay free of `node:`
imports — half the section components are `"use client"` and import from it. Those client
components (`Header`'s menu, `Footer`, `ProjectFilter`, the three list blocks) get their data from
`ContentProvider`, which `(site)/layout.tsx` fills; they must never import the JSON directly again,
or their copy freezes at build time. The clone makes **no** network calls to nutdesign.vn.

Public routes are still statically prerendered — `fs` reads are not `fetch`, so Next prerenders them
and serves the built HTML until something revalidates. That is what `POST /api/admin/revalidate`
does. Keep every filesystem path built from a literal `<cwd>/src/data` prefix: given a path it
cannot resolve statically, Turbopack stops tracing and copies the whole project — `public/files` is
93 MB — into the server output.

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

## The admin

`/admin` is a CMS for the JSON snapshot, not part of the clone. It is built task by task from
`docs/design-page-admin/` — read the numbered file for the task you are on. Tasks 00 (foundation),
01 (pages/posts tables), 02 (media library), 03 (block schemas + field renderer), 04 (block list
+ live preview + click-to-select) and 05 (save/validate/git/publish) are done; Tasks 06-07 are not.

- **`src/lib/blockSchemas.ts` describes every block's editable props** — one entry per section
  component, each field carrying its type, whether it is required, and the constraints the server's
  zod layer re-checks before every write. The inventory it was built from, with a per-field count of how
  often each prop appears in the real CMS data, is `docs/design-page-admin/03-block-field-inventory.md`;
  `node scripts/check-block-schemas.mjs` re-verifies it against `categories.json` and fails on any
  prop no schema describes. A field's `emit` is not decoration: `perPage` really is the string `"12"`
  in `ListProject` and the number `4` in `NewsList`, and normalising them to one type would move the
  cloned pages off the original's data.
- **Props with no input are preserved, not dropped.** `fontSizeTitle` (declared by no Vue component,
  so the original ignores it) and the `childName: {__key}` the CMS attaches to each image have no
  field in the schema, so every writer in the editor spreads the old object before setting one key.
  Rebuilding an object from the schema's fields alone is what would silently delete them.
- **The live preview is its own route, `/preview/[slug]`, not `?preview=1` on the real page.** A page
  that reads `searchParams` turns dynamic, and the 17 public routes are prerendered on purpose;
  trading that away for an admin-only flag is the wrong price. The route sits inside the `(site)`
  group so the preview gets the vendored CSS, the real header/footer and the 112px offset — what you
  see is what ships — and `proxy.ts` gates `/preview/:path*` alongside `/admin`, because it renders
  unpublished content.
- **The editor never re-fetches the preview.** It posts the current `body[]` into the iframe
  (`src/lib/preview-protocol.ts`), debounced 300ms, and the iframe re-renders from memory: measured
  end to end at ~340ms, of which the render itself is ~2ms. Both ends check `event.origin` and run
  the payload through `parseEditorMessage`, which rebuilds a clean `BodyBlock[]` rather than trusting
  what arrived — `message` is a channel any page can post into.
- **Click-to-select adds no DOM.** `preview-annotate.ts` matches each schema field to the element
  already showing its value (an `img` whose `src` equals the path, the element whose `innerHTML`
  equals the richtext) and sets `data-block-id` / `data-field-key` on it. No wrapper, no
  `display: contents`, so the preview is pixel-identical to the real page; hover uses `outline`, not
  `border`, for the same reason. Block index maps to `.content-page`'s child index because each
  section renders exactly one root element. None of this code is on the public render path.
- **`hidden` on a block is ours, not the CMS's.** `DynamicRenderer` skips hidden blocks so "Ẩn" does
  not mean "delete and rebuild later". No block in the current data carries it, and the prerendered
  markup of all 19 pages is byte-identical before and after Task 04 — worth re-checking the same way
  (strip `<script>`/`<link>`, hash the rest) after any change to the render path.

- **Nothing reaches a data file without passing `parseBody`** (`src/lib/block-zod.ts`). It is two
  layers on purpose: zod maps each `FieldSchema["type"]` 1-1 to a zod type and answers only "is this
  the right shape to write as JSON", then `superRefine` calls Task 03's own `validateBlock` for every
  constraint. The constraints are deliberately *not* restated as zod rules — one copy of a rule that
  everyone edits beats two copies that drift. Two shapes in the real data drive the type layer and
  look like slack but are not: every field is `nullable` (`StrengthsSection.items[].slug` is `null`
  on the live site) and `props` is a `looseObject` (dropping unknown keys would delete
  `fontSizeTitle` and each image's `childName` on the first save). `npm run check:save` runs all 17
  pages through the schema and fails if the output differs from the input by one key.
- **Drafts live in `src/data/drafts.json`, never in `categories.json`.** A `draftBody` key would
  double the file and bury every real diff, and — the part that matters — the public page reads
  `category.body`, so "saving a draft cannot change the live site" is structural rather than
  something to remember to check. `/preview/[slug]` and the editor both open
  `workingBody(published, draft)`; publishing copies the draft into `categories.json`,
  `revalidatePath`s, and pushes the outgoing content into `src/data/history/<slug>.json` (5 versions)
  first. "Khôi phục" restores into the *draft*, not straight to production: a version from last week
  may reference images since deleted, so it is re-validated and reviewed in the preview before it
  goes live.
- **Every write ends with a git commit on the server** (`src/lib/git-commit.ts`), because
  `fs.writeFile` has no history and the next deploy would check the repo out over the editor's work.
  It commits by explicit pathspec (`git commit -- <paths>`), never the index, so an admin save cannot
  sweep up whatever else is dirty in the server's working tree, and it *never throws*: by then the
  file is written and the page is correct, so "not a git repo" or a failed push comes back as a
  reason string on screen rather than as a failed save. `git push` is opt-in via `ADMIN_GIT_PUSH=1`.
  `src/data/admin-log.jsonl` answers "who changed what, when" in one line per action, and rides in
  the same commit as the change it describes.
- **Writes go through `writeContentFile`** in `content-store.ts`, which serialises each file in its
  own original style — one-space indent for `categories.json`/`posts.json`, minified with a
  trailing newline for `contact.json` — and renames a temp file over the target so a reader never
  catches a half-written file. Using the wrong indent rewrites all 1200 lines and buries the edit.
- **Every write endpoint whitelists its fields** and rejects an unknown one with 400 rather than
  ignoring it. `body` is deliberately not writable from the pages PATCH — that PATCH has no way to
  check a block array; it is writable only through `pages/[slug]/draft` and `pages/[slug]/publish`,
  which run `parseBody` first. Passing the validator is the condition for `body` being writable at all.
- **`next start` does not serve `public/` files added after the build.** It answers a freshly
  uploaded image with the 404 page, which would break every upload until the next deploy. The
  catch-all `src/app/files/[...path]/route.ts` covers exactly that gap: Next checks `public/` before
  the router, so the 121 original images keep the static fast path and never reach the handler, and
  only uploads are served by it — until the next build promotes them to the static path too. Do not
  "simplify" this away; the probe that found it is a one-line `curl` of a file copied in while the
  server runs.
- **Deleting media is reference-checked** against the raw JSON *text* of all three content files,
  not against the parsed structure: several blocks carry CMS-authored HTML with `<img src="/files/…">`
  inside a string, and a structural walk would call those images unused. A referenced image needs an
  explicit `?force=1` to delete.
- **Uploads are identified by magic bytes**, never by the extension or the browser's content type,
  and are re-encoded to WebP through `sharp` when that comes out smaller. `sharp` is an optional
  dependency of Next rather than one this project declares, so it is imported dynamically and any
  failure falls back to storing the original bytes.
- **Admin screens are `force-dynamic`** (set on `admin/(shell)/layout.tsx`). They are the one place
  a prerendered snapshot is always wrong. Public routes stay static and are refreshed by the
  `revalidatePath("/", "layout")` each write ends with.

- **It shares no CSS with the site.** `globals.css` is imported by `(site)/layout.tsx`, never by the
  root layout, and Next code-splits CSS per route, so the vendored Quasar/Swiper bundle cannot reach
  an admin page. `src/app/admin/admin.css` is the admin's entire cascade, its own reset included.
- **Auth is one operator, no roles.** `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` (scrypt) and
  `ADMIN_SESSION_SECRET` in `.env.local` — generate all three with
  `node scripts/admin-password.mjs "<username>" "<password>"`. Only the password is hashed; the
  username is a label for the single account, not a second secret. `verifyCredentials` checks both
  halves without short-circuiting and the route answers with one message for either failure, so
  neither timing nor wording reveals which field was wrong. The session is an HMAC-signed token in
  an `httpOnly` cookie, good for 7 days; rotating the secret revokes every session.
  `src/lib/session.ts` holds the primitives and stays free of `server-only` and of Next imports,
  because `proxy.ts` has to verify a token before rendering starts.
- **The gate is `src/proxy.ts`, not `middleware.ts`** — Next 16 deprecated the middleware convention
  and renamed it to proxy (it now defaults to the Node.js runtime, which is why it can use
  `node:crypto`). Its `matcher` must cover `/api/admin/*` as well as `/admin/*`: a write endpoint is
  never reached by navigating the UI, so a page-only matcher leaves it wide open. Route handlers
  call `requireSession()` as well, so one matcher typo is not the only thing standing in the way.
- **Layout nesting.** `admin/layout.tsx` only establishes `admin.css` and the `.adm` scope;
  `admin/(shell)/layout.tsx` adds the sidebar. `/admin/login` is a sibling of `(shell)`, not inside
  it, so it renders bare.

## Scope boundaries

Cloned: the 7 requested routes (`/`, `/du-an`, `/dich-vu`, `/video`, `/gioi-thieu`, `/tin-tuc`,
`/lien-he`) plus the 10 sub-category routes the header dropdown links to, and a port of the
original's 404 view.

Not cloned: project and news **detail** pages (their galleries are ~3,000 further images). Card
links to them land on the 404 page. Contact/booking forms are client-only — the original's
`/public/contact` endpoint is not called.

Per the user's explicit request, **both the logo and the "TRANG CHỦ" menu entry link to `/`**, the
cloned homepage. On nutdesign.vn "TRANG CHỦ" points at `/home` instead.
