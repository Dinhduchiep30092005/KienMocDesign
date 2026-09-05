# Visual QA — clone vs. nutdesign.vn

Method: both sites open side by side at the same viewport (1920 x 855, the viewport this Chrome
profile reports — it ignores window-resize requests, so a 390 / 768 px iframe harness was used for
the responsive pass). Geometry was compared numerically rather than by eye: for every page, the
absolute top and height of each top-level section, the document scroll height, and the footer's
absolute top.

## Layout geometry — exact match on all seven requested pages

| Route | document height | section tops / heights | footer top |
|---|---|---|---|
| `/` | 4869 = 4869 | 8/8 identical | 4347 = 4347 |
| `/du-an` | pre-image-load state identical (`.box-project` top 793, card tops 793/793/1298, filter top 711) | identical | identical |
| `/dich-vu` | 4387 = 4387 | 6/6 identical | 3865 = 3865 |
| `/video` | 7970 = 7970 | 3/3 identical | 7448 = 7448 |
| `/gioi-thieu` | 5408 = 5408 | 8/8 identical | 4886 = 4886 |
| `/tin-tuc` | 2617 = 2617 | 5/5 identical | 2095 = 2095 |
| `/lien-he` | 2377 = 2377 | 3/3 identical | 1855 = 1855 |

## Discrepancies found and fixed during QA

1. **Page content sat 8px too low.** The clone used the header's real box height (120px) for
   `.q-page-container`'s `padding-top`; every nutdesign.vn page actually ships `112px`, because
   Quasar's QResizeObserver samples the header before `MainLayout-*.css` raises the nav links to
   `line-height:120px` and never re-fires. Fixed by reproducing the measured 112px on desktop.
2. **Every QImg-based card collapsed to 24px.** The QImg port was missing Quasar's aspect-ratio
   filler div — the spacer whose `padding-bottom` gives QImg its height, since the real `<img>` is
   `absolute-full`. Fixed by tracking the ratio exactly as Quasar does: the `initialRatio` default
   (`QT = 1.7778`, straight from the bundle) until the image loads, then `naturalWidth/naturalHeight`.
3. **Scroll-reveal animations froze at 0% opacity.** `MainLayout` set state unconditionally inside a
   `ResizeObserver` callback that watched an element whose size depended on that state, so the
   layout re-rendered continuously and restarted every CSS animation beneath it. Fixed by bailing
   out when the measured value is unchanged.
4. **The mobile bottom bar was missing.** MainLayout renders a QFooter (map / hotline / mail) below
   600px that the first pass had not ported. Added, together with the `padding-bottom` Quasar puts
   on the page container for it.
5. **The mobile drawer collapsed to the header's height.** It was emitted as a plain
   `q-drawer q-drawer--left …`, which is `position:absolute` and therefore sized by its nearest
   positioned ancestor. Quasar adds the `fixed` utility class below the breakpoint; with it plus
   `.q-drawer{top:0;bottom:0}` the drawer is viewport-tall, as on the original.
6. **A React key warning on `/video`.** Harmless but noisy; fixed.

## Interaction checks (clone)

- Header dropdown on DỰ ÁN opens the same full-width panel with the same six links and the same
  hover greying; leaving it closes after the original's 250 ms delay.
- **"TRANG CHỦ" and the logo both navigate to `/`** and render the cloned homepage (8 sections) —
  the change the user asked for. On nutdesign.vn "TRANG CHỦ" points at `/home` instead.
- `/du-an` search filters live and is diacritic-insensitive: "lumiere" matches "LUMIÈRE EVERGREEN";
  "duplex" narrows 73 projects to the 5 duplex ones.
- `/du-an` pagination switches pages, marks the active page, and scrolls back to the top.
- `/tin-tuc` renders its 3 news cards in the 3-column grid with working pagination.
- `/video` lazy-mounts iframes through the `rootMargin: "600px"` observer, showing the YouTube
  `hqdefault` thumbnail until then.
- Mobile (390px): hamburger + centred logo header, full-height slide-in drawer with the expandable
  groups and the social row, and the fixed bottom bar — matching the original side by side.
- No console errors on any of the seven pages.

## Verified-by-construction rather than by eye

Responsive rules below 1024px come from the vendored stylesheet's own media queries, and the
JS-driven branches are the same `$q.screen.lt.sm` / `lt.md` / `gt.sm` tests as the source, so
tablet/mobile layout follows from the port. The 390px header, drawer and bottom bar were checked
visually; the deeper mobile sections were not, because the live site stopped serving its images
reliably near the end of the session.
