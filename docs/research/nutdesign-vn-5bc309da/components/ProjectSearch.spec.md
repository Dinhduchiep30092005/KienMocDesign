# ProjectSearch Specification

## Overview
- **Target file:** `src/components/site/sections/ProjectSearch.tsx`
- **Scope attribute:** `data-v-cd40af63` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/du-an-banner-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/ProjectSearch.js`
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
Object.freeze(Object.defineProperty({__proto__:null,default:sy},Symbol.toStringTag,{value:"Module"})),eN=["src"],tN={class:"absolute-full flex flex-center column text-center text-white"},nN={class:"text-weight-600 word-break"},iN=["innerHTML"],sN={class:"search-container"},rN={class:"search-form__container"},oN={key:0,class:"box-project"},aN={class:"overlay-custom absolute-full flex flex-center column text-center q-pa-xl"},lN={class:"title-project text-uppercase text-white q-mb-md"},cN={class:"relative-position cursor-pointer"},uN={class:"flex flex-center column text-center q-pa-md"},dN={class:"title-project text-uppercase q-mb-sm"},fN={key:1,class:"text-center"},mN={key:2,class:"row justify-center q-mt-lg"},pN={__name:"ProjectSearch",props:{title:{type:String,default:"Tiêu Đề"},content:{type:String,default:"<p>Mô tả</p>"},image:{type:String,default:pe},height:{type:[String,Number],default:72},projects:{type:Array,default:()=>[]},perPage:{type:[String,Number],default:6}},setup(e){const t=e,n=se(1),i=se(null),s=se([]),r=se(""),{fetchPost:o}=Qi(),{getCategory:l}=wi(),a=v=>typeof v!="string"?null:v.startsWith("post-")?{type:"post",id:Number(v.slice(5))}:v.startsWith("cat-")?{type:"cat",id:Number(v.slice(4))}:null,c=async v=>{if(!(v!=null&&v.length))return[];const h=await o({ids:v});return(h==null?void 0:h.data)??h??[]},u=async v=>{if(!(v!=null&&v.length))return[];const h=await l({ids:v});return(h==null?void 0:h.data)??h??[]},f=async v=>{try{n.value=1;const h=(v||[]).map(a).filter(x=>x&&Number.isFinite(x.id));if(h.length===0&&Array.isArray(v)&&v.length>0&&typeof v[0]=="object"){s.value=v;return}const g=[...new Set(h.filter(x=>x.type==="cat").map(x=>x.id))],y=[...new Set(h.filter(x=>x.type==="post").map(x=>x.id))],[_,w]=await Promise.all([u(g),c(y)]),E=new Map((_||[]).map(x=>[x.id,x])),T=new Map((w||[]).map(x=>[x.id,x])),k=[];for(const x of h)if(x.type==="cat"){const L=E.get(x.id);L&&k.push({...L,name:L.name,slug:L.slug,backgroundImg:L.backgroundImg})}else if(x.type==="post"){const L=T.get(x.id);L&&k.push({...L,name:L.name,slug:L.slug,backgroundImg:L.backgroundImg})}s.value=k}catch(h){console.error("Lỗi khi loadByIds:",h),s.value=[]}},p=v=>(v??"").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim(),d=q(()=>{const v=p(r.value);return v?s.value.filter(h=>{const g=p(h==null?void 0:h.name),y=p(h==null?void 0:h.slug);return g.includes(v)||y.includes(v)}):s.value}),m=q(()=>Number(t.perPage)),b=q(()=>Math.ceil(d.value.length/m.value)),S=q(()=>{const v=(n.value-1)*m.value,h=v+m.value;return d.value.slice(v,h)});return ve(r,()=>{n.value=1}),ve(()=>t.projects,v=>{f(v)},{immediate:!0,deep:!0}),ve(n,async()=>{await He(),window.scrollTo({top:0,behavior:"auto"})}),(v,h)=>{const g=On("router-link"),y=Ye("intersect-animate");return B(),G("section",null,[Se((B(),G("div",{class:"banner-box relative-position",style:nt({height:e.height+"vh"}),ref:"newsSection"},[N("img",{src:e.image,alt:"Banner",class:"banner-image"},null,8,eN),h[3]||(h[3]=N("div",{class:"overlay-custom-banner absolute-full"},null,-1)),N("div",tN,[N("h1",nN,Ee(e.title),1),N("div",{class:"text-body1 word-break",innerHTML:e.content},null,8,iN),N("div",sN,[N("div",rN,[h[2]||(h[2]=N("div",{class:"search-form__icon"},[N("i",{class:"fas fa-search"})],-1)),Se(N("input",{id:"search-form",placeholder:"Tìm kiếm...",class:"search-form__input",type:"search","onUpdate:modelValue":h[0]||(h[0]=_=>r.value=_)},null,512),[[pn,r.value,void 0,{trim:!0}]])])])])],4)),[[y,{animation:"fadeInUp"}]]),re(sy),Se((B(),G("div",{class:be(["project-box q-pt-md",v.$q.screen.lt.md?"q-px-md":"q-px-xl"]),ref_key:"projectSection",ref:i},[d.value.length>0?(B(),G("div",oN,[(B(!0),G(Ce,null,Xe(S.value,_=>(B(),G("div",{key:_.slug},[v.$q.screen.gt.sm?(B(),Ze(g,{key:0,class:"project-card relative-position cursor-pointer",to:"/"+_.slug},{default:Te(()=>[re(wt,{src:_.backgroundImg||ge(pe),alt:"Ảnh "+_.name,class:"project-image full-width"},null,8,["src","alt"]),N("div",aN,[re(qr,{outline:"",color:"white","text-color":"brown-10",class:"text-weight-medium bg-white text-black lbl-project-pc"},{default:Te(()=>h[4]||(h[4]=[Kn(" DỰ ÁN ")])),_:1,__:[4]}),N("div",lN,Ee(_.name),1),re(St,{color:"white",size:"24px",name:"add"})])]),_:2},1032,["to"])):(B(),Ze(g,{key:1,class:"project-card",to:"/"+_.slug},{default:Te(()=>[N("div",cN,[re(wt,{src:_.backgroundImg||ge(pe),alt:"Ảnh "+_.name,class:"project-image full-width"},null,8,["src","alt"])]),N("div",uN,[re(qr,{outline:"","text-color":"brown-10",class:"q-mb-md q-px-lg text-weight-medium lbl-project-sp"},{default:Te(()=>h[5]||(h[5]=[Kn(" DỰ ÁN ")])),_:1,__:[5]}),N("div",dN,Ee(_.name),1)])]),_:2},1032,["to"]))]))),128))])):(B(),G("div",fN,"Không có dự án nào được hiển thị.")),d.value.length>0?(B(),G("div",mN,[re(io,{modelValue:n.value,"onUpdate:modelValue":h[1]||(h[1]=_=>n.value=_),max:b.value,"direction-links":"","max-pages":5,"boundary-numbers":!1,color:"brown-10","active-color":"dark",rounded:"",class:"paging"},null,8,["modelValue","max"])])):Oe("",!0)],2)),[[y,{animation:"fadeInUp"}]])])}}},hN=De(pN,[["__scopeId","data-v-cd40af63"]]),gN=Object.freeze(Object.defineProperty({__proto__:null,default:hN},Symbol.toStringTag,{value:"Module"})),vN=["src","alt"],yN={__name:"BaseCoverflowShowcase",props:{slides:{type:Array,default:()=>[{backgr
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
  "page": "/du-an",
  "index": 0,
  "props": {
   "content": "<p style=\"box-sizing: border-box;\">NUT Design mỗi một công trình mang phong cách cá nhân hóa riêng của gia chủ.</p>",
   "perPage": "12",
   "title": "DỰ ÁN",
   "projects": [
    "post-79",
    "post-78",
    "post-77",
    "post-75",
    "post-76",
    "post-73",
    "post-70",
    "post-72",
    "post-71",
    "post-66",
    "post-60",
    "post-7",
    "post-69",
    "post-57",
    "post-23",
    "post-6",
    "post-59",
    "post-67",
    "post-10",
    "post-68",
    "post-28",
    "post-63",
    "post-65",
    "post-61",
    "post-16",
    "post-62",
    "post-13",
    "post-17",
    "post-56",
    "post-18",
    "post-4",
    "post-19",
    "post-20",
    "post-21",
    "post-22",
    "post-26",
    "post-27",
    "post-36",
    "post-29",
    "post-30",
    "post-31",
    "post-32",
    "post-33",
    "post-8",
    "post-9",
    "post-12",
    "post-5",
    "post-38",
    "post-39",
    "post-44",
    "post-11",
    "post-45",
    "post-37",
    "post-40",
    "post-14",
    "post-41",
    "post-42",
    "post-43",
    "post-46",
    "post-47",
    "post-48",
    "post-49",
    "post-50",
    "post-51",
    "post-52",
    "post-53",
    "post-54",
    "post-15",
    "post-34",
    "post-35",
    "post-55",
    "post-25",
    "post-64"
   ],
   "image": "/files/e3529479-c3d1-4629-87f1-3292fc9351b2.png",
   "height": "70"
  }
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
