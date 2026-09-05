# PAGE TOPOLOGY — nutdesign.vn

Every page is the same shell (`MainLayout`) wrapped around an ordered list of CMS "body" blocks.
The shell is:

```
<div class="q-layout q-layout--standard cl-color-primary">
  <header class="q-header q-layout__section--marginal fixed-top text-white bg-dark-95"> ... </header>
  <div class="q-page-container">                    <!-- padding-top: 120px (header height) -->
    <div class="content-page relative overflow-hidden"> ...body blocks... </div>
    <footer class="relative-position bg-grey-4"> ... </footer>
  </div>
  <div> phone / messenger / zalo floating buttons + scroll-to-top </div>
</div>
```

Layer order: header `z-index 2001`, hover dropdown `z-index 999` (below header, fixed under it),
floating buttons `z-index 6000`. Nothing else is sticky or fixed; the page is a normal document flow
with no scroll-snap and no smooth-scroll library.

## Block order per requested route

| Route | Blocks (top → bottom) |
|---|---|
| `/` | BaseImageSwiper · IntroSection · BaseCoverflowShowcase · IntroSection(dark) · VideoFeatureSlider · StrengthsSection · ContactSection(dark) · MapSection |
| `/du-an` | ProjectSearch · ContactMapSection |
| `/dich-vu` | BannerOverlay · SpaceSection · BannerImageBase · IntroSection · StrengthsSection · ContactMapSection |
| `/video` | BannerOverlay · VideoList · ContactMapSection |
| `/gioi-thieu` | BannerOverlay · IntroSection · ImageContentSection ×4 · ContactSection · MapSection |
| `/tin-tuc` | BannerOverlay · SpaceSection · NewsList · SpaceSection · ContactMapSection |
| `/lien-he` | BannerOverlay · ContactSection · MapSection |

Sub-category routes reuse the same blocks plus `ProjectFilter`, `ListProject` and `TeamArchitect`.

## Interaction model per block

| Block | Model |
|---|---|
| BaseImageSwiper | time-driven (Swiper autoplay 5 s) + click (prev/next arrows) |
| IntroSection | static, one scroll-reveal (`fadeInUp`) |
| BaseCoverflowShowcase | time-driven autoplay + click (arrows, pagination bullets); caption follows `realIndex` |
| VideoFeatureSlider | static grid ≥1024; time-driven Swiper <1024; YouTube playback pauses autoplay |
| StrengthsSection | static grid ≥600; time-driven Swiper <600; scroll-reveal |
| ContactSection | form; client-side submit + toast |
| MapSection / ContactMapSection | static iframe; scroll-reveal |
| BannerOverlay / BannerImageBase / SpaceSection | static; scroll-reveal |
| ProjectSearch | click + type driven (search filter, pagination) |
| NewsList | click driven (pagination) |
| VideoList | scroll driven (IntersectionObserver lazy iframe mount) |
| ImageContentSection | static; `fadeInLeft` / `fadeInRight` per column |

## Data flow

`src/data/categories.json` (17 categories, each with `body: {name, props}[]`) and
`src/data/posts.json` (77 posts: id, name, slug, backgroundImg, categoryId, subCategoryIds) are
snapshots of the live CMS API. `DynamicRenderer` maps each body block's `name` to a React component
and spreads `props`. Blocks referencing `"post-<id>"` / `"cat-<id>"` resolve against those two files,
which is exactly what the original does over the network.
