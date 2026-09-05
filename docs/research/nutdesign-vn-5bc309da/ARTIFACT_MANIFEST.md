# Artifact manifest — nutdesign.vn clone

## Content snapshots (from the site's own public CMS API, taken at clone time)
| Source | Local file |
|---|---|
| `GET https://nutdesign.vn/api/public/category` | `src/data/categories.json` (17 categories, `body` pre-parsed) |
| `GET https://nutdesign.vn/api/public/service/detail?id=1..85` | `src/data/posts.json` (77 posts that exist; card fields only) |
| `GET https://nutdesign.vn/api/public/contact-info` | `src/data/contact.json` |

8 of the 85 probed post ids returned no record — those ids do not exist on the live site, and none of
them are referenced by any page in scope.

## Stylesheets (vendored verbatim, unmodified)
| Source | Local file |
|---|---|
| `https://nutdesign.vn/assets/index-DjcAtVjr.css` (622 KB) | `src/styles/site.css` |
| `https://nutdesign.vn/assets/MainLayout-DYJVI96S.css` | `src/styles/layout.css` |
| `https://nutdesign.vn/assets/DynamicPage-D24cc0ff.css` | `src/styles/dynamic-page.css` |

## Reference sources kept for auditing (not shipped to the browser)
- `docs/research/nutdesign-vn-5bc309da/source/index-bundle.js` — the site's main JS bundle.
- `docs/research/nutdesign-vn-5bc309da/source/vue/*.js` — the compiled render function of each
  ported component, plus `_MainLayout.js` and `_DynamicPage.js`.
- `docs/research/nutdesign-vn-5bc309da/source/css/data-v-*.css` — that component's scoped rules,
  split out of `site.css` so each spec could quote its own contract.

## Assets (145 files, 96 MB) — original paths preserved
- `public/files/*` — 121 CMS images: every image used by the 17 cloned pages plus one card
  thumbnail per referenced project/news post.
- `public/assets/*` — the Montserrat, Material Design Icons, Material Icons and Font Awesome web
  fonts referenced by `site.css`; the three strength icons (`functionality`, `aesthetics`,
  `suitability`); both `defaultNoImage` placeholders; the logo; and the Zalo icon.
- `public/assets/ui/phone.svg`, `public/assets/ui/message.svg` — the two floating-button icons,
  decoded from the `data:image/svg+xml` literals inlined in `MainLayout-K5aV5U3M.js`.
- `public/favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`,
  `site.webmanifest`.

## Generated substitutes
**None.** No Atlas Cloud fallback or any other generated imagery was used; every visual asset in the
clone is the original file downloaded from nutdesign.vn.

## Deliberately not downloaded
The full-resolution galleries inside project detail pages (~3,060 further `/files/*` images, several
GB). Project and news *detail* pages were outside the requested scope, so their images were not
mirrored — see the known-gaps note in the completion report.
