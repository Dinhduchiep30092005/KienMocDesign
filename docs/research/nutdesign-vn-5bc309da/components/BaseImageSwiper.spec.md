# BaseImageSwiper Specification

## Overview
- **Target file:** `src/components/site/sections/BaseImageSwiper.tsx`
- **Scope attribute:** `data-v-c9728ea4` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/home-hero-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/BaseImageSwiper.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-c9728ea4.css`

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
Object.freeze(Object.defineProperty({__proto__:null,default:bN},Symbol.toStringTag,{value:"Module"})),SN=["src","alt"],wN={__name:"BaseImageSwiper",props:{images:{type:Array,required:!1,default:()=>[{backgroundImg:pe},{backgroundImg:pe},{backgroundImg:pe},{backgroundImg:pe},{backgroundImg:pe}]}},setup(e){const t={320:{slidesPerView:1},480:{slidesPerView:1.3},768:{slidesPerView:1},1024:{slidesPerView:1}};return(n,i)=>(B(),G("section",null,[re(ge(Jr),{modules:[ge(el),ge(eo),ge(Vu)],"slides-per-view":1,"centered-slides":!0,loop:!0,autoplay:{delay:5e3,disableOnInteraction:!1,pauseOnMouseEnter:!0},navigation:!0,speed:1500,effect:"coverflow",class:be(["w-100",n.$q.screen.lt.md?"fullscreen-swiper-sm":"fullscreen-swiper-lg"]),breakpoints:t,"coverflow-effect":{stretch:0,rotate:0,depth:0,modifier:1,scale:1.2}},{default:Te(()=>[(B(!0),G(Ce,null,Xe(e.images,(s,r)=>(B(),Ze(ge(Zr),{key:r},{default:Te(()=>[N("img",{src:s.backgroundImg,class:"slide-logo w-100 h-100",alt:"Ảnh "+r},null,8,SN)]),_:2},1024))),128))]),_:1},8,["modules","class"])]))}},EN=De(wN,[["__scopeId","data-v-c9728ea4"]]),xN=Object.freeze(Object.defineProperty({__proto__:null,default:EN},Symbol.toStringTag,{value:"Module"})),TN={class:"relative-position w-100"},CN=["src","alt"],kN={key:0,class:"view-fullscreen"},PN={__nam
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.fullscreen-swiper-lg[data-v-c9728ea4]{height:100vh}
.fullscreen-swiper-sm[data-v-c9728ea4]{height:60vh}
.slide-logo[data-v-c9728ea4]{object-fit:cover}
[data-v-c9728ea4] .swiper-button-next,[data-v-c9728ea4] .swiper-button-prev{width:40px;height:80px;background-repeat:no-repeat;background-position:center;background-size:80%;transition:all .3s ease}
[data-v-c9728ea4] .swiper-button-next svg,[data-v-c9728ea4] .swiper-button-prev svg{display:none}
[data-v-c9728ea4] .swiper-button-next:hover,[data-v-c9728ea4] .swiper-button-prev:hover{background-size:82%}
[data-v-c9728ea4] .swiper-button-next{background-image:url("data:image/svg+xml,%3c?xml%20version='1.0'%20encoding='UTF-8'%20standalone='no'?%3e%3c!--%20Created%20with%20Inkscape%20(http://www.inkscape.org/)%20--%3e%3csvg%20width='40'%20height='80'%20viewBox='0%200%2010.583333%2021.166667'%20version='1.1'%20xmlns='http://www.w3.org/2000/svg'%20xmlns:svg='http://www.w3.org/2000/svg'%3e%3cg%3e%3cpath%20style='color:%23000000;fill:%23F1EADA;stroke-linecap:round;stroke-linejoin:round;-inkscape-stroke:none'%20d='M%202.7851563,0.0234375%20A%20-0.24083699,0.24083699%200%200%200%202.6679688,0.34179688%20L%207.4316406,10.583984%202.6679688,20.824219%20a%20-0.24083699,0.24083699%200%200%200%200.1171875,0.320312%20-0.24083699,0.24083699%200%200%200%200.3203125,-0.117187%20L%207.9160156,10.685547%20a%20-0.24086108,0.24086108%200%200%200%200,-0.203125%20L%203.1054688,0.13867187%20A%20-0.24083699,0.24083699%200%200%200%202.7851563,0.0234375%20Z'%20/%3e%3c/g%3e%3c/svg%3e")}
[data-v-c9728ea4] .swiper-button-prev{background-image:url("data:image/svg+xml,%3c?xml%20version='1.0'%20encoding='UTF-8'%20standalone='no'?%3e%3c!--%20Created%20with%20Inkscape%20(http://www.inkscape.org/)%20--%3e%3csvg%20width='40'%20height='80'%20viewBox='0%200%2010.583333%2021.166667'%20version='1.1'%20xmlns='http://www.w3.org/2000/svg'%20xmlns:svg='http://www.w3.org/2000/svg'%3e%3cg%3e%3cpath%20style='color:%23000000;fill:%23F1EADA;stroke-linecap:round;stroke-linejoin:round;-inkscape-stroke:none'%20d='M%207.7987488,0.0234375%20A%20-0.24083699,0.24083699%200%200%201%207.9159363,0.34179688%20L%203.1522645,10.583984%207.9159363,20.824219%20A%20-0.24083699,0.24083699%200%200%201%207.7987488,21.144531%20-0.24083699,0.24083699%200%200%201%207.4784363,21.027344%20L%202.6678895,10.685547%20a%20-0.24086108,0.24086108%200%200%201%200,-0.203125%20L%207.4784363,0.13867187%20A%20-0.24083699,0.24083699%200%200%201%207.7987488,0.0234375%20Z'%20/%3e%3c/g%3e%3c/svg%3e")}
@media (max-width: 1024px){[data-v-c9728ea4] .swiper-button-next,[data-v-c9728ea4] .swiper-button-prev{width:50px;height:50px}}
@media (max-width: 768px){[data-v-c9728ea4] .swiper-button-next,[data-v-c9728ea4] .swiper-button-prev{width:40px;height:40px}}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/",
  "index": 0,
  "props": {
   "images": [
    {
     "backgroundImg": "/files/2f3a0289-ef0e-47b6-974f-3176f3218ff5.jpg",
     "childName": {
      "__key": "1769079324000A_PK_004.0000.jpg2771264"
     }
    },
    {
     "backgroundImg": "/files/18109456-5679-4bb7-82f4-3463ca3f5402.jpg",
     "childName": {
      "__key": "1769079324000A_PK_001.0000.jpg2355605"
     }
    },
    {
     "backgroundImg": "/files/006f189d-5325-41d8-9cf0-8ca25e15f12a.jpg",
     "childName": {
      "__key": "1768968592000A_PK_006.0000.jpg2317661"
     }
    },
    {
     "backgroundImg": "/files/491bb6ca-eb37-46ee-8633-23c3cd43ed28.jpg",
     "childName": {
      "__key": "1768968590000A_PK_002.0000.jpg2213366"
     }
    },
    {
     "backgroundImg": "/files/baa9b1bc-48c0-484d-bceb-e53a1ce24150.jpg",
     "childName": {
      "__key": "1769079330000B_MS_004.0000.jpg2710219"
     }
    },
    {
     "backgroundImg": "/files/7b37ab27-193c-473e-a8cd-dc93249b64b8.jpg",
     "childName": {
      "__key": "1769079330000B_MS_006.0000.jpg2836549"
     }
    },
    {
     "backgroundImg": "/files/f08ab17a-6b36-466f-9307-8273bacb1bdc.jpg",
     "childName": {
      "__key": "1769483668000C_NC_003.0000.jpg2199041"
     }
    }
   ]
  }
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
