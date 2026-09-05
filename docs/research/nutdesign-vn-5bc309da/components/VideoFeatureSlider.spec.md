# VideoFeatureSlider Specification

## Overview
- **Target file:** `src/components/site/sections/VideoFeatureSlider.tsx`
- **Scope attribute:** `data-v-36040653` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/home-videos-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/VideoFeatureSlider.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-36040653.css`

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
Object.freeze(Object.defineProperty({__proto__:null,default:oR},Symbol.toStringTag,{value:"Module"})),lR={class:"q-pa-sm items-center"},cR={key:0,class:"row q-mb-xl"},uR={class:"video-wrapper overflow-hidden"},dR=["src"],fR={key:1},mR={class:"video-wrapper overflow-hidden"},pR=["id","src"],hR={key:2,class:"text-center q-mb-xl"},gR={__name:"VideoFeatureSlider",props:{button:{type:Object,default:null},videoUrls:{type:Array,default:()=>[{url:"https://www.youtube.com/embed/OVJeh6ZMgEU"},{url:"https://www.youtube.com/embed/ph_NupZDYeE"},{url:"https://www.youtube.com/embed/OVJeh6ZMgEU"}]}},setup(e){const t=se(null),n=se(null),i=e,{normalizedLink:s}=In(un(i.button,"slug")),r=c=>{let u=tl(c);return u.includes("?")?u+"&enablejsapi=1":u+"?enablejsapi=1"},o=c=>{n.value=c,c.params.pagination.el=t.value,c.pagination.destroy(),c.pagination.init(),c.pagination.render(),c.pagination.update()},l=c=>{n.value&&(c.data===1?(console.log("Video playing: Stop Swiper"),n.value.autoplay.stop()):(c.data===2||c.data===0)&&(console.log("Video paused/ended: Start Swiper"),n.value.autoplay.start()))},a=()=>{setTimeout(()=>{if(typeof YT>"u"||typeof window.YT.Player>"u"){console.log("YouTube API chưa sẵn sàng, thử lại sau 500ms..."),setTimeout(a,500);return}i.videoUrls.forEach((c,u)=>{const f=`youtube-iframe-${u}`;document.getElementById(f)&&new window.YT.Player(f,{events:{onStateChange:l}})})},1e3)};return Qe(()=>{if(document.getElementById("youtube-iframe-api"))a();else{const c=document.createElement("script");c.id="youtube-iframe-api",c.src="https://www.youtube.com/iframe_api";const u=document.getElementsByTagName("script")[0];u.parentNode.insertBefore(c,u),window.onYouTubeIframeAPIReady=()=>{a()}}}),(c,u)=>(B(),G("section",lR,[c.$q.screen.lt.md?(B(),G("div",fR,[re(ge(Jr),{onSwiper:o,modules:[ge(el),ge(Jv),ge(eo)],loop:!0,speed:1e3,autoplay:{delay:5e3,disableOnInteraction:!1,pauseOnMouseEnter:!0},pagination:{clickable:!0,el:t.value,bulletClass:"custom-bullet",bulletActiveClass:"custom-bullet-active"}},{default:Te(()=>[(B(!0),G(Ce,null,Xe(e.videoUrls,(f,p)=>(B(),Ze(ge(Zr),{key:p},{default:Te(()=>[N("div",mR,[N("iframe",{id:`youtube-iframe-${p}`,src:r(f.url),frameborder:"0",allow:"accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture",allowfullscreen:""},null,8,pR)])]),_:2},1024))),128))]),_:1},8,["modules","pagination"]),N("div",{ref_key:"paginationRef",ref:t,class:"custom-pagination q-mt-md"},null,512)])):(B(),G("div",cR,[(B(!0),G(Ce,null,Xe(e.videoUrls,(f,p)=>(B(),G("div",{key:p,class:"q-pa-sm col-12 col-md-4"},[N("div",uR,[N("iframe",{class:"w-full aspect-video",src:r(f.url),title:"Video giới thiệu",frameborder:"0",allow:"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",allowfullscreen:""},null,8,dR)])]))),128))])),e.button?(B(),G("div",hR,[re(ct,{rounded:"",class:"q-mt-md q-px-xl btn-dark text-uppercase",label:e.button.name,href:ge(s)},null,8,["label","href"])])):Oe("",!0)]))}},vR=De(gR,[["__scopeId","data-v-36040653"]]),yR=Object.freeze(Object.defineProperty({__proto__:null,default:vR},Symbol.toStringTag,{value:"Module"})),bR={class:"block-video q-mt-auto"},_R=["src"],SR={key:0,class:"text-center q-py-xl"},wR={__name:"V
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.video-wrapper[data-v-36040653]{position:relative;padding-bottom:56.25%;height:0}
.video-wrapper iframe[data-v-36040653]{position:absolute;top:0;left:0;width:100%;height:100%}
.custom-pagination[data-v-36040653]{display:flex;justify-content:center;pointer-events:auto;z-index:20;height:auto;align-items:center}
[data-v-36040653] .custom-bullet{width:6px;height:6px;background-color:#000;border-radius:50%;opacity:.9;transition:transform .25s ease,background .25s ease,opacity .25s ease;display:inline-block;margin:5px 10px;position:relative}
[data-v-36040653] .custom-bullet-active{position:relative;margin:7px;opacity:1}
[data-v-36040653] .custom-bullet:after,[data-v-36040653] .custom-bullet.custom-bullet-active:after{content:"";position:absolute;top:50%;left:50%;width:300%;height:300%;border:1px solid black;border-radius:50%;transform:translate(-50%,-50%);transition:.3s;opacity:0}
[data-v-36040653] .custom-bullet:hover:after,[data-v-36040653] .custom-bullet.custom-bullet-active:after{opacity:1}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/",
  "index": 4,
  "props": {
   "button": {
    "name": "Xem thêm",
    "slug": "video"
   },
   "videoUrls": [
    {
     "url": "https://www.youtube.com/embed/B78jOL-V3B4 "
    },
    {
     "url": "https://www.youtube.com/embed/3A3pWRRTg5Q"
    },
    {
     "url": "https://www.youtube.com/embed/CjgIEo8kjB4 "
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
