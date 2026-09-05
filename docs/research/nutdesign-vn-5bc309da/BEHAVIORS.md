# BEHAVIORS — nutdesign.vn

Source stack: Vue 3 + Quasar 2 + Swiper 11, content from a JSON CMS API. Behaviours below were read
from the shipped bundle (`assets/index-WBZYMA4X.js`) and confirmed in the browser, so triggers and
timings are exact values rather than estimates.

## Global

### Scroll-reveal (`v-intersect-animate`) — used by almost every section
Exact directive source:

```js
mounted(el, binding) {
  const { animation = "fadeInLeft", delay = "0s", threshold = 0 } = binding.value || {};
  el.style.setProperty("animation-delay", delay);
  el.style.setProperty("animation-fill-mode", "both");
  const io = new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting) { el.classList.add(animation); obs.unobserve(el); }
  }, { threshold });
  el.__vueIntersectionObserver__ = io; io.observe(el);
}
```

- Trigger: `IntersectionObserver`, `threshold: 0` (any pixel visible), fires **once** (unobserve).
- Effect: adds a bare class — `fadeInUp` / `fadeInLeft` / `fadeInRight` (no `animate__` prefix).
- CSS: `.fadeInUp{animation:fadeInUp 1s ease-in-out}`;
  `@keyframes fadeInUp{0%{opacity:0;transform:translate3d(0,100%,0)}to{opacity:1;transform:none}}`
- Inline style always set on mount: `animation-delay:0s; animation-fill-mode:both`.
- Before intersection the element carries **no** animation class, so it renders at full opacity —
  there is no hidden-until-scrolled state. Content is visible with JS disabled.

### Header
- `position: fixed`, height **120px**, `z-index: 2001`, `background-color: rgba(8,8,8,0.85)`
  (`.bg-dark-95{background-color:#080808d9!important}`), `color:#fff`.
- **Does not change on scroll.** Class list is identical at scrollY 0 and 1200; verified.
- Nav link hover: `color → #9f9f9f`, `transition: color .3s ease`.
- Logo hover: `transform: scale(.9)`, `transition: transform .3s ease`.
- Dropdown (hover on DỰ ÁN / DỊCH VỤ / GIỚI THIỆU): full-width panel, `position:fixed`, `left:0`,
  `width:100%`, `z-index:999`, `border-bottom:2px solid #40342c`, `border-top:1px solid #f1f0ef`,
  same `bg-dark-95` background.
  Enter/leave transition: `opacity .2s cubic-bezier(.4,0,.2,1), transform .5s cubic-bezier(.4,0,.2,1)`;
  from `opacity:0; translateY(60px)` to `opacity:.95; translateY(0)`.

### Mobile header (< 1024 px, `$q.screen.lt.md`)
- Separate markup (`data-v-ccd8944f`): logo + hamburger, opens a `q-drawer` (`transition: all .6s ease`).
- Menu list fades in: `opacity 0 → 1`, `transition: opacity 1s ease-in-out`.
- Expansion icon rotates 90° when its group is open, `transition: transform .6s ease`.
- Close icon rotates 180° / 90° on hover, `transition: transform .6s ease-in-out`.

### Floating action buttons (bottom right, `z-index: 6000`)
Phone / Messenger / Zalo round buttons, `right: 25px`, `box-shadow: 0 4px 4px rgba(0,0,0,.3)`,
`transition: all .3s ease`, plus a scroll-to-top button that appears after scrolling.

### Breakpoints (Quasar, exact)
`--q-size-sm:600px; --q-size-md:1024px; --q-size-lg:1440px; --q-size-xl:1920px`.
Components branch on `$q.screen.lt.sm` (<600), `$q.screen.lt.md` (<1024), `$q.screen.gt.sm` (>=600).

## Per-section behaviours

