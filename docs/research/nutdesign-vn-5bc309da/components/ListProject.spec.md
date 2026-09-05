# ListProject Specification

## Overview
- **Target file:** `src/components/site/sections/ListProject.tsx`
- **Scope attribute:** `data-v-21516fc6` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/(see the page screenshots in that folder)`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/ListProject.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-21516fc6.css`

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
tion p(S){S.keyCode===13&&d(S)}function d(S){e.disable||(n("update:selected",!e.selected),n("click",S))}function m(S){(S.keyCode===void 0||S.keyCode===13)&&(Ht(S),e.disable===!1&&(n("update:modelValue",!1),n("remove")))}function b(){const S=[];c.value===!0&&S.push(K("div",{class:"q-focus-helper"})),o.value===!0&&S.push(K(St,{class:"q-chip__icon q-chip__icon--left",name:l.value}));const v=e.label!==void 0?[K("div",{class:"ellipsis"},[e.label])]:void 0;return S.push(K("div",{class:"q-chip__content col row no-wrap items-center q-anchor--skip"},og(t.default,v))),e.iconRight&&S.push(K(St,{class:"q-chip__icon q-chip__icon--right",name:e.iconRight})),e.removable===!0&&S.push(K(St,{class:"q-chip__icon q-chip__icon--remove cursor-pointer",name:a.value,...f.value.remove,onClick:m,onKeyup:m})),S}return()=>{if(e.modelValue===!1)return;const S={class:u.value,style:r.value};return c.value===!0&&Object.assign(S,f.value.chip,{onClick:d,onKeyup:p}),ag("div",S,b(),"ripple",e.ripple!==!1&&e.disable!==!0,()=>[[dg,e.ripple]])}}}),ZA={key:0,class:"text-center q-mb-lg"},eM={class:"block-feature-project"},tM={class:"relative-position cursor-pointer"},nM={class:"project-content flex flex-center column text-center q-pa-md"},iM={class:"text-uppercase q-mb-md text-black project-name"},sM={__name:"ListFeatureProject",props:{title:{type:String,default:"TIÊU ĐỀ"},items:{type:Array,default:()=>[]}},setup(e){const t=e,n=se([]),{fetchPost:i}=Qi(),{getCategory:s}=wi(),r=c=>typeof c!="string"?null:c.startsWith("post-")?{type:"post",id:Number(c.slice(5))}:c.startsWith("cat-")?{type:"cat",id:Number(c.slice(4))}:null,o=async c=>{if(!(c!=null&&c.length))return[];const u=await i({ids:c});return(u==null?void 0:u.data)??u??[]},l=async c=>{if(!(c!=null&&c.length))return[];const u=await s({ids:c});return(u==null?void 0:u.data)??u??[]},a=async c=>{try{const u=(c||[]).map(r).filter(h=>h&&Number.isFinite(h.id));if(u.length===0&&Array.isArray(c)&&c.length>0&&typeof c[0]=="object"){n.value=c;return}const f=[...new Set(u.filter(h=>h.type==="cat").map(h=>h.id))],p=[...new Set(u.filter(h=>h.type==="post").map(h=>h.id))],[d,m]=await Promise.all([l(f),o(p)]),b=new Map((d||[]).map(h=>[h.id,h])),S=new Map((m||[]).map(h=>[h.id,h])),v=[];for(const h of u)if(h.type==="cat"){const g=b.get(h.id);g&&v.push({...g,name:g.name,slug:g.slug,backgroundImg:g.backgroundImg})}else if(h.type==="post"){const g=S.get(h.id);g&&v.push({...g,name:g.name,slug:g.slug,backgroundImg:g.backgroundImg})}n.value=v}catch(u){console.error("Lỗi khi loadByIds:",u),n.value=[]}};return ve(()=>t.items,c=>{a(c)},{immediate:!0,deep:!0}),(c,u)=>{const f=On("router-link"),p=Ye("intersect-animate");return Se((B(),G("section",{class:be(["project-box",c.$q.screen.lt.md?"q-px-sm":"q-px-md"])},[e.title?(B(),G("div",ZA,[N("h2",{class:be(["heading-title text-weight-600 q-ma-none",c.$q.screen.lt.md?"q-py-lg":"q-py-xl"])},Ee(e.title),3)])):Oe("",!0),N("div",eM,[(B(!0),G(Ce,null,Xe(n.value,d=>(B(),G("div",{key:d.slug},[re(f,{to:"/"+d.slug,class:"text-underline-none project-card"},{default:Te(()=>[N("div",tM,[re(wt,{src:d.backgroundImg||ge(pe),alt:"Ảnh "+d.name,class:"project-image full-width",ratio:9/16},null,8,["src","alt"])]),N("div",nM,[re(qr,{outline:"","text-color":"brown-10",class:"q-mb-md q-px-lg text-weight-medium lbl-project"},{default:Te(()=>u[0]||(u[0]=[Kn(" DỰ ÁN ")])),_:1,__:[0]}),N("p",iM,Ee(d.name),1)])]),_:2},1032,["to"])]))),128))])],2)),[[p,{animation:"fadeInUp"}]])}}},rM=De(sM,[["__scopeId","data-v-dbba0b27"]]),oM=Object.freeze(Object.defineProperty({__proto__:null,default:rM},Symbol.toStringTag,{value:"Module"})),aM={class:"box-project"},lM={class:"overlay-custom absolute-full flex flex-center column text-center q-pa-xl"},cM={class:"title-project text-uppercase text-white q-mb-md"},uM={class:"relative-position cursor-pointer"},dM={class:"flex flex-center column text-center q-pa-md"},fM={class:"title-project text-uppercase q-mb-sm"},mM={key:0,class:"text-center"},pM={key:1,class:"row justify-center q-mt-lg"},hM={__name:"ListProject",props:{projects:{type:Array,default:()=>[]},perPage:{type:[String,Number],default:6}},setup(e){const t=e,n=se(1),i=se([]),{fetchPost:s}=Qi(),{getCategory:r}=wi(),o=d=>typeof d!="string"?null:d.startsWith("post-")?{type:"post",id:Number(d.slice(5))}:d.startsWith("cat-")?{type:"cat",id:Number(d.slice(4))}:null,l=async d=>{if(!(d!=null&&d.length))return[];const m=await s({ids:d});return(m==null?void 0:m.data)??m??[]},a=async d=>{if(!(d!=null&&d.length))return[];const m=await r({ids:d});return(m==null?void 0:m.data)??m??[]},c=async d=>{try{n.value=1;const m=(d||[]).map(o).filter(w=>w&&Number.isFinite(w.id));if(m.length===0&&Array.isArray(d)&&d.length>0&&typeof d[0]=="object"){i.value=d;return}const b=[...new Set(m.filter(w=>w.type==="cat").map(w=>w.id))],S=[...new Set(m.filter(w=>w.type==="post").map(w=>w.id))],[v,h]=await Promise.all([a(b),l(S)]),g=new Map((v||[]).map(w=>[w.id,w])),y=new Map((h||[]).map(w=>[w.id,w])),_=[];for(const w of m)if(w.type==="cat"){const E=g.get(w.id);E&&_.push({...E,name:E.name,slug:E.slug,backgroundImg:E.backgroundImg})}else if(w.type==="post"){const E=y.get(w.id);E&&_.push({...E,name:E.name,slug:E.slug,backgroundImg:E.backgroundImg})}i.value=_}catch(m){console.error("Lỗi khi loadByIds:",m),i.value=[]}},u=q(()=>Number(t.perPage)),f=q(()=>Math.ceil(i.value.length/u.value)),p=q(()=>{const d=(n.value-1)*u.value,m=d+u.value;return i.value.slice(d,m)});return ve(()=>t.projects,d=>{c(d)},{immediate:!0,deep:!0}),ve(n,async()=>{await He(),window.scrollTo({top:0,behavior:"auto"})}),(d,m)=>{const b=On("router-link"),S=Ye("intersect-animate");return Se((B(),G("section",{class:be(["project-box q-pt-md",d.$q.screen.lt.md?"q-px-md":"q-px-xl"])},[N("div",aM,[(B(!0),G(Ce,null,Xe(p.value,v=>(B(),G("div",{key:v.slug},[d.$q.screen.gt.sm?(B(),Ze(b,{key:0,class:"project-card relative-position cursor-pointer",to:"/"+v.slug},{default:Te(()=>[re(wt,{src:v.backgroundImg||ge(pe),alt:"Ảnh "+v.name,class:"project-image full-width"},null,8,["src","alt"]),N("div",lM,[re(qr,{outline:"",color:"white","text-color":"brown-10",class:"text-weight-medium bg-white text-black lbl-project-pc"},{default:Te(()=>m[1]||(m[1]=[Kn(" DỰ ÁN ")])),_:1,__:[1]}),N("div",cM,Ee(v.name),1),re(St,{color:"white",size:"24px",name:"add"})])]),_:2},1032,["to"])):(B(),Ze(b,{key:1,class:"project-card",to:"/"+v.slug},{default:Te(()=>[N("div",uM,[re(wt,{src:v.backgroundImg||ge(pe),alt:"Ảnh "+v.name,class:"project-image full-width"},null,8,["src","alt"])]),N("div",dM,[re(qr,{outline:"","text-color":"brown-10",class:"q-mb-md q-px-lg text-weight-medium lbl-project-sp"},{default:Te(()=>m[2]||(m[2]=[Kn(" DỰ ÁN ")])),_:1,__:[2]}),N("div",fM,Ee(v.name),1)])]),_:2},1032,["to"]))]))),128))]),p.value.length==0?(B(),G("div",mM," Không có dự án nào được hiển thị. ")):Oe("",!0),p.value.length>0?(B(),G("div",pM,[re(io,{modelValue:n.value,"onUpdate:modelValue":m[0]||(m[0]=v=>n.value=v),max:f.value,"direction-links":"","max-pages":5,"boundary-numbers":!1,color:"brown-10","active-color":"dark",rounded:"",class:"paging"},null,8,["modelValue","max"])])):Oe("",!0)],2)),[[S,{animation:"fadeInUp"}]])}}},gM=De(hM,[["__scopeId","data-v-21516fc6"]]),vM=Object.freeze(Object.defineProperty({__proto__:null,default:gM},Symbol.toStringTag,{value:"Module"})),yM={class:"content-image-block overflow-hidden"},bM={class:"container"},_M={class:"title"},SM=["innerHTML"],wM={class:"col right"},EM={class:"image-wrapper"},xM=["src","alt"],TM={class:"image-desc q-mt-md"},CM=["innerHTML"],kM={__name:"ProjectDetailSection",props:{title:{type:String,default:"Tiêu đề"},content:{type:String,default:null},image:{type:String,default:null},descriptionImage:{type:String,default:""},reverse:{type:Boolean,default:!1}},setup(e){return(t,n)=>{const i=Ye("intersect-animate");return B(),G("section",yM,[N("div",bM,[N("div",{class:be(["row",{reverse:e.reverse}])},[Se((B(),G("div",{class:be(["col left q-pb-md",t.$q.screen.lt.md?"":"q-px-xl"])},[N("h1",_M,Ee(e.title),1),N("div",{class:"content",innerHTML:e.content},null,8,SM)],2)),[[i,{animation:"fadeInLeft"}]]),Se((B(),G("div",wM,[N("div",EM,[N("img",{src:e.image,alt:"Ảnh "+(e.title||"")},null,8,xM)]),N("div",TM,[N("div",{innerHTML:e.descriptionImage},null,8,CM)])])),[[i,{animation:"fadeInRight"}]])],2)])])}}},PM=De(kM,[["__scopeId","data-v-2f865aa0"]]),LM=Object.freeze(Object.defineProperty({__proto__:null,default:PM},Symbol.toStringTag,{value:"Module"})),ey=qt({name:"QCard",props:{...to,tag:{type:String,default:"div"},square:Boolean,flat:Boolean,bordered:Boolean},setup(e,{slots:t}){const{proxy:{$q:n}}=Le(),i=no(e,n),s=q(()=>"q-card"+(i.value===!0?" q-card--dark q-dark":"")+(e.bordered===!0?" q-card--bordered":"")+(e.square===!0?" q-card--square no-border-radius":"")+(e.flat===!0?" q-card--flat no-shadow":""));return()=>K(e.tag,{class:s.value},rn(t.default))}});function OM(e,t,n){let i;function s(){i!==void 0&&(Pr.remove(i),i=void 0)}return ut(()=>{e.value===!0&&s()}),{removeFromHistory:s,addToHistory(){i={condition:()=>n.value===
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.project-box[data-v-21516fc6]{padding:0% 5% 5%}
.project-card[data-v-21516fc6]{overflow:hidden;display:block;text-decoration:none;color:#000;height:100%}
.project-image[data-v-21516fc6]{object-fit:cover;max-height:520px;transition:transform .4s ease;overflow:hidden;height:100%}
.project-card:hover .project-image[data-v-21516fc6]{transform:scale(1.05)}
.overlay-custom[data-v-21516fc6]{background-color:#000000a6;opacity:0;transition:opacity 1.2s ease}
.project-card:hover .overlay-custom[data-v-21516fc6]{opacity:1}
.title-project[data-v-21516fc6]{font-size:1.1rem}
.lbl-project-pc[data-v-21516fc6]{padding-top:12px;padding-bottom:12px;margin:0 0 20px}
.lbl-project-sp[data-v-21516fc6]{padding-top:12px;padding-bottom:12px}
.lbl-project-pc[data-v-21516fc6],.lbl-project-sp[data-v-21516fc6]{font-size:.7rem;font-weight:600}
.box-project[data-v-21516fc6]{display:grid;grid-template-columns:repeat(2,1fr);grid-gap:30px}
@media (max-width: 1024px){.box-project[data-v-21516fc6]{grid-template-columns:repeat(2,1fr);grid-gap:20px}.title-project[data-v-21516fc6]{font-size:.8rem}.project-image[data-v-21516fc6]{height:220px}}
@media (max-width: 768px){.box-project[data-v-21516fc6]{grid-template-columns:repeat(1,1fr);grid-gap:20px}.title-project[data-v-21516fc6]{font-size:.9rem}.lbl-project-sp[data-v-21516fc6]{font-size:.8rem}}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/chung-cu",
  "index": 2,
  "props": {
   "perPage": "12",
   "projects": [
    "post-76",
    "post-75",
    "post-70",
    "post-71",
    "post-72",
    "post-65",
    "post-57",
    "post-64",
    "post-60",
    "post-66",
    "post-59",
    "post-23",
    "post-39",
    "post-22",
    "post-13",
    "post-7",
    "post-16",
    "post-67",
    "post-33",
    "post-56",
    "post-40",
    "post-49",
    "post-38",
    "post-50",
    "post-51",
    "post-52",
    "post-53",
    "post-12",
    "post-54",
    "post-17",
    "post-11",
    "post-14",
    "post-19",
    "post-36",
    "post-8",
    "post-44",
    "post-37",
    "post-29",
    "post-26",
    "post-28",
    "post-48",
    "post-41",
    "post-32",
    "post-4",
    "post-45",
    "post-43",
    "post-5",
    "post-30",
    "post-42",
    "post-9",
    "post-6",
    "post-15",
    "post-34",
    "post-35",
    "post-25",
    "post-27"
   ]
  }
 },
 {
  "page": "/lien-ke",
  "index": 2,
  "props": {
   "perPage": "12",
   "projects": [
    "post-10",
    "post-18",
    "post-47",
    "post-46"
   ]
  }
 },
 {
  "page": "/nha-pho",
  "index": 2,
  "props": {
   "perPage": "12",
   "projects": [
    "post-79",
    "post-78",
    "post-77",
    "post-73",
    "post-68",
    "post-63",
    "post-62",
    "post-61",
    "post-21",
    "post-20",
    "post-69",
    "post-31",
    "post-55"
   ]
  }
 },
 {
  "page": "/duplex",
  "index": 2,
  "props": {
   "perPage": "12",
   "projects": [
    "post-23",
    "post-28",
    "post-43",
    "post-42",
    "post-27"
   ]
  }
 },
 {
  "page": "/du-an-thuc-te",
  "index": 2,
  "props": {
   "perPage": "12",
   "projects": [
    "post-78",
    "post-65",
    "post-22",
    "post-16",
    "post-64",
    "post-13",
    "post-17",
    "post-10",
    "post-56",
    "post-20",
    "post-4",
    "post-8",
    "post-18",
    "post-14",
    "post-21",
    "post-11",
    "post-5",
    "post-9",
    "post-12",
    "post-6",
    "post-15",
    "post-34",
    "post-26",
    "post-25"
   ]
  }
 },
 {
  "page": "/hinh-anh-thiet-ke",
  "index": 2,
  "props": {
   "perPage": "12",
   "projects": [
    "post-79",
    "post-77",
    "post-75",
    "post-76",
    "post-73",
    "post-70",
    "post-72",
    "post-71",
    "post-66",
    "post-60",
    "post-23",
    "post-57",
    "post-28",
    "post-68",
    "post-59",
    "post-37",
    "post-43",
    "post-35",
    "post-33",
    "post-36",
    "post-27",
    "post-63",
    "post-61",
    "post-30",
    "post-7",
    "post-29",
    "post-42",
    "post-19",
    "post-31",
    "post-62",
    "post-39",
    "post-40",
    "post-41",
    "post-32",
    "post-47",
    "post-46",
    "post-48",
    "post-38",
    "post-49",
    "post-50",
    "post-51",
    "post-52",
    "post-53",
    "post-54",
    "post-45",
    "post-44",
    "post-55"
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
