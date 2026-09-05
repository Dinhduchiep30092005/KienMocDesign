# MapSection Specification

## Overview
- **Target file:** `src/components/site/sections/MapSection.tsx`
- **Scope attribute:** `(none — MapSection has no scopeId)` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/home-map-footer-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/MapSection.js`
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
Object.freeze(Object.defineProperty({__proto__:null,default:rP},Symbol.toStringTag,{value:"Module"})),aP={class:"flex flex-center overflow-hidden"},lP=["src"],$v={__name:"MapSection",props:{mapUrl:{type:String,default:"https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7450.612577166632!2d105.767518!3d20.980356!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ad000a190fc9%3A0x232c9a6e56b3cda8!2zQ8O0bmcgdHkgVE5ISCBLaeG6v24gVHLDumMgJiBO4buZaSBUaOG6pXQgTlVUIERlc2lnbg!5e0!3m2!1svi!2sus!4v1763627868891!5m2!1svi!2sus"},height:{type:[String,Number],default:66}},setup(e){return(t,n)=>{const i=Ye("intersect-animate");return Se((B(),G("section",aP,[e.mapUrl!=""?(B(),G("iframe",{key:0,src:e.mapUrl,width:"100%",style:nt("border: 0; height: "+e.height+"vh"),allowfullscreen:"",loading:"lazy",referrerpolicy:"no-referrer-when-downgrade"},null,12,lP)):Oe("",!0)])),[[i,{animation:"fadeInUp"}]])}}},cP=Object.freeze(Object.defineProperty({__proto__:null,default:$v},Symbol.toStringTag,{value:"Module"})),x$=1,T$=4,C$=[{name:"sortOrder",label:"Vị trí Sắp xếp",align:"center",field:"sortOrder",sortable:!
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
  "page": "/",
  "index": 7,
  "props": {
   "mapUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3725.306156702649!2d105.76494307584036!3d20.980361289437955!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ad000a190fc9%3A0x232c9a6e56b3cda8!2zQ8O0bmcgdHkgVE5ISCBLaeG6v24gVHLDumMgJiBO4buZaSBUaOG6pXQgTlVUIERlc2lnbg!5e0!3m2!1svi!2s!4v1768634253344!5m2!1svi!2s",
   "height": "40"
  }
 },
 {
  "page": "/gioi-thieu",
  "index": 7,
  "props": {}
 },
 {
  "page": "/lien-he",
  "index": 2,
  "props": {}
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
