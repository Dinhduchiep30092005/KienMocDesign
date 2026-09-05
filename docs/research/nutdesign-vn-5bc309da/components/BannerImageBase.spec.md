# BannerImageBase Specification

## Overview
- **Target file:** `src/components/site/sections/BannerImageBase.tsx`
- **Scope attribute:** `data-v-62698c0c` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/dich-vu-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/BannerImageBase.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-62698c0c.css`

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
d with dedication.",subTitle:"Just leave a message – let our team take care of the rest..",form:{fullName:"Fullname",phone:"phone",email:"Email",title:"Title",content:"Content"}},UT={btn:DT,nav:FT,home:qT,aboutUs:BT,service:VT,project:jT,contact:HT},zT={en:UT,vi:$T},WT=yT({legacy:!1,locale:"vi",fallbackLocale:"en",messages:zT}),GT={mounted(e,t){const{animation:n="fadeInLeft",delay:i="0s",threshold:s=0}=t.value||{};e.style.setProperty("animation-delay",i),e.style.setProperty("animation-fill-mode","both");const r=new IntersectionObserver(([o],l)=>{o.isIntersecting&&(e.classList.add(n),l.unobserve(e))},{threshold:s});e.__vueIntersectionObserver__=r,r.observe(e)},unmounted(e){e.__vueIntersectionObserver__&&(e.__vueIntersectionObserver__.disconnect(),delete e.__vueIntersectionObserver__)}},KT={ratio:[String,Number]};function XT(e,t){return q(()=>{const n=Number(e.ratio||(t!==void 0?t.value:void 0));return isNaN(n)!==!0&&n>0?{paddingBottom:`${100/n}%`}:null})}function ua(){let e=null;const t=Le();function n(){e!==null&&(clearTimeout(e),e=null)}return Is(n),ut(n),{removeTimeout:n,registerTimeout(i,s){n(),hs(t)===!1&&(e=setTimeout(()=>{e=null,i()},s))}}}const QT=1.7778,wt=qt({name:"QImg",props:{...KT,src:String,srcset:String,sizes:String,alt:String,crossorigin:String,decoding:String,referrerpolicy:String,draggable:Boolean,loading:{type:String,default:"lazy"},loadingShowDelay:{type:[Number,String],default:0},fetchpriority:{type:String,default:"auto"},width:String,height:String,initialRatio:{type:[Number,String],default:QT},placeholderSrc:String,errorSrc:String,fit:{type:String,default:"cover"},position:{type:String,default:"50% 50%"},imgClass:String,imgStyle:Object,noSpinner:Boolean,noNativeMenu:Boolean,noTransition:Boolean,spinnerColor:String,spinnerSize:String},emits:["load","error"],setup(e,{slots:t,emit:n}){const i=se(e.initialRatio),s=XT(e,i),r=Le(),{registerTimeout:o,removeTimeout:l}=ua(),{registerTimeout:a,removeTimeout:c}=ua(),u=q(()=>e.placeholderSrc!==void 0?{src:e.placeholderSrc}:null),f=q(()=>e.errorSrc!==void 0?{src:e.errorSrc,__qerror:!0}:null),p=[se(null),se(u.value)],d=se(0),m=se(!1),b=se(!1),S=q(()=>`q-img q-img--${e.noNativeMenu===!0?"no-":""}menu`),v=q(()=>({width:e.width,height:e.height})),h=q(()=>`q-img__image ${e.imgClass!==void 0?e.imgClass+" ":""}q-img__image--with${e.noTransition===!0?"out":""}-transition q-img__image--`),g=q(()=>({...e.imgStyle,objectFit:e.fit,objectPosition:e.position}));function y(){if(c(),e.loadingShowDelay===0){m.value=!0;return}a(()=>{m.value=!0},e.loadingShowDelay)}function _(){c(),m.value=!1}function w({target:C}){hs(r)===!1&&(l(),i.value=C.naturalHeight===0?.5:C.naturalWidth/C.naturalHeight,E(C,1))}function E(C,R){R===1e3||hs(r)===!0||(C.complete===!0?T(C):o(()=>{E(C,R+1)},50))}function T(C){hs(r)!==!0&&(d.value=d.value^1,p[d.value].value=null,_(),C.getAttribute("__qerror")!=="true"&&(b.value=!1),n("load",C.currentSrc||C.src))}function k(C){l(),_(),b.value=!0,p[d.value].value=f.value,p[d.value^1].value=u.value,n("error",C)}function x(C){const R=p[C].value,I={key:"img_"+C,class:h.value,style:g.value,alt:e.alt,crossorigin:e.crossorigin,decoding:e.decoding,referrerpolicy:e.referrerpolicy,height:e.height,width:e.width,loading:e.loading,fetchpriority:e.fetchpriority,"aria-hidden":"true",draggable:e.draggable,...R};return d.value===C?Object.assign(I,{class:I.class+"current",onLoad:w,onError:k}):I.class+="loaded",K("div",{class:"q-img__container absolute-full",key:"img"+C},K("img",I))}function L(){return m.value===!1?K("div",{key:"content",class:"q-img__content absolute-full q-anchor--skip"},rn(t[b.value===!0?"error":"default"])):K("div",{key:"loading",class:"q-img__loading absolute-full flex flex-center"},t.loading!==void 0?t.loading():e.noSpinner===!0?void 0:[K(Kr,{color:e.spinnerColor,size:e.spinnerSize})])}{let C=function(){ve(()=>e.src||e.srcset||e.sizes?{src:e.src,srcset:e.srcset,sizes:e.sizes}:null,R=>{l(),b.value=!1,R===null?(_(),p[d.value^1].value=u.value):y(),p[d.value].value=R},{immediate:!0})};Xn.value===!0?Qe(C):C()}return()=>{const C=[];return s.value!==null&&C.push(K("div",{key:"filler",style:s.value})),p[0].value!==null&&C.push(x(0)),p[1].value!==null&&C.push(x(1)),C.push(K(Ln,{name:"q-transition--fade"},L)),K("div",{key:"main",class:S.value,style:v.value,role:"img","aria-label":e.alt},C)}}}),pe="/assets/defaultNoImage_large-DToltCLk.png",JT={key:0,class:"heading-title text-weight-600 q-mb-md word-break text-center"},ZT={class:"image-container"},e1=["innerHTML"],t1={__name:"BannerImageBase",props:{backgroundImg:{type:String,default:pe},title:{type:String,default:"Tiêu đề"},descriptionImage:{type:String,default:""},alignContent:{type:String,default:"left"},maxWidth:{type:[String,Number],default:"100%"},maxHeight:{type:[String,Number],default:"none"}},setup(e){const t=e,n=q(()=>{const i=s=>typeof s=="number"?`${s}px`:s;return{"--banner-max-width":i(t.maxWidth),"--banner-max-height":i(t.maxHeight)}});return(i,s)=>{const r=Ye("intersect-animate");return Se((B(),G("section",{class:"banner-box",style:nt(n.value)},[e.title?(B(),G("h2",JT,Ee(e.title),1)):Oe("",!0),N("div",ZT,[re(wt,{src:e.backgroundImg,alt:"Banner",class:"banner-image"},null,8,["src"])]),e.descriptionImage!="<br>"?(B(),G("div",{key:1,class:"q-mt-md description-box",style:nt({textAlign:e.alignContent})},[N("div",{innerHTML:e.descriptionImage},null,8,e1)],4)):Oe("",!0)],4)),[[r,{animation:"fadeInUp"}]])}}},n1=De(t1,[["__scopeId","data-v-62698c0c"]]),i1=Object.freeze(Object.defineProperty({__proto__:null,default:n1},Symbol.toStringTag,{value:"Module"})),s1=["src"],r1={cla
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.banner-box[data-v-62698c0c]{width:100%;max-width:var(--banner-max-width);margin:0 auto;overflow:hidden}
.image-container[data-v-62698c0c]{width:100%;max-height:var(--banner-max-height);overflow:hidden;position:relative}
.banner-image[data-v-62698c0c]{width:100%;height:100%;object-fit:cover;transition:transform .5s ease}
@media (max-width: 768px){.description-box[data-v-62698c0c]{padding:0 16px}[data-v-62698c0c] .title-large{font-size:clamp(1.25rem,5vw,2rem)}}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/dich-vu",
  "index": 2,
  "props": {
   "descriptionImage": "",
   "alignContent": "left",
   "maxHeight": "100%",
   "maxWidth": "1200px",
   "backgroundImg": "/files/b6cc0d43-2595-457d-a97a-18afaa26fc6d.png",
   "title": ""
  }
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
