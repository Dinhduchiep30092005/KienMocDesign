# StrengthsSection Specification

## Overview
- **Target file:** `src/components/site/sections/StrengthsSection.tsx`
- **Scope attribute:** `data-v-17992931` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/home-strengths-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/StrengthsSection.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-17992931.css`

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
,C))},I=()=>{e.el&&typeof e.el!="string"&&(e.el.removeEventListener("pointerenter",L),e.el.removeEventListener("pointerleave",C))},z=()=>{vn().addEventListener("visibilitychange",x)},j=()=>{vn().removeEventListener("visibilitychange",x)};n("init",()=>{e.params.autoplay.enabled&&(R(),z(),w())}),n("destroy",()=>{I(),j(),e.autoplay.running&&E()}),n("_freeModeStaticRelease",()=>{(d||S)&&k()}),n("_freeModeNoMomentumRelease",()=>{e.params.autoplay.disableOnInteraction?E():T(!0,!0)}),n("beforeTransitionStart",(U,D,Z)=>{e.destroyed||!e.autoplay.running||(Z||!e.params.autoplay.disableOnInteraction?T(!0,!0):E())}),n("sliderFirstMove",()=>{if(!(e.destroyed||!e.autoplay.running)){if(e.params.autoplay.disableOnInteraction){E();return}p=!0,d=!1,S=!1,m=setTimeout(()=>{S=!0,d=!0,T(!0)},200)}}),n("touchEnd",()=>{if(!(e.destroyed||!e.autoplay.running||!p)){if(clearTimeout(m),clearTimeout(r),e.params.autoplay.disableOnInteraction){d=!1,p=!1;return}d&&e.params.cssMode&&k(),d=!1,p=!1}}),n("slideChange",()=>{e.destroyed||!e.autoplay.running||(b=!0)}),Object.assign(e.autoplay,{start:w,stop:E,pause:T,resume:k})}function FO(e){const{effect:t,swiper:n,on:i,setTranslate:s,setTransition:r,overwriteParams:o,perspective:l,recreateShadows:a,getEffectParams:c}=e;i("beforeInit",()=>{if(n.params.effect!==t)return;n.classNames.push(`${n.params.containerModifierClass}${t}`),l&&l()&&n.classNames.push(`${n.params.containerModifierClass}3d`);const f=o?o():{};Object.assign(n.params,f),Object.assign(n.originalParams,f)}),i("setTranslate _virtualUpdated",()=>{n.params.effect===t&&s()}),i("setTransition",(f,p)=>{n.params.effect===t&&r(p)}),i("transitionEnd",()=>{if(n.params.effect===t&&a){if(!c||!c().slideShadows)return;n.slides.forEach(f=>{f.querySelectorAll(".swiper-slide-shadow-top, .swiper-slide-shadow-right, .swiper-slide-shadow-bottom, .swiper-slide-shadow-left").forEach(p=>p.remove())}),a()}});let u;i("virtualUpdate",()=>{n.params.effect===t&&(n.slides.length||(u=!0),requestAnimationFrame(()=>{u&&n.slides&&n.slides.length&&(s(),u=!1)}))})}function qO(e,t){const n=qu(t);return n!==t&&(n.style.backfaceVisibility="hidden",n.style["-webkit-backface-visibility"]="hidden"),n}function Sm(e,t,n){const i=`swiper-slide-shadow${n?`-${n}`:""}${` swiper-slide-shadow-${e}`}`,s=qu(t);let r=s.querySelector(`.${i.split(" ").join(".")}`);return r||(r=Dr("div",i.split(" ")),s.append(r)),r}function Vu({swiper:e,extendParams:t,on:n}){t({coverflowEffect:{rotate:50,stretch:0,depth:100,scale:1,modifier:1,slideShadows:!0}}),FO({effect:"coverflow",swiper:e,on:n,setTranslate:()=>{const{width:r,height:o,slides:l,slidesSizesGrid:a}=e,c=e.params.coverflowEffect,u=e.isHorizontal(),f=e.translate,p=u?-f+r/2:-f+o/2,d=u?c.rotate:-c.rotate,m=c.depth,b=_L(e);for(let S=0,v=l.length;S<v;S+=1){const h=l[S],g=a[S],y=h.swiperSlideOffset,_=(p-y-g/2)/g,w=typeof c.modifier=="function"?c.modifier(_):_*c.modifier;let E=u?d*w:0,T=u?0:d*w,k=-m*Math.abs(w),x=c.stretch;typeof x=="string"&&x.indexOf("%")!==-1&&(x=parseFloat(c.stretch)/100*g);let L=u?0:x*w,C=u?x*w:0,R=1-(1-c.scale)*Math.abs(w);Math.abs(C)<.001&&(C=0),Math.abs(L)<.001&&(L=0),Math.abs(k)<.001&&(k=0),Math.abs(E)<.001&&(E=0),Math.abs(T)<.001&&(T=0),Math.abs(R)<.001&&(R=0);const I=`translate3d(${C}px,${L}px,${k}px)  rotateX(${b(T)}deg) rotateY(${b(E)}deg) scale(${R})`,z=qO(c,h);if(z.style.transform=I,h.style.zIndex=-Math.abs(Math.round(w))+1,c.slideShadows){let j=u?h.querySelector(".swiper-slide-shadow-left"):h.querySelector(".swiper-slide-shadow-top"),U=u?h.querySelector(".swiper-slide-shadow-right"):h.querySelector(".swiper-slide-shadow-bottom");j||(j=Sm("coverflow",h,u?"left":"top")),U||(U=Sm("coverflow",h,u?"right":"bottom")),j&&(j.style.opacity=w>0?w:0),U&&(U.style.opacity=-w>0?-w:0)}}},setTransition:r=>{e.slides.map(l=>qu(l)).forEach(l=>{l.style.transitionDuration=`${r}ms`,l.querySelectorAll(".swiper-slide-shadow-top, .swiper-slide-shadow-right, .swiper-slide-shadow-bottom, .swiper-slide-shadow-left").forEach(a=>{a.style.transitionDuration=`${r}ms`})})},perspective:()=>!0,overwriteParams:()=>({watchSlidesProgress:!0})})}const BO={class:"q-mb-lg"},VO={class:"heading-title text-uppercase text-weight-600 text-center text-white"},jO={key:0,class:"block-strengths"},HO={class:"svg-wrap text-white"},UO={class:"text-center q-my-md text-weight-600 font-size-18 text-white"},zO={class:"item-summary text-white"},WO={key:1},GO={class:"svg-wrap text-white"},YO={class:"text-center q-my-md text-weight-600 font-size-18 text-white"},KO=["innerHTML"],XO={__name:"StrengthsSection",props:{title:{type:String,default:"Triết lý thiết kế của NUT Design"},items:{type:Array,default:()=>[]},backgroundImg:{type:String,default:pe},minHeight:{type:[String,Number],default:320}},setup(e){const t=e,n=q(()=>({opacity:1,minHeight:typeof t.minHeight=="number"?`${t.minHeight}px`:t.minHeight,backgroundImage:t.backgroundImg?`url("${t.backgroundImg}")`:"none",backgroundSize:"cover",backgroundPosition:"center",backgroundRepeat:"no-repeat"}));return(i,s)=>{const r=Ye("intersect-animate");return Se((B(),G("section",{class:"bazzo-strengths relative-position",style:nt(n.value)},[s[0]||(s[0]=N("div",{class:"bg-overlay absolute-full"},null,-1)),N("div",{class:be(["container q-px-md q-px-xl-lg","relative-position"])},[N("div",BO,[N("h2",VO,Ee(e.title),1)]),i.$q.screen.lt.sm?(B(),G("div",WO,[re(ge(Jr),{modules:[ge(eo)],loop:!0,speed:1e3,autoplay:{delay:5e3,disableOnInteraction:!1,pauseOnMouseEnter:!0}},{default:Te(()=>[(B(!0),G(Ce,null,Xe(e.items,(o,l)=>(B(),Ze(ge(Zr),{key:l},{default:Te(()=>[(B(),Ze(Ko(o!=null&&o.slug?"a":"div"),{class:"item-card block full-width text-underline-none",href:(o==null?void 0:o.slug)||void 0,target:o!=null&&o.slug?"_self":void 0,rel:o!=null&&o.slug?"noopener":void 0},{default:Te(()=>[N("div",{class:be(i.$q.screen.lt.md?"q-pa-sm":"q-pa-lg")},[N("div",GO,[o.icon?(B(),Ze(wt,{key:0,src:o.icon,alt:"",class:"icon svg-icon"},null,8,["src"])):Oe("",!0)]),N("div",YO,Ee(o.title),1),N("div",{class:"item-summary text-white",innerHTML:o.content},null,8,KO)],2)]),_:2},1032,["href","target","rel"]))]),_:2},1024))),128))]),_:1},8,["modules"])])):(B(),G("div",jO,[(B(!0),G(Ce,null,Xe(e.items,(o,l)=>(B(),G("div",{key:l,class:"col-12 col-md-4"},[(B(),Ze(Ko(o!=null&&o.slug?"a":"div"),{class:"item-card block full-width text-underline-none",href:(o==null?void 0:o.slug)||void 0,target:o!=null&&o.slug?"_self":void 0,rel:o!=null&&o.slug?"noopener":void 0},{default:Te(()=>[N("div",{class:be(i.$q.screen.lt.md?"q-pa-sm":"q-pa-lg")},[N("div",HO,[o.icon?(B(),Ze(wt,{key:0,src:o.icon,alt:"",class:"icon svg-icon"},null,8,["src"])):Oe("",!0)]),N("div",UO,Ee(o.title),1),N("div",zO,Ee(o.content),1)],2)]),_:2},1032,["href","target","rel"]))]))),128))]))])],4)),[[r,{animation:"fadeInUp"}]])}}},QO=De(XO,[["__scopeId","data-v-17992931"]]),JO=Object.freeze(Object.defineProperty({__proto__:null,default:QO},Symbol.toStringTag,{value:"Module"})),xo="/assets/defaul
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.bazzo-strengths[data-v-17992931]{width:100%;padding:48px 0}
.bg-overlay[data-v-17992931]{background:#0009}
.item-card[data-v-17992931]{border-radius:14px;color:#111;transition:transform .18s ease,box-shadow .18s ease}
.item-card .icon[data-v-17992931]{position:absolute;transform:translate(-50%,-50%);left:50%;top:50%;animation:4s ease-in-out 0s normal none infinite running chang-rotage-anim-1;transition:all .18s ease}
.svg-wrap[data-v-17992931]{width:60px;height:60px;border-radius:16px;margin:0 auto;position:relative;display:inherit}
.block-strengths[data-v-17992931]{display:grid;grid-template-columns:repeat(3,1fr);grid-gap:50px}
@media (max-width: 1024px){.svg-wrap[data-v-17992931]{width:50px;height:50px}}
@media (max-width: 768px){.svg-wrap[data-v-17992931]{width:40px;height:40px}.block-strengths[data-v-17992931]{display:grid;grid-template-columns:repeat(1,1fr);grid-gap:20px}}
.item-summary[data-v-17992931]{text-align:center;line-height:1.6}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/",
  "index": 5,
  "props": {
   "items": [
    {
     "title": "Công Năng",
     "content": "Tối ưu không gian, đáp ứng trọn vẹn nhu cầu và sự thoải mái của gia chủ.",
     "slug": null,
     "icon": "/assets/functionality-XkmPvtnU.svg"
    },
    {
     "title": "Thẩm Mỹ",
     "content": "Kiến tạo phong cách hiện đại, tinh tế và mang đậm dấu ấn cá nhân.",
     "slug": null,
     "icon": "/assets/aesthetics-B5pk6dQ1.svg"
    },
    {
     "title": "Phù Hợp",
     "content": "Giải pháp thiết kế & thi công phù hợp với từng gia chủ.",
     "slug": null,
     "icon": "/assets/suitability-4pmbKRI3.svg"
    }
   ],
   "backgroundImg": "/files/fafadbb1-2aa4-40e3-b5c1-1b11824dd2ae.jpg"
  }
 },
 {
  "page": "/dich-vu",
  "index": 4,
  "props": {
   "items": [
    {
     "title": "Nhất quán Thiết kế & Thi công",
     "content": "Quy trình xuyên suốt từ thiết kế, kĩ thuật, sản xuất, thi công, giám sát, nghiệm thu và bảo hành",
     "slug": null,
     "icon": "/assets/functionality-XkmPvtnU.svg"
    },
    {
     "title": "Quản lý tiến độ và chất lượng",
     "content": "Kiểm soát tiến độ, đảm bảo chất lượng từng giai đoạn tối ưu hiệu suất thi công",
     "slug": null,
     "icon": "/assets/aesthetics-B5pk6dQ1.svg"
    },
    {
     "title": "Tối ưu chi phí – minh bạch ngân sách",
     "content": "Với quy trình khép kín, các hạng mục được dự trù rõ ràng, hạn chế phát sinh ngoài ý muốn và đảm bảo chi phí trong tầm kiểm soát.",
     "slug": null,
     "icon": "/assets/suitability-4pmbKRI3.svg"
    }
   ],
   "title": "Thiết kế & thi công trọn gói",
   "backgroundImg": "/files/1c89acad-ebb5-45fd-b36d-11f7674d58dc.jpg"
  }
 },
 {
  "page": "/thiet-ke-thi-cong-tron-goi",
  "index": 3,
  "props": {
   "items": [
    {
     "title": "Nhất quán Thiết kế & Thi công ",
     "content": "Quy trình xuyên suốt từ thiết kế, kĩ thuật, sản xuất, thi công, giám sát, nghiệm thu và bảo hành",
     "slug": null,
     "icon": "/assets/functionality-XkmPvtnU.svg"
    },
    {
     "title": "Quản lý tiến độ và chất lượng",
     "content": "Kiểm soát tiến độ, đảm bảo chất lượng từng giai đoạn tối ưu hiệu suất thi công",
     "slug": null,
     "icon": "/assets/aesthetics-B5pk6dQ1.svg"
    },
    {
     "title": "Tối ưu chi phí – minh bạch ngân sách",
     "content": "Với quy trình khép kín, các hạng mục được dự trù rõ ràng, hạn chế phát sinh ngoài ý muốn và đảm bảo chi phí trong tầm kiểm soát.",
     "slug": null,
     "icon": "/assets/suitability-4pmbKRI3.svg"
    }
   ],
   "title": "Thiết kế & thi công trọn gói",
   "backgroundImg": "/files/278acf62-aac4-41a7-9174-932d6cd93532.jpg"
  }
 },
 {
  "page": "/bao-hanh-va-bao-tri",
  "index": 3,
  "props": {
   "items": [
    {
     "title": "Công Năng",
     "content": "Tối ưu không gian, đáp ứng trọn vẹn nhu cầu và sự thoải mái của gia chủ.",
     "slug": null,
     "icon": "/assets/functionality-XkmPvtnU.svg"
    },
    {
     "title": "Thẩm Mỹ",
     "content": "Kiến tạo phong cách hiện đại, tinh tế và mang đậm dấu ấn cá nhân.",
     "slug": null,
     "icon": "/assets/aesthetics-B5pk6dQ1.svg"
    },
    {
     "title": "Phù Hợp",
     "content": "Giải pháp thiết kế & thi công phù hợp với từng gia chủ.",
     "slug": null,
     "icon": "/assets/suitability-4pmbKRI3.svg"
    }
   ],
   "backgroundImg": "/files/d76361d6-04d9-4aef-84fd-ed514c11b67a.jpg"
  }
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
