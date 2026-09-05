# Output Plan — nutdesign.vn clone

app-root: `D:/web` (fresh `create-next-app` scaffold, Next 16 / React 19)
site-key: `nutdesign-vn-5bc309da`  (sha256("https://nutdesign.vn")[0:8] = 5bc309da)

## Requested targets

| Source URL | page-key | Route file | URL |
|---|---|---|---|
| https://nutdesign.vn/ | root-8a5edab2 | src/app/page.tsx | / |
| https://nutdesign.vn/du-an | du-an-cba21717 | src/app/du-an/page.tsx | /du-an |
| https://nutdesign.vn/dich-vu | dich-vu-f0cc4adb | src/app/dich-vu/page.tsx | /dich-vu |
| https://nutdesign.vn/video | video-d4efbebe | src/app/video/page.tsx | /video |
| https://nutdesign.vn/gioi-thieu | gioi-thieu-131fa907 | src/app/gioi-thieu/page.tsx | /gioi-thieu |
| https://nutdesign.vn/tin-tuc | tin-tuc-8a004346 | src/app/tin-tuc/page.tsx | /tin-tuc |
| https://nutdesign.vn/lien-he | lien-he-7e2b2386 | src/app/lien-he/page.tsx | /lien-he |

## Additional routes (menu integrity)

The header dropdown menus on every requested page link to 10 sub-category pages. Leaving them
un-built would give the requested pages a broken navigation bar, so the same data-driven renderer
also serves them: `/chung-cu`, `/lien-ke`, `/nha-pho`, `/duplex`, `/du-an-thuc-te`,
`/hinh-anh-thiet-ke`, `/thiet-ke-thi-cong-tron-goi`, `/bao-hanh-va-bao-tri`, `/ve-chung-toi`,
`/doi-ngu-kien-truc-su`. Each is an explicit `page.tsx` (no dynamic segments).

## User-requested behaviour change vs. the original

On nutdesign.vn the header link "TRANG CHỦ" points to `/home` (a second copy of the homepage) while
the logo points to `/`. In this clone **both the logo and "TRANG CHỦ" link to `/`**, the cloned
homepage, as requested.

## Existing routes preserved

None existed. `D:/web` contained only `.claude/`; the Next.js scaffold was created for this clone
and its placeholder `src/app/page.tsx` is replaced by the homepage (allowed: first clone into an
untouched template).

## Asset & style strategy (deviation from the skill default, recorded deliberately)

nutdesign.vn is a Vue 3 + Quasar SPA whose page content comes from a public JSON CMS API
(`/api/public/category`, `/api/public/service/detail`). Two consequences:

1. **Styles are ported, not re-derived.** The site's own stylesheets (`index-*.css`,
   `MainLayout-*.css`, `DynamicPage-*.css`) are vendored verbatim into `src/styles/`. Rebuilding
   622 KB of Quasar + scoped component CSS as approximated Tailwind classes would guarantee drift;
   using the original rules makes the clone exact by construction. Components therefore emit the
   original class names **and the original `data-v-********` scope attributes**. Tailwind is left
   installed but is not imported, so its preflight cannot fight Quasar's reset.
2. **Assets keep their original paths.** Files are mirrored to `public/files/...` and
   `public/assets/...` rather than a namespaced root, because CMS-authored HTML fragments embed
   raw `/files/...` URLs that would otherwise need rewriting inside content strings.
   145 assets (121 images + fonts + icons + logo + favicons, 96 MB) downloaded.

Content is baked into `src/data/*.json` at build time from the CMS API, so the clone makes no
network calls to nutdesign.vn.
