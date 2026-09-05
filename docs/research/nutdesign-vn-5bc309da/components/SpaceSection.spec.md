# SpaceSection Specification

## Overview
- **Target file:** `src/components/site/sections/SpaceSection.tsx`
- **Scope attribute:** `(none — SpaceSection has no scopeId)` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/tin-tuc-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/SpaceSection.js`
- **Original scoped CSS (authoritative):** n/a

## Original compiled Vue render function

This is the shipped, minified render function for the component, lifted from nutdesign.vn's own
bundle. It is the ground truth for DOM structure, class names, conditional branches and defaults.
Minified helper aliases: `N`/`e` = createElementVNode, `G`/`h` = openBlock+createElementBlock,
`be`/`$` = normalizeClass, `nt`/`Y` = normalizeStyle, `Ee`/`F` = toDisplayString,
`Xe`/`L` = renderList, `re`/`l` = createVNode, `Se`/`B` = withDirectives,
`Ye`/`xe` = resolveDirective, `Oe`/`H` = createCommentVNode (i.e. the v-if else branch),
`ct` = QBtn, `wt` = QImg, `St`/`z` = QIcon, `io` = QPagination, `Jr` = Swiper, `Zr` = SwiperSlide,
`pe` = "/assets/defaultNoImage_large-DToltCLk.png".

```js
Object.freeze(Object.defineProperty({__proto__:null,default:AP},Symbol.toStringTag,{value:"Module"})),NP={__name:"SpaceSection",props:{height:{type:[String,Number],default:90}},setup(e){return(t,n)=>(B(),G("div",{style:nt({height:e.height+"px"})},null,4))}},RP=Object.freeze(Object.defineProperty({__proto__:null,default:NP},Symbol.toStringTag,{value:"Module"})),$P=["innerHTML"],DP={__name:"TextContentSection",props:{content:{type:String,default:"Mô tả nội du
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
(this component has no scoped stylesheet; it relies on global Quasar utility classes only)
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/dich-vu",
  "index": 1,
  "props": {}
 },
 {
  "page": "/tin-tuc",
  "index": 1,
  "props": {}
 },
 {
  "page": "/tin-tuc",
  "index": 3,
  "props": {}
 },
 {
  "page": "/thiet-ke-thi-cong-tron-goi",
  "index": 1,
  "props": {}
 },
 {
  "page": "/bao-hanh-va-bao-tri",
  "index": 2,
  "props": {}
 },
 {
  "page": "/bao-hanh-va-bao-tri",
  "index": 4,
  "props": {}
 },
 {
  "page": "/ve-chung-toi",
  "index": 1,
  "props": {}
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
