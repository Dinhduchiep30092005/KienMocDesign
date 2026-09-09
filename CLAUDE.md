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
described under "How to verify a change" below. For the admin there are five checking scripts, three
offline and two against a local `npm run dev`:

| Script | Server? | What it proves |
|---|---|---|
| `check:blocks` | no | Every block and prop in the real data has a schema, and the live content passes `validateBlock` — across all 94 pages (17 categories + 77 project detail pages). |
| `check:save` | no | All 94 pages round-trip through the write validator without gaining or losing a key. Covering the 77 projects here is not padding: it is what caught the `metaProps` and `null`-item bugs that made running pages unsaveable. |
| `check:orphans` | no | No content points at a deleted post, image or block name — plus a self-test on fabricated data, because "0 issues" and "the scan is broken" otherwise print the same line. |
| `check:blog` | no | The HTML sanitiser against 17 real attack payloads, scheduling, slug rules, and the blog data on disk. |
| `check:security` | yes | Every `/api/admin/*` route, enumerated from the directory tree at run time, is closed to an unauthenticated caller; forged/expired cookies are rejected; login lockout fires. |
| `check:e2e` | yes | The whole write path: draft → publish → restore → menu → settings → footer → project detail body (which asserts `posts.json` comes back byte-identical). |

`check:e2e` writes real data and leaves real commits, so both server-bound scripts refuse to run
against any host but localhost. `npm run backup` snapshots `src/data` and `public/files` to
`../kienmoc-backups/`, outside the repo; `docs/admin-README.md` is the operator runbook.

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
| `posts.json` | `/api/public/service/detail?id=…` — 77 projects: card fields **plus** the `body` blocks of their detail pages |
| `contact.json` | `/api/public/contact-info` |
| `floating-buttons.json` | *(ours, not the CMS — see "The admin")* |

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
+ live preview + click-to-select), 05 (save/validate/git/publish), 06 (menu + settings), 07
(security review + orphan check + go-live) and 08 (blog system) are all done.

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
  everyone edits beats two copies that drift. Every field is `nullable`, which looks like slack and
  is not: `StrengthsSection.items[].slug` is `null` on the live site, and refusing that shape would
  lock five running pages out of being saved at all.