### BaseImageSwiper (homepage hero)
Swiper with `Navigation, Autoplay, EffectCoverflow`; `slidesPerView:1`, `centeredSlides`, `loop`,
`speed: 1500`, `autoplay:{delay:5000, disableOnInteraction:false, pauseOnMouseEnter:true}`,
`effect:"coverflow"`, `coverflowEffect:{stretch:0, rotate:0, depth:0, modifier:1, scale:1.2}`,
breakpoints `{320:{spv:1},480:{spv:1.3},768:{spv:1},1024:{spv:1}}`.
Class: `w-100 fullscreen-swiper-lg` (desktop) / `fullscreen-swiper-sm` (<1024).

### BaseCoverflowShowcase (homepage projects)
Swiper with `Navigation, Autoplay, EffectCoverflow, Pagination, Zoom`; `centeredSlides`, `loop`,
`speed: 1500`, autoplay 5000 ms pause-on-hover, `effect:"coverflow"`,
`coverflowEffect:{rotate:0, scale:1, modifier:1.8, slideShadows:true}`,
breakpoints `{320:{spv:1,gap:10},640:{spv:1,gap:15},768:{spv:1.7,stretch:"-5%"},1024:{spv:1.8,gap:10,stretch:"-6%"}}`.
Pagination is rendered into an external node `.custom-pagination` with
`bulletClass:"custom-bullet"`, `bulletActiveClass:"custom-bullet-active"`, `clickable:true`.
The caption under the slider is driven by `realIndex` on `slideChange` and cross-fades with
`<Transition name="fade-title" mode="out-in">` keyed on the slide name.

### VideoFeatureSlider (homepage videos)
- Desktop (>=1024): static 3-column row of YouTube iframes, no slider.
- Mobile (<1024): Swiper with `Navigation, Pagination, Autoplay`, `loop`, `speed:1000`, autoplay 5000.
- Every iframe src gets `enablejsapi=1` (plus `origin`) appended; the YouTube IFrame API is loaded and
  a `YT.Player` is attached per iframe: **state 1 (playing) stops swiper autoplay; states 2/0
  (paused/ended) restart it.**

### VideoList (/video)
Lazy-loads iframes with an `IntersectionObserver` at `rootMargin: "600px"`; until then it shows a
`.video-placeholder` div whose background image is `https://i.ytimg.com/vi/<id>/hqdefault.jpg`.
Each observed element is unobserved after first intersection.

### StrengthsSection
- >=600 px: CSS grid `.block-strengths{display:grid;grid-template-columns:repeat(3,1fr);grid-gap:50px}`.
- <600 px (`lt.sm`): the same items become a looping Swiper (`Autoplay`, `speed:1000`, delay 5000,
  `pauseOnMouseEnter`).
- Background: the section's own `backgroundImg` as `cover/center`, with `.bg-overlay{background:#0009}`.

### ProjectSearch (/du-an) and NewsList (/tin-tuc)
- Client-side only. Search input filters by **diacritic-insensitive** substring on name or slug:
  `s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").trim()`.
- Typing resets the page to 1.
- Pagination is Quasar `QPagination` (`max-pages:5`, `boundary-numbers:false`, `direction-links`,
  `rounded`, `color:"brown-10"`, `active-color:"dark"`, class `paging`).
- Changing page runs `window.scrollTo({top:0, behavior:"auto"})` after the DOM updates.
- Card markup differs by breakpoint: `gt.sm` renders an overlay card (label chip + title + `add`
  icon over the image); `<600` renders image above a centred caption block.

### ContactSection
Plain POST to `/public/contact` then a Quasar notify toast (`top-right`, 3 s):
"Liên hệ thành công" on success, the error message on failure; the form is reset on success.
In the clone the submit is intercepted locally (no live endpoint is called).

### MapSection
A single Google Maps `<iframe>`, `width:100%`, `style="border:0; height:{height}vh"`, `loading="lazy"`,
`referrerpolicy="no-referrer-when-downgrade"`.

## Responsive summary
No JS-driven layout switching beyond the `$q.screen` branches listed above. All other responsive
behaviour lives in media queries inside the ported stylesheets, so it is reproduced verbatim.
