# NewsList Specification

## Overview
- **Target file:** `src/components/site/sections/NewsList.tsx`
- **Scope attribute:** `data-v-062435b8` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/tin-tuc-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/NewsList.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-062435b8.css`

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
ing:{type:String,default:"3px 2px"}},emits:["update:modelValue"],setup(e,{emit:t}){const{proxy:n}=Le(),{$q:i}=n,s=no(e,i),r=q(()=>parseInt(e.min,10)),o=q(()=>parseInt(e.max,10)),l=q(()=>parseInt(e.maxPages,10)),a=q(()=>m.value+" / "+o.value),c=q(()=>Po(e.boundaryLinks,e.input)),u=q(()=>Po(e.boundaryNumbers,!e.input)),f=q(()=>Po(e.directionLinks,e.input)),p=q(()=>Po(e.ellipses,!e.input)),d=se(null),m=q({get:()=>e.modelValue,set:R=>{if(R=parseInt(R,10),e.disable||isNaN(R))return;const I=aA(R,r.value,o.value);e.modelValue!==I&&t("update:modelValue",I)}});ve(()=>`${r.value}|${o.value}`,()=>{m.value=e.modelValue});const b=q(()=>"q-pagination row no-wrap items-center"+(e.disable===!0?" disabled":"")),S=q(()=>e.gutter in la?`${la[e.gutter]}px`:e.gutter||null),v=q(()=>S.value!==null?`--q-pagination-gutter-parent:-${S.value};--q-pagination-gutter-child:${S.value}`:null),h=q(()=>{const R=[e.iconFirst||i.iconSet.pagination.first,e.iconPrev||i.iconSet.pagination.prev,e.iconNext||i.iconSet.pagination.next,e.iconLast||i.iconSet.pagination.last];return i.lang.rtl===!0?R.reverse():R}),g=q(()=>({"aria-disabled":e.disable===!0?"true":"false",role:"navigation"})),y=q(()=>bu(e,"flat")),_=q(()=>({[y.value]:!0,round:e.round,rounded:e.rounded,padding:e.padding,color:e.color,textColor:e.textColor,size:e.size,ripple:e.ripple!==null?e.ripple:!0})),w=q(()=>{const R={[y.value]:!1};return e.activeDesign!==""&&(R[e.activeDesign]=!0),R}),E=q(()=>({...w.value,color:e.activeColor||e.color,textColor:e.activeTextColor||e.textColor})),T=q(()=>{let R=Math.max(l.value,1+(p.value?2:0)+(u.value?2:0));const I={pgFrom:r.value,pgTo:o.value,ellipsesStart:!1,ellipsesEnd:!1,boundaryStart:!1,boundaryEnd:!1,marginalStyle:{minWidth:`${Math.max(2,String(o.value).length)}em`}};return l.value&&R<o.value-r.value+1&&(R=1+Math.floor(R/2)*2,I.pgFrom=Math.max(r.value,Math.min(o.value-R+1,e.modelValue-Math.floor(R/2))),I.pgTo=Math.min(o.value,I.pgFrom+R-1),u.value&&(I.boundaryStart=!0,I.pgFrom++),p.value&&I.pgFrom>r.value+(u.value?1:0)&&(I.ellipsesStart=!0,I.pgFrom++),u.value&&(I.boundaryEnd=!0,I.pgTo--),p.value&&I.pgTo<o.value-(u.value?1:0)&&(I.ellipsesEnd=!0,I.pgTo--)),I});function k(R){m.value=R}function x(R){m.value=m.value+R}const L=q(()=>{function R(){m.value=d.value,d.value=null}return{"onUpdate:modelValue":I=>{d.value=I},onKeyup:I=>{kr(I,13)===!0&&R()},onBlur:R}});function C(R,I,z){const j={"aria-label":I,"aria-current":"false",..._.value,...R};return z===!0&&Object.assign(j,{"aria-current":"true",...E.value}),I!==void 0&&(e.toFn!==void 0?j.to=e.toFn(I):j.onClick=()=>{k(I)}),K(ct,j)}return Object.assign(n,{set:k,setByOffset:x}),()=>{const R=[],I=[];let z;if(c.value===!0&&(R.push(C({key:"bls",disable:e.disable||e.modelValue<=r.value,icon:h.value[0],"aria-label":i.lang.pagination.first},r.value)),I.unshift(C({key:"ble",disable:e.disable||e.modelValue>=o.value,icon:h.value[3],"aria-label":i.lang.pagination.last},o.value))),f.value===!0&&(R.push(C({key:"bdp",disable:e.disable||e.modelValue<=r.value,icon:h.value[1],"aria-label":i.lang.pagination.prev},e.modelValue-1)),I.unshift(C({key:"bdn",disable:e.disable||e.modelValue>=o.value,icon:h.value[2],"aria-label":i.lang.pagination.next},e.modelValue+1))),e.input!==!0){z=[];const{pgFrom:j,pgTo:U,marginalStyle:D}=T.value;if(T.value.boundaryStart===!0){const Z=r.value===e.modelValue;R.push(C({key:"bns",style:D,disable:e.disable,label:r.value},r.value,Z))}if(T.value.boundaryEnd===!0){const Z=o.value===e.modelValue;I.unshift(C({key:"bne",style:D,disable:e.disable,label:o.value},o.value,Z))}T.value.ellipsesStart===!0&&R.push(C({key:"bes",style:D,disable:e.disable,label:"…",ripple:!1},j-1)),T.value.ellipsesEnd===!0&&I.unshift(C({key:"bee",style:D,disable:e.disable,label:"…",ripple:!1},U+1));for(let Z=j;Z<=U;Z++)z.push(C({key:`bpg${Z}`,style:D,disable:e.disable,label:Z},Z,Z===e.modelValue))}return K("div",{class:b.value,...g.value},[K("div",{class:"q-pagination__content row no-wrap items-center",style:v.value},[...R,e.input===!0?K(oA,{class:"inline",style:{width:`${a.value.length/1.5}em`},type:"number",dense:!0,value:d.value,disable:e.disable,dark:s.value,borderless:!0,inputClass:e.inputClass,inputStyle:e.inputStyle,placeholder:a.value,min:r.value,max:o.value,...L.value}):K("div",{class:"q-pagination__middle row justify-center"},z),...I])])}}}),lA={class:"block-news"},cA={class:"news-image-box"},uA={class:"news-title q-mt-md ellipsis-2-lines"},dA={key:0,class:"text-center"},fA={key:1,class:"flex justify-center q-mt-xl q-pt-lg"},mA={__name:"NewsList",props:{items:{type:Array,default:()=>[]},perPage:{type:[Number,String],default:6}},setup(e){const t=e,n=se(1),i=se([]),{fetchPost:s}=Qi(),{getCategory:r}=wi(),o=d=>typeof d!="string"?null:d.startsWith("post-")?{type:"post",id:Number(d.slice(5))}:d.startsWith("cat-")?{type:"cat",id:Number(d.slice(4))}:null,l=async d=>{if(!(d!=null&&d.length))return[];const m=await s({ids:d});return(m==null?void 0:m.data)??m??[]},a=async d=>{if(!(d!=null&&d.length))return[];const m=await r({ids:d});return(m==null?void 0:m.data)??m??[]},c=async d=>{try{n.value=1;const m=(d||[]).map(o).filter(w=>w&&Number.isFinite(w.id));if(m.length===0&&Array.isArray(d)&&d.length>0&&typeof d[0]=="object"){i.value=d;return}const b=[...new Set(m.filter(w=>w.type==="cat").map(w=>w.id))],S=[...new Set(m.filter(w=>w.type==="post").map(w=>w.id))],[v,h]=await Promise.all([a(b),l(S)]),g=new Map((v||[]).map(w=>[w.id,w])),y=new Map((h||[]).map(w=>[w.id,w])),_=[];for(const w of m)if(w.type==="cat"){const E=g.get(w.id);E&&_.push({...E,name:E.name,slug:E.slug,backgroundImg:E.backgroundImg})}else if(w.type==="post"){const E=y.get(w.id);E&&_.push({...E,name:E.name,slug:E.slug,backgroundImg:E.backgroundImg})}i.value=_}catch(m){console.error("Lỗi khi loadByIds:",m),i.value=[]}},u=q(()=>Number(t.perPage)),f=q(()=>Math.ceil(i.value.length/u.value)),p=q(()=>{const d=(n.value-1)*u.value,m=d+u.value;return i.value.slice(d,m)});return ve(()=>t.items,d=>{c(d)},{immediate:!0,deep:!0}),ve(n,async()=>{await He(),window.scrollTo({top:0,behavior:"auto"})}),(d,m)=>{const b=On("router-link"),S=Ye("intersect-animate");return Se((B(),G("section",{class:be(["news-box",d.$q.screen.lt.md?"q-pa-lg":"q-pa-xl"])},[N("div",lA,[(B(!0),G(Ce,null,Xe(p.value,(v,h)=>(B(),G("div",{key:h},[re(b,{to:"/"+v.slug,class:"link-custom text-underline-none text-black"},{default:Te(()=>[N("div",cA,[re(wt,{src:v.backgroundImg||ge(pe),alt:"Ảnh "+v.name,class:"news-image"},null,8,["src","alt"])]),N("p",uA,Ee(v.name),1)]),_:2},1032,["to"])]))),128))]),p.value.length==0?(B(),G("div",dA," Không có tin tức được hiển thị, hãy chọn tin tức. ")):Oe("",!0),p.value.length>0?(B(),G("div",fA,[re(io,{modelValue:n.value,"onUpdate:modelValue":m[0]||(m[0]=v=>n.value=v),max:f.value,"direction-links":"","max-pages":5,"boundary-numbers":!1,color:"brown-10","active-color":"dark",rounded:"",class:"paging"},null,8,["modelValue","max"])])):Oe("",!0)],2)),[[S,{animation:"fadeInUp"}]])}}},pA=De(mA,[["__scopeId","data-v-062435b8"]]),hA=Object.freeze(Object.defineProperty({__proto__:null,default:pA},Symbol.toStringTag,{value:"Module"})),gA={class:"news-la
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.news-box[data-v-062435b8]{padding:5%}
.block-news[data-v-062435b8]{display:grid;grid-template-columns:repeat(3,1fr);grid-gap:30px}
.news-image-box[data-v-062435b8]{width:100%;height:320px;overflow:hidden;background:#eee}
.news-image[data-v-062435b8]{width:100%;height:100%;object-fit:cover;transition:transform .35s ease}
.link-custom:hover .news-image-box .news-image[data-v-062435b8],.news-image-box:hover .news-image[data-v-062435b8]{transform:scale(1.1)}
.news-title[data-v-062435b8]{font-size:1.2rem}
@media (max-width: 1024px){.block-news[data-v-062435b8]{grid-template-columns:repeat(2,1fr)}.news-image-box[data-v-062435b8]{height:220px}.news-title[data-v-062435b8]{font-size:1rem}}
@media (max-width: 768px){.block-news[data-v-062435b8]{grid-template-columns:repeat(1,1fr);grid-gap:20px}}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/tin-tuc",
  "index": 2,
  "props": {
   "perPage": 4,
   "items": [
    "post-1",
    "post-2",
    "post-3"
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