- **`props` is a closed key list, not a loose object.** The tempting shortcut is `z.looseObject`,
  which does keep the CMS keys no component declares (`fontSizeTitle`, each image's `childName`) —
  but it keeps *every* key, so a hand-written client could write `className` straight into the JSON.
  The whole pixel-perfect constraint rests on an editor being able to change content and not markup,
  and a `props` with no key list is exactly that door left open. Instead the frozen CMS keys are
  named in each schema's `passthrough` and allowed through by name at any depth; anything else is
  rejected with 422 naming the key, per the same "reject, don't silently drop" rule the other write
  endpoints follow. This is safe to keep strict because `scripts/check-block-schemas.mjs` already
  sweeps every key at every depth of `categories.json` and fails on any that no `fields` entry and no
  `passthrough` covers — so the whitelist is known-complete, not guessed. `npm run check:save` then
  runs all 17 pages through the schema and fails if the output differs from the input by one key.
  (Note what this does *not* do: an index-based merge with the on-disk props would need to pair new
  blocks with old ones, and after one drag-and-drop no pairing is correct.)
- **Drafts live in `src/data/drafts.json`, never in `categories.json`.** A `draftBody` key would
  double the file and bury every real diff, and — the part that matters — the public page reads
  `category.body`, so "saving a draft cannot change the live site" is structural rather than
  something to remember to check. `/preview/[slug]` and the editor both open
  `workingBody(published, draft)`; publishing copies the draft into `categories.json`,
  `revalidatePath`s, and pushes the outgoing content into `src/data/history/<slug>.json` (5 versions)
  first. "Khôi phục" restores into the *draft*, not straight to production: a version from last week
  may reference images since deleted, so it is re-validated and reviewed in the preview before it
  goes live.
- **Project detail pages are edited by the *same* editor, not a copy of it.** `/admin/projects/<id>`
  renders the very `BlockEditor` that `/admin/pages/<slug>` does; the only things that differ are
  two strings — `apiBase` (where writes go) and `previewPath` (which preview route the iframe
  loads). Underneath, `page-actions.ts` takes a `ContentTarget` instead of a slug: it names the
  storage key, the content file, the published body and how to write it back, and `pageTarget()` /
  `projectTarget()` are the only two places that differ. The four HTTP handlers live once in
  `src/app/api/admin/block-routes.ts` and both route trees call into them. That shape is the point:
  a second copy of the write path is a second place to forget `pushHistory` or `revalidatePath`,
  and nothing would notice until data was gone.
  - **A project's drafts and history are keyed `post-<id>`, not by slug.** Project slugs contain a
    `/` (`du-an/thiet-ke/…`) so they cannot become a history filename, and `assertSafeSlug` rejects
    them outright; ids also survive a slug rename, which a page's history should.
  - **Two real bugs came out of testing this, and both are the reason `check:save` now covers
    `posts.json` too.** The imported project bodies still carried the CMS's `metaProps` key, which
    `categories.json` does not have and `parseBody` rejects — every project was unsaveable. And one
    project's `NewsFeature.items` holds a `null` between two `"post-…"` strings, which the zod layer
    refused while `validateBlock` allowed; `itemPicker` elements are now `nullable` for the same
    reason `StrengthsSection.items[].slug` is. Both make a *running* page unsaveable, and neither
    needs a server to detect — so the offline check is where they belong.
- **Every write ends with a commit *and a push*** (`src/lib/git-commit.ts`). The site runs on
  Render, where each deploy is a fresh checkout from the remote, and `src/data/` lives in the repo —
  so a change that only reached the server's own git is a change that *will* be lost, not one that
  is merely untidy. Push therefore defaults to on in production and off in development, overridable
  with `ADMIN_GIT_PUSH=1`/`0`. (Moving `src/data` onto a persistent disk is the other way out and
  was rejected: the disk is not mounted at build time, which would cost the 17 prerendered pages.)
  Three things follow from that, each load-bearing:
  - **Commit messages carry `[skip render]`.** Render redeploys on every push to the linked branch,
    and with a persistent disk attached a redeploy is real downtime — so without the skip phrase
    each "Publish" click would take the site down to rebuild the content just published. The data
    still reaches the remote; the next real deploy picks it up.
  - **`git pull --rebase --autostash` runs before the push,** because the server falls behind
    whenever code is pushed from anywhere else and the push would then fail non-fast-forward.
  - **Commit failure and push failure are not the same severity.** `CommitResult.level` is
    `ok`/`warn`/`alert`: by the time git runs the file is written and the page is correct, so
    nothing here throws — but anything that leaves the change *off the remote* is `alert`, which the
    editor shows in red saying so plainly, and which adds a second `sync-failed` line to the audit
    log. "Saved" and "safe" are different claims and the UI must not conflate them.
- **`src/data/admin-log.jsonl` answers "who changed what, when"** in one line per action, and rides
  in the same commit as the change it describes. It grows without bound — one line per save — and
  will eventually want rotating; nothing needs it yet.
- **Drafts are committed too, deliberately.** It means a little commit noise and unpublished text on
  the remote (a private repo), and it buys the thing that matters: an in-progress draft survives a
  deploy triggered by unrelated code. Losing an editor's work to someone else's `git push` is the
  worse failure. `src/data/history/<slug>.json` is likewise in the publish commit — leave it out and
  "Khôi phục" dies silently at the next deploy, with the button still there and nothing behind it.
  `npm run check:e2e` asserts the history file is in the commit for exactly that reason.
- **The menu editor is a flat list, not a nested tree** (`src/lib/menu-tree.ts`). In a flat list a
  child's parent is the nearest root above it, so a parent/child cycle *cannot be expressed* — which
  is stronger than validating for one — and no child can be orphaned. The API still checks for
  cycles, because it takes real `parentId`s and anyone with a session can call it. It also rejects
  nesting deeper than two levels: `buildMenu` only reads roots and their direct children, so a
  third-level entry stays in the file and silently vanishes from the header. Dragging a root drags
  its children with it; leaving them behind would silently re-parent them to whichever root happened
  to be above.
  - **Promoting a child to a root (the `←` button) moves the row as well as changing its level**, and
    that is not a flourish. "Parent = nearest root above" cuts both ways: change the level in place
    and every *later sibling* silently changes parent, because the row that used to sit above them
    is now a root of its own. Promoting `CHUNG CƯ` out of `DỰ ÁN` made `LIỀN KỀ`, `NHÀ PHỐ`,
    `DUPLEX`… its children — and since a root holding children cannot be demoted (that is the
    two-level rule above), `→` went dead and the action could not be undone. So the row travels
    below its former siblings instead: they keep their parent, it becomes a childless root, and `→`
    puts it straight back. The cost is that it returns as the *last* child rather than to its old
    slot, and that is forced rather than sloppy — being a root while still sitting above your former
    siblings is not a state a flat list can express.
- **`sortOrder` is numbered per level — roots `1..R`, then children `R+1..n`** — because that is how
  the CMS numbered it. Flat depth-first numbering renders the identical menu, but it rewrites all 17
  values on the first save and buries the real change; with the CMS's scheme, opening the menu screen
  and saving an unchanged tree produces no diff at all. The preview is built by calling the header's
  own `buildMenu`, not a lookalike, so it also shows the col-vs-image-card split that `align` drives.
- **The floating contact buttons are data-driven, and that needed one concession.** The three
  buttons (phone, Messenger, Zalo) used to be hardcoded; they now come from
  `src/data/floating-buttons.json` so `/admin/settings` can edit their links and add more. The catch
  is that their vertical positions live in the vendored CSS, one class each —
  `.btn-phone{bottom:260px}`, `.btn-message{205px}`, `.btn-zalo{150px}`, with `.btn-back-to-top` at
  `80px` right below — so there are exactly three slots and no fourth class to hand out. A fourth
  button therefore reuses `.btn-phone` (for the breakpoint-aware `right`, the shadow and the
  image-hover rules) and overrides only `bottom` inline, stacking *upward* to stay clear of
  back-to-top. No new CSS rule is written, and with the default data the rendered markup is
  byte-identical to the hardcoded version — same order, classes, `alt` text, `target` on exactly the
  two external links, and no `style` attribute on the first three. `npm run check:e2e` asserts that
  byte-identity after a round trip. `listOriginalAssetImages()` had to start recursing for this:
  two of the three live icons sit in `public/assets/ui/`, and a top-level-only listing would have
  rejected the very icons the site is showing.
- **The settings screen has no show/hide switch**, even though `contact.json` carries `isDisplay`:
  `Footer` prints every non-map entry without reading that flag and `ContactMapSection` doesn't
  either, so the control would do nothing. The stored value is passed through untouched. The phone
  rule splits the field on separators and checks each part, because the live value is
  `"0971.126.621 hoặc 0779.131.555"` — two numbers joined by a Vietnamese word, which a
  digits-and-punctuation-only rule would reject.
- **Blank is `null` or `""`, and neither gets rewritten.** The CMS uses `null` for unset nested
  fields while the editor writes `""`; normalising to one form on save would rewrite live data on
  the first save of every page, which is the one thing this repo does not do. `isBlank()` in
  `blockSchemas.ts` is the single place that decides what counts as empty — use it rather than
  testing for a particular form, and the two spellings cost nothing.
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

- **Three kinds of dangling reference fail silently, which is why they get their own scan.**
  `resolveItems` skips an unknown `"post-79"` without a word, and `DynamicRenderer` returns `null`
  for an unknown block name — so a deleted post, a deleted image or a typo'd block name makes content
  *disappear* from a page that still returns 200. Nothing in the write path catches these after the
  fact: every guard in Task 05 runs at write time, while the damage arrives through a forced image
  delete, a hand-edited `posts.json` or a `git revert`. `src/lib/orphan-scan.ts` is the scan, and it
  is **pure** — same split as `block-zod.ts`/`body-validate.ts` — so `checkOrphans()` can feed it the
  disk and `check:orphans` can feed it fabricated data to test the scanner itself. It walks the
  schema *and* regex-matches `/files/…` inside every string, because several blocks carry CMS HTML
  with `<img src>` inside a richtext value that a schema walk cannot see. Path comparison is
  case-sensitive on purpose: Render is Linux, so `Anh.webp` vs `anh.webp` is a broken image there and
  a working one on the editor's Windows machine. It reads `/assets/` recursively for the same reason
  `listOriginalAssetImages()` does — miss `assets/ui/` and the scan condemns the icons the site is
  currently showing. Surfaced at `/admin/health`, at `GET /api/admin/health`, and — for the one
  delete that can create an orphan — in the response of `DELETE /api/admin/media/<name>?force=1`,
  which names page, block and field rather than repeating `findMediaReferences`'s bare count.

- **Login is rate-limited per IP, in memory, with no global counter** (`src/lib/login-rate-limit.ts`).
  Per-IP is the deliberate half: a global counter would stop an attacker rotating IPs, but it would
  also let anyone on the internet lock the operator out of their own site, and with one account
  behind a scrypt hash that trade is a loss. The counter is consulted before the password check, so
  a locked-out caller never spends a `scrypt`. It resets on deploy — in-memory state on a
  single-process service, written down here so nobody later mistakes it for something sturdier. A
  lockout writes **one** audit line, not one per attempt: `admin-log.jsonl` is committed, so a line
  per request would turn the login box into a way for strangers to grow the repo.
  `x-forwarded-for` is read from the **last** entry, not the first — proxies append, so the last one
  is what Render's edge actually saw, while the first is whatever the caller typed.

- **The blog is a separate content type from `posts.json`, and that is the whole design.**
  `posts.json` is the CMS snapshot of *project cards*: seven fields, no body, and 73 of its records
  are what `ListProject`/`ProjectSearch` render across seven pages of the pixel-perfect clone. Task
  08's plan said to delete all 77 records; the real data showed 73 were projects and only 4 were
  news, so the reset took the 4 and left the projects alone — emptying seven pages buys nothing,
  since a blog post is a document and a project is a card pointing at a photo gallery. Blog posts
  therefore live in `src/data/blog-posts.json` with their own schema, `posts.json` is unchanged, and
  its admin screen moved to `/admin/projects` so `/admin/posts` could become the blog.

- **`NewsList` gained an auto mode, and empty `items` is what triggers it.** It is the only
  `itemPicker` in `blockSchemas.ts` that is not `required`. With items listed it behaves exactly as
  the original port did; empty, it lists published blog posts newest-first. **The markup is
  byte-identical between the two branches** — only where the card array comes from differs — which
  is what keeps it a faithful port. This is the third option Task 08's A3 offers and calls the more
  durable one: without it, every new post needs someone to remember to edit the block.

- **`blog-<id>` is a third reference prefix, not a reuse of `post-`.** `posts.json` and
  `blog-posts.json` number independently, so `post-1` and blog post 1 are different things; folding
  them together would make a block pointing at project 1 render a blog post — worse than a dangling
  reference, because it *has* content to show. `resolveItems`, `orphan-scan`'s `REF_PREFIXES` and
  the validation context all have to list the same three, and the orphan scan's comment says so.

- **The HTML sanitiser is ours and runs on the server** (`src/lib/sanitize-html.ts`), not
  `rich-text.ts`. That one runs on the browser's DOM, so it is convenience, not a barrier — a
  hand-written client calling `PATCH /api/admin/blog/posts/<id>` never reaches it. Blog bodies go
  into `dangerouslySetInnerHTML`, so the rule about what may appear there has to run where it cannot
  be skipped: inside `applyBlogInput`, the single path from HTTP to disk. No library, because every
  common one wants a DOM and dragging `jsdom` onto a 512 MB service costs ~10 MB for a whitelist.
  It is allow-list only, escapes all text on output (so `<scr<script>ipt>` cannot re-form), drops
  the *contents* of raw-text tags, decodes entities before URL checks (`&#106;avascript:`), reads
  the last `x-forwarded-for`-style trick cases, and confines `iframe` to YouTube/Vimeo. `h1` is
  refused because the page's `h1` is the post title. `check:blog` fires 17 real payloads at it.

- **Autosave writes to `post.autosave`, never to `content`.** A published post autosaving into its
  own body would push a half-written sentence onto the live site every 60 seconds; the separate slot
  makes "autosave cannot change the public page" structural, the same reason `drafts.json` exists.
  It also deliberately does **not** commit or revalidate — a long writing session would otherwise
  bury every real change under dozens of meaningless commits — and the UI states the cost that comes
  with that: an autosave does not survive a deploy. It still passes through `sanitizeHtml`, because
  "the public page does not read this field" is true today, not guaranteed forever.

- **Scheduling needs no cron, but it does need `revalidate = 60`.** `effectiveStatus` treats a
  `scheduled` post whose time has passed as published, which costs nothing — but a prerendered page
  does not know time has moved. So `/tin-tuc` and `/tin-tuc/[slug]` carry a 60-second lifetime and
  the other 16 routes stay fully static. A Render cron is a paid add-on and one more service to
  fail. Manual publishing is instant either way, because the write path already `revalidatePath`s.

- **A draft post 404s on the public route rather than rendering with `noindex`.** Not existing is a
  stronger answer than existing-but-please-don't-index. Writers still see their drafts through
  `/preview/tin-tuc/<slug>`, which reuses the gate `proxy.ts` already applies to `/preview/*` and
  carries `noindex` as a second layer in case that matcher is ever edited wrong.

- **Deleting a post means the trash, and only a permanent delete runs the reverse reference scan.**
  That scan asks `referencesTo(report, "blog-<id>")` *before* unlinking and answers 409 with the
  list, needing `?force=1` to proceed — the same rule as deleting a referenced image, and for the
  same reason: `resolveItems` drops an unknown id in silence.

- **Bulk actions are four named verbs, and `publish` is deliberately not one of them.** Publishing is
  exactly when the content checks matter — has it a body, is the slug unique, does the image still
  exist — and skipping them for one post breaks one post while skipping them for fifty breaks the
  news page in a single click. The four that are there (`trash`, `restore`, `draft`, `setCategories`)
  touch only status and taxonomy. `restore` returns a post to **draft**, never straight to live.

- **The footer is data now (`src/data/footer.json`), and the default file is byte-identical output.**
  Every string and link in `Footer.tsx` used to be hardcoded — a `MAP_LINK` constant and a `SOCIALS`
  array included. They moved into a project-owned data file the same way the floating buttons did,
  and the same bar applies: with the shipped defaults the rendered `<footer>` is unchanged **to the
  byte**. That was measured, not assumed — 8241 bytes before and after — and `check:e2e` section 23
  re-measures it on every run by saving the file back unchanged and diffing the markup. It matters
  more here than anywhere else, because the footer renders at the bottom of *every* page.

  Only content left the component. The four columns, the class names and the booking form stay in
  `Footer.tsx`: the editor changes words, not markup. Two consequences worth keeping:
  - **Social icons are a `<select>`, never a text input.** The value is a CSS class name, so a free
    text box is exactly the door the pixel-perfect constraint depends on being shut — and it fails
    silently: a typo renders nothing, with no error. `SOCIAL_ICONS` in `lib/footer.ts` lists ten
    classes, each checked against `site.css` (both FA5 and FA6 are vendored there). `fa-telegram`
    and `fa-zalo` are absent from that CSS, so they are absent from the list. The first four entries
    keep the original's exact strings, including its mix of `fab` and `fa-brands` prefixes —
    normalising them for tidiness would move the HTML off the original.
  - **The two icon rows in the last column are two fields, not a list.** One is a `<Link>`, the other
    a `<span>` with no href, because that is what the original does. Merging them would need an "is
    this a link?" switch, which is an editor toggling an HTML tag.

  It lives at `/admin/pages/footer`, not under `/admin/settings`: it is displayed content, the same
  kind of work as editing a page, just shared by all of them. `footer` is a static segment so it
  wins over `[slug]`, and no category uses that slug. There is deliberately **no draft** — a page
  gets drafts because its content affects only itself, while "preview the footer draft on which
  page?" has no good answer. Saving publishes, exactly like the settings screen.

- **`check:security` enumerates routes from the filesystem rather than a hand-written list.** That is
  the whole point of it: a write endpoint is never reached by clicking in the admin, so "log out and
  press Save" proves only that a button is inert. A route added next month is knocked on
  automatically, even by someone who never heard of the script. It also asserts statically that every
  handler calls `requireSession()`, so a `matcher` typo is not the only thing in the way.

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
`/lien-he`) plus the 10 sub-category routes the header dropdown links to, the **77 project detail
pages** under `/du-an/…`, and a port of the original's 404 view.

