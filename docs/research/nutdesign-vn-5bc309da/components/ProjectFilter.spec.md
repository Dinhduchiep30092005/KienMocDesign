# ProjectFilter Specification

## Overview
- **Target file:** `src/components/site/sections/ProjectFilter.tsx`
- **Scope attribute:** `data-v-cd40af63` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/(see the page screenshots in that folder)`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/ProjectFilter.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-cd40af63.css`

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
er:${e.backdropFilter};-webkit-backdrop-filter:${e.backdropFilter}`:"")),{showPortal:y,hidePortal:_,portalIsAccessible:w,renderPortal:E}=BM(s,r,ce,"dialog"),{hide:T}=NM({showing:o,hideOnRouteChange:p,handleShow:z,handleHide:j,processOnMount:!0}),{addToHistory:k,removeFromHistory:x}=OM(o,T,p),L=q(()=>`q-dialog__inner flex no-pointer-events q-dialog__inner--${e.maximized===!0?"maximized":"minimized"} q-dialog__inner--${e.position} ${GM[e.position]}`+(l.value===!0?" q-dialog__inner--animating":"")+(e.fullWidth===!0?" q-dialog__inner--fullwidth":"")+(e.fullHeight===!0?" q-dialog__inner--fullheight":"")+(e.square===!0?" q-dialog__inner--square":"")),C=q(()=>o.value===!0&&e.seamless!==!0),R=q(()=>e.autoClose===!0?{onClick:ne}:{}),I=q(()=>[`q-dialog fullscreen no-pointer-events q-dialog--${C.value===!0?"modal":"seamless"}`,i.class]);ve(()=>e.maximized,Q=>{o.value===!0&&_e(Q)}),ve(C,Q=>{d(Q),Q===!0?(WM(te),zM(Z)):(Am(te),Im(Z))});function z(Q){var V;k(),c=e.noRefocus===!1&&document.activeElement!==null?document.activeElement:null,_e(e.maximized),y(),l.value=!0,e.noFocus!==!0?((V=document.activeElement)==null||V.blur(),b(U)):S(),m(()=>{if(s.proxy.$q.platform.is.ios===!0){if(e.seamless!==!0&&document.activeElement){const{top:ae,bottom:le}=document.activeElement.getBoundingClientRect(),{innerHeight:fe}=window,xe=window.visualViewport!==void 0?window.visualViewport.height:fe;ae>0&&le>xe/2&&(document.scrollingElement.scrollTop=Math.min(document.scrollingElement.scrollHeight-xe,le>=fe?1/0:Math.ceil(document.scrollingElement.scrollTop+le-xe/2))),document.activeElement.scrollIntoView()}f=!0,r.value.click(),f=!1}y(!0),l.value=!1,n("show",Q)},e.transitionDuration)}function j(Q){S(),x(),de(!0),l.value=!0,_(),c!==null&&((((Q==null?void 0:Q.type.indexOf("key"))===0?c.closest('[tabindex]:not([tabindex^="-"])'):void 0)||c).focus(),c=null),m(()=>{_(!0),l.value=!1,n("hide",Q)},e.transitionDuration)}function U(Q){Za(()=>{let V=r.value;if(V!==null){if(Q!==void 0){const ae=V.querySelector(Q);if(ae!==null){ae.focus({preventScroll:!0});return}}V.contains(document.activeElement)!==!0&&(V=V.querySelector("[autofocus][tabindex], [data-autofocus][tabindex]")||V.querySelector("[autofocus] [tabindex], [data-autofocus] [tabindex]")||V.querySelector("[autofocus], [data-autofocus]")||V,V.focus({preventScroll:!0}))}})}function D(Q){Q&&typeof Q.focus=="function"?Q.focus({preventScroll:!0}):U(),n("shake");const V=r.value;V!==null&&(V.classList.remove("q-animate--scale"),V.classList.add("q-animate--scale"),a!==null&&clearTimeout(a),a=setTimeout(()=>{a=null,r.value!==null&&(V.classList.remove("q-animate--scale"),U())},170))}function Z(){e.seamless!==!0&&(e.persistent===!0||e.noEscDismiss===!0?e.maximized!==!0&&e.noShake!==!0&&D():(n("escapeKey"),T()))}function de(Q){a!==null&&(clearTimeout(a),a=null),(Q===!0||o.value===!0)&&(_e(!1),e.seamless!==!0&&(d(!1),Am(te),Im(Z))),Q!==!0&&(c=null)}function _e(Q){Q===!0?u!==!0&&(Lo<1&&document.body.classList.add("q-body--dialog"),Lo++,u=!0):u===!0&&(Lo<2&&document.body.classList.remove("q-body--dialog"),Lo--,u=!1)}function ne(Q){f!==!0&&(T(Q),n("click",Q))}function Ie(Q){e.persistent!==!0&&e.noBackdropDismiss!==!0?T(Q):e.noShake!==!0&&D()}function te(Q){e.allowFocusOutside!==!0&&w.value===!0&&YS(r.value,Q.target)!==!0&&U('[tabindex]:not([tabindex="-1"])')}Object.assign(s.proxy,{focus:U,shake:D,__updateRefocusTarget(Q){c=Q||null}}),ut(de);function ce(){return K("div",{role:"dialog","aria-modal":C.value===!0?"true":"false",...i,class:I.value},[K(Ln,{name:"q-transition--fade",appear:!0},()=>C.value===!0?K("div",{class:"q-dialog__backdrop fixed-full",style:g.value,"aria-hidden":"true",tabindex:-1,onClick:Ie}):null),K(Ln,v.value,()=>o.value===!0?K("div",{ref:r,class:L.value,style:h.value,tabindex:-1,...R.value},rn(t.default)):null)])}return E}}),YM={class:"fillter q-py-lg text-right project-fillter-box"},KM={class:"text-center q-mb-xl"},XM={class:"elementor-container q-mx-auto"},QM={class:"row q-col-gutter-md"},JM={class:"q-ml-sm"},sy={__name:"ProjectFilter",setup(e){const{fetchCategory:t}=wi(),n=se(!1),i=se([]);return Qe(async()=>{try{var s=await t();if(s){const r=s.find(o=>o.slug==="du-an");i.value=s.filter(o=>o.parentId===r.id)}}catch(r){console.log(r.message)}}),(s,r)=>{const o=On("router-link"),l=Ye("intersect-animate");return Se((B(),G("section",YM,[re(ct,{flat:"",dense:"",onClick:r[0]||(r[0]=a=>n.value=!0),rounded:"",class:"btn-filter"},{default:Te(()=>[r[3]||(r[3]=N("span",{class:"q-mr-md"},"Lọc dự án",-1)),re(St,{name:"tune",size:"20px"})]),_:1,__:[3]}),re(iy,{modelValue:n.value,"onUpdate:modelValue":r[2]||(r[2]=a=>n.value=a),position:"bottom","transition-show":"slide-up","transition-hide":"slide-down",class:"no-scroll"},{default:Te(()=>[re(ey,{class:"bg-grey-1 q-pa-lg full-width"},{default:Te(()=>[N("div",KM,[re(St,{name:"keyboard_arrow_down",size:"32px",class:"cursor-pointer",onClick:r[1]||(r[1]=a=>n.value=!1)})]),N("div",XM,[N("div",QM,[(B(!0),G(Ce,null,Xe(i.value,a=>(B(),G("div",{class:"col-12 col-md-3",key:a},[re(o,{class:"item-link flex items-center text-underline-none text-black",to:a.slug},{default:Te(()=>[re(St,{name:"adjust",size:"14px"}),N("span",JM,Ee(a.name),1)]),_:2},1032,["to"])]))),128))])])]),_:1})]),_:1},8,["modelValue"])])),[[l,{animation:"fadeInRight"}]])}}},ZM=Object.freeze(Object.defineProperty({__proto__:null,default:sy},Symbol.toStringTag,{value:"Module"})),eN=["src"],tN={class:"absolute-full flex flex-center column text-center text-white"},nN={class:"text-weight-600 word-break"},iN=["innerHTML"],sN={class:"search-container"},rN={class:"search-form__container"},oN={key:0,class:"box-project"},aN={class:"overlay-custom absolute-full flex flex-center column text-center q-pa-xl"},lN={class:"title-project text-uppercase text-white q-mb-md"},cN={class:"relative-position cursor-pointer"},uN={class:"flex flex-center column text-center q-pa-md"},dN={class:"title-project text-uppercase q-mb-sm"},fN={key:1,class:"text-center"},mN={key:2,class:"row justify-center q-mt-lg"},pN={__name:"ProjectSearch",props:{title:{type:String,default:"Tiêu Đề"},content:{type:String,default:"<p>Mô tả</p>"},image:{type:String,default:pe},height:{type:[String,Number],default:72},projects:{type:Array,default:()=>[]},perPage:{type:[String,Number],default:6}},setup(e){const t=e,n=se(1),i=se(null),s=se([]),r=se(""),{fetchPost:o}=Qi(),{getCategory:l}=wi(),a=v=>typeof v!="string"?null:v.startsWith("post-")?{type:"post",id:Number(v.slice(5))}:v.startsWith("cat-")?{type:"cat",id:Number(v.slice(4))}:null,c=async v=>{if(!(v!=null&&v.length))return[];const h=await o({ids:v});return(h==null?void 0:h.data)??h??[]},u=async v=>{if(!(v!=null&&v.length))return[];const h=await l({ids:v});return(h==null?void 0:h.data)??h??[]},f=async v=>{try{n.value=1;const h=(v||[]).map(a).filter(x=>x&&Number.isFinite(x.id));if(h.length===0&&Array.isArray(v)&&v.length>0&&typeof v[0]=="object"){s.value=v;return}const g=[...new Set(h.filter(x=>x.type==="cat").map(x=>x.id))],y=[...new Set(h.filter(x=>x.type==="post").map(x=>x.id))],[_,w]=await Promise.all([u(g),c(y)]),E=new Map((_||[]).map(x=>[x.id,x])),T=new Map((w||[]).map(x=>[x.id,x])),k=[];for(const x of h)if(x.type==="cat"){const L=E.get(x.id);L&&k.push({...L,name:L.name,slug:L.slug,backgroundImg:L.backgroundImg})}else if(x.type==="post"){const L=T.get(x.id);L&&k.push({...L,name:L.name,slug:L.slug,backgroundImg:L.backgroundImg})}s.value=k}catch(h){console.error("Lỗi khi loadByIds:",h),s.value=[]}},p=v=>(v??"").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim(),d=q(()=>{const v=p(r.value);return v?s.value.filter(h=>{const g=p(h==null?void 0:h.name),y=p(h==null?void 0:h.slug);return g.includes(v)||y.includes(v)}):s.value}),m=q(()=>Number(t.perPage)),b=q(()=>Math.ceil(d.value.length/m.value)),S=q(()=>{const v=(n.value-1)*m.value,h=v+m.value;return d.value.slice(v,h)});return ve(r,()=>{n.value=1}),ve(()=>t.projects,v=>{f(v)},{immediate:!0,deep:!0}),ve(n,async()=>{await He(),window.scrollTo({top:0,behavior:"auto"})}),(v,h)=>{const g=On("router-link"),y=Ye("intersect-animate");return B(),G("section",null,[Se((B(),G("div",{class:"banner-box relative-position",style:nt({height:e.height+"vh"}),ref:"newsSection"},[N("img",{src:e.image,alt:"Banner",class:"banner-image"},null,8,eN),h[3]||(h[3]=N("div",{class:"overlay-custom-banner absolute-full"},null,-1)),N("div",tN,[N("h1",nN,Ee(e.title),1),N("div",{class:"text-body1 word-break",innerHTML:e.content},null,8,iN),N("div",sN,[N("div",rN,[h[2]||(h[2]=N("div",{class:"search-form__icon"},[N("i",{class:"fas fa-search"})],-1)),Se(N("input",{id:"search-form",placeholder:"Tìm kiếm...",class:"search-form__input",type:"search","onUpdate:modelValue":h[0]||(h[0]=_=>r.value=_)},null,512),[[pn,r.value,void 0,{trim:!0}]])])])])],4)),[[y,{animation:"fadeInUp"}]]),re(sy),Se((B(),G("div",{class:be(["project-box q-pt-md",v.$q.screen.lt.md?"q-px-md":"q-px-xl"]),ref_key:"projectSection",ref:i},[d.value.length>0?(B(),G("div",oN,[(B(!0),G(Ce,null,Xe(S.value,_=>(B(),G("div",{key
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.banner-box[data-v-cd40af63]{width:100%;position:relative;overflow:hidden;transition:.5s}
.banner-image[data-v-cd40af63]{width:100%;height:100%;object-fit:cover;transition:transform .5s ease}
.text-body1[data-v-cd40af63]{line-height:1.8;max-width:600px}
.overlay-custom-banner[data-v-cd40af63]{background-color:#0009}
.project-box[data-v-cd40af63]{padding:0% 5% 5%}
.project-card[data-v-cd40af63]{overflow:hidden;display:block;text-decoration:none;color:#000;height:100%}
.project-image[data-v-cd40af63]{object-fit:cover;max-height:520px;transition:transform .4s ease;overflow:hidden;height:100%}
.project-card:hover .project-image[data-v-cd40af63]{transform:scale(1.05)}
.overlay-custom[data-v-cd40af63]{background-color:#000000a6;opacity:0;transition:opacity 1.2s ease}
.project-card:hover .overlay-custom[data-v-cd40af63]{opacity:1}
.title-project[data-v-cd40af63]{font-size:1.1rem}
.lbl-project-pc[data-v-cd40af63]{padding-top:12px;padding-bottom:12px;margin:0 0 20px}
.lbl-project-sp[data-v-cd40af63]{padding-top:12px;padding-bottom:12px}
.lbl-project-pc[data-v-cd40af63],.lbl-project-sp[data-v-cd40af63]{font-size:.7rem;font-weight:600}
.box-project[data-v-cd40af63]{display:grid;grid-template-columns:repeat(2,1fr);grid-gap:30px}
.search-container[data-v-cd40af63]{margin-top:28px;width:100%;display:flex;justify-content:center}
.search-form__container[data-v-cd40af63]{position:relative;width:600px;max-width:90%}
.search-form__input[data-v-cd40af63]{width:100%;height:40px;padding-left:46px;padding-right:20px;border-radius:4px;border:1px solid rgba(255,255,255,.6);background:transparent;color:#fff;font-size:15px;-webkit-backdrop-filter:blur(1px);backdrop-filter:blur(1px);outline:none;transition:all .3s ease}
.search-form__input[data-v-cd40af63]::placeholder{color:#ffffffb3;font-weight:300}
.search-form__input[data-v-cd40af63]:focus{border-color:#fff}
.search-form__icon[data-v-cd40af63]{position:absolute;left:18px;top:50%;transform:translateY(-50%);color:#fff;font-size:16px;opacity:.8;pointer-events:none;z-index:1}
@media (max-width: 1024px){.box-project[data-v-cd40af63]{grid-template-columns:repeat(2,1fr);grid-gap:20px}.title-project[data-v-cd40af63]{font-size:.8rem}.project-image[data-v-cd40af63]{height:220px}}
@media (max-width: 768px){.box-project[data-v-cd40af63]{grid-template-columns:repeat(1,1fr);grid-gap:20px}.title-project[data-v-cd40af63]{font-size:.9rem}.lbl-project-sp[data-v-cd40af63]{font-size:.8rem}.search-form__container[data-v-cd40af63]{width:100%}.search-form__input[data-v-cd40af63]{height:46px;font-size:14px}}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/chung-cu",
  "index": 1,
  "props": {}
 },
 {
  "page": "/lien-ke",
  "index": 1,
  "props": {}
 },
 {
  "page": "/nha-pho",
  "index": 1,
  "props": {}
 },
 {
  "page": "/duplex",
  "index": 1,
  "props": {}
 },
 {
  "page": "/du-an-thuc-te",
  "index": 1,
  "props": {}
 },
 {
  "page": "/hinh-anh-thiet-ke",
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