**Project detail pages are not a second kind of page.** On nutdesign.vn, `/du-an/<…>` runs through
the same `DynamicPage` as every category route — the only difference is that the block array comes
from `getPostBySlug` instead of `getCategoryBySlug`. So the clone reuses `DynamicRenderer` and every
section component unchanged, and `posts.json` gained a `body` in the same shape `categories.json`
has. Three section components were added for them (`ProjectDetailSection`, `GallerySlider`,
`NewsFeature`); the scoped CSS of all three was already inside the vendored `site.css`, so no CSS
was written.

They live at `src/app/(site)/du-an/[...slug]/page.tsx` — the clone's only dynamic segment, and a
**catch-all**, for two reasons that are both read off the data rather than chosen. Projects are not
a closed list: `/admin` can add one, and a `page.tsx` per project would make "publish a project"
mean "edit source and deploy". And project slugs are not uniformly two segments — 28 of the 77 are
`du-an/thiet-ke/<name>`, verified to render on the original, so a single `[slug]` would drop more
than a third of them. `generateStaticParams` still prerenders all 77.

**Their gallery images were deliberately not mirrored.** The 77 galleries reference ~3,300 further
`/files/*` images at roughly 2.5 GB — and `src/data` plus `public/files` live in the repo that
Render re-checks-out on every deploy, so mirroring them would break deploys rather than merely
bloat the tree (re-encoding to WebP only gets it to ~600 MB, still far too much). What *was*
downloaded is each project's banner and detail image (185 files, +19 MB, re-encoded to WebP where
that came out smaller), plus the full gallery of two sample projects
(`nha-pho-ninh-binh-thiet-ke`, `nha-pho-nam-dinh-thiet-ke`) so at least two pages can be diffed
against the original numerically. Every other project's `GallerySlider` is seeded with that
project's own two local images. The consequence that matters: **no dangling reference exists**, so
`check:orphans` stays meaningful — and the galleries are placeholders the operator replaces through
`/admin`, which is what they are for.

Not cloned: news **detail** pages on the original (the blog at `/tin-tuc` replaces them —
see Task 08). Contact/booking forms are client-only — the original's `/public/contact` endpoint is
not called.

Per the user's explicit request, **both the logo and the "TRANG CHỦ" menu entry link to `/`**, the
cloned homepage. On nutdesign.vn "TRANG CHỦ" points at `/home` instead.
