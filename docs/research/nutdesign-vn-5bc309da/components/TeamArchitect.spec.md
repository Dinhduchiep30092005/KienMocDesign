# TeamArchitect Specification

## Overview
- **Target file:** `src/components/site/sections/TeamArchitect.tsx`
- **Scope attribute:** `data-v-81456526` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/(see the page screenshots in that folder)`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/TeamArchitect.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-81456526.css`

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
x)  rotateX(${b(T)}deg) rotateY(${b(E)}deg) scale(${R})`,z=qO(c,h);if(z.style.transform=I,h.style.zIndex=-Math.abs(Math.round(w))+1,c.slideShadows){let j=u?h.querySelector(".swiper-slide-shadow-left"):h.querySelector(".swiper-slide-shadow-top"),U=u?h.querySelector(".swiper-slide-shadow-right"):h.querySelector(".swiper-slide-shadow-bottom");j||(j=Sm("coverflow",h,u?"left":"top")),U||(U=Sm("coverflow",h,u?"right":"bottom")),j&&(j.style.opacity=w>0?w:0),U&&(U.style.opacity=-w>0?-w:0)}}},setTransition:r=>{e.slides.map(l=>qu(l)).forEach(l=>{l.style.transitionDuration=`${r}ms`,l.querySelectorAll(".swiper-slide-shadow-top, .swiper-slide-shadow-right, .swiper-slide-shadow-bottom, .swiper-slide-shadow-left").forEach(a=>{a.style.transitionDuration=`${r}ms`})})},perspective:()=>!0,overwriteParams:()=>({watchSlidesProgress:!0})})}const BO={class:"q-mb-lg"},VO={class:"heading-title text-uppercase text-weight-600 text-center text-white"},jO={key:0,class:"block-strengths"},HO={class:"svg-wrap text-white"},UO={class:"text-center q-my-md text-weight-600 font-size-18 text-white"},zO={class:"item-summary text-white"},WO={key:1},GO={class:"svg-wrap text-white"},YO={class:"text-center q-my-md text-weight-600 font-size-18 text-white"},KO=["innerHTML"],XO={__name:"StrengthsSection",props:{title:{type:String,default:"Triết lý thiết kế của NUT Design"},items:{type:Array,default:()=>[]},backgroundImg:{type:String,default:pe},minHeight:{type:[String,Number],default:320}},setup(e){const t=e,n=q(()=>({opacity:1,minHeight:typeof t.minHeight=="number"?`${t.minHeight}px`:t.minHeight,backgroundImage:t.backgroundImg?`url("${t.backgroundImg}")`:"none",backgroundSize:"cover",backgroundPosition:"center",backgroundRepeat:"no-repeat"}));return(i,s)=>{const r=Ye("intersect-animate");return Se((B(),G("section",{class:"bazzo-strengths relative-position",style:nt(n.value)},[s[0]||(s[0]=N("div",{class:"bg-overlay absolute-full"},null,-1)),N("div",{class:be(["container q-px-md q-px-xl-lg","relative-position"])},[N("div",BO,[N("h2",VO,Ee(e.title),1)]),i.$q.screen.lt.sm?(B(),G("div",WO,[re(ge(Jr),{modules:[ge(eo)],loop:!0,speed:1e3,autoplay:{delay:5e3,disableOnInteraction:!1,pauseOnMouseEnter:!0}},{default:Te(()=>[(B(!0),G(Ce,null,Xe(e.items,(o,l)=>(B(),Ze(ge(Zr),{key:l},{default:Te(()=>[(B(),Ze(Ko(o!=null&&o.slug?"a":"div"),{class:"item-card block full-width text-underline-none",href:(o==null?void 0:o.slug)||void 0,target:o!=null&&o.slug?"_self":void 0,rel:o!=null&&o.slug?"noopener":void 0},{default:Te(()=>[N("div",{class:be(i.$q.screen.lt.md?"q-pa-sm":"q-pa-lg")},[N("div",GO,[o.icon?(B(),Ze(wt,{key:0,src:o.icon,alt:"",class:"icon svg-icon"},null,8,["src"])):Oe("",!0)]),N("div",YO,Ee(o.title),1),N("div",{class:"item-summary text-white",innerHTML:o.content},null,8,KO)],2)]),_:2},1032,["href","target","rel"]))]),_:2},1024))),128))]),_:1},8,["modules"])])):(B(),G("div",jO,[(B(!0),G(Ce,null,Xe(e.items,(o,l)=>(B(),G("div",{key:l,class:"col-12 col-md-4"},[(B(),Ze(Ko(o!=null&&o.slug?"a":"div"),{class:"item-card block full-width text-underline-none",href:(o==null?void 0:o.slug)||void 0,target:o!=null&&o.slug?"_self":void 0,rel:o!=null&&o.slug?"noopener":void 0},{default:Te(()=>[N("div",{class:be(i.$q.screen.lt.md?"q-pa-sm":"q-pa-lg")},[N("div",HO,[o.icon?(B(),Ze(wt,{key:0,src:o.icon,alt:"",class:"icon svg-icon"},null,8,["src"])):Oe("",!0)]),N("div",UO,Ee(o.title),1),N("div",zO,Ee(o.content),1)],2)]),_:2},1032,["href","target","rel"]))]))),128))]))])],4)),[[r,{animation:"fadeInUp"}]])}}},QO=De(XO,[["__scopeId","data-v-17992931"]]),JO=Object.freeze(Object.defineProperty({__proto__:null,default:QO},Symbol.toStringTag,{value:"Module"})),xo="/assets/defaultNoImage_User-BrZyQq4C.png",ZO={class:"team-architect overflow-hidden"},eI={class:"container"},tI={class:"layout"},nI={class:"content"},iI={class:"title text-weight-600 text-uppercase"},sI=["innerHTML"],rI={class:"teams"},oI=["href"],aI={class:"info text-weight-600"},lI={class:"name font-size-18 text-uppercase"},cI={class:"sub"},uI={__name:"TeamArchitect",props:{title:{type:String,default:"Tiêu đề"},content:{type:String,default:null},teams:{type:Array,default:()=>[{backgroundImg:xo,name:"KTS. Nguyễn Văn A ",subName:"Tổng giám đốc",slug:null},{backgroundImg:xo,name:"KTS. Nguyễn Văn B",subName:"Giám đốc thiết kế",slug:null},{backgroundImg:xo,name:"KTS. Nguyễn Văn C",subName:"Tổng giám đốc",slug:null},{backgroundImg:xo,name:"KTS. Nguyễn Văn D",subName:"Giám đốc thiết kế",slug:null}]}},setup(e){return(t,n)=>{const i=Ye("intersect-animate");return B(),G("section",ZO,[N("div",eI,[N("div",tI,[Se((B(),G("div",nI,[N("h2",iI,Ee(e.title),1),N("div",{class:"desc",innerHTML:e.content},null,8,sI)])),[[i,{animation:"fadeInLeft"}]]),Se((B(),G("div",rI,[(B(!0),G(Ce,null,Xe(e.teams,(s,r)=>(B(),G("a",{key:r,class:"team-card text-underline-none text-black",href:s.slug},[re(wt,{src:s.backgroundImg,alt:"Ảnh KTS "+s.name,class:"image"},null,8,["src","alt"]),N("div",aI,[N("div",lI,Ee(s.name),1),N("div",cI,Ee(s.subName),1)])],8,oI))),128))])),[[i,{animation:"fadeInRight"}]])])])])}}},dI=De(uI,[["__scopeId","data-v-81456526"]]),fI=Object.freeze(Object.defineProperty({__proto__:null,default:dI},Symbol.toStringTag,{value:"Module"})),mI={class:"overlay"},pI={class:"timeline"},hI={class:"card"},gI=["src","alt"],vI={class:"text"},yI={class:"text-weight-600 q-mb-md font-size-20"},bI=["innerHTML"],_I={__name:"TimelineSection",props:{backgroundImage:{type:String,default:pe},timeline:{type:Array,default:()=>[{time:"2007",title:"THÀNH LẬP CÔNG TY",content:"Thành lập công ty kiến trúc nội thất  ty kiến trúc nội thất ty kiến trúc nội thất ty kiến trúc nội thấtaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa...",backgroundImg:pe},{time:"2012",title:"NGHIÊN CỨU & PHÁT TRIỂN",content:"Nghiên cứu phát triển nội thất gỗ...",backgroundImg:pe},{time:"2007",title:"THÀNH LẬP CÔNG TY",content:"Thành lập công ty kiến trúc nội thất...",backgroundImg:pe},{time:"2012",title:"NGHIÊN CỨU & PHÁT TRIỂN",content:"Nghiên cứu phát triển nội thất gỗ...",backgroundImg:pe},{time:"2007",title:"THÀNH LẬP CÔNG TY",content:"Thành lập công ty kiến trúc nội thất...",backgroundImg:pe},{time:"2012",title:"NGHIÊN CỨU & PHÁT TRIỂN",content:"Nghiên cứu phát triển nội thất gỗ...",backgroundImg:pe}]}},setup(e){const t=se(-1),n=se(0),i=se([]);let s=null;return Qe(async()=>{await He();const r=document.querySelector(".timeline");s=new IntersectionObserver(o=>{o.forEach(l=>{if(!l.isIntersecting)return;const a=i.value.indexOf(l.target);if(a===-1)return;t.value=a;const c=l.target.getBoundingClientRect(),u=r.getBoundingClientRect();n.value=c.top-u.top+c.height/2})},{root:null,threshold:0,rootMargin:"-50% 0px -50% 0px"}),i.value.forEach(o=>s.observe(o))}),ut(()=>{s==null||s.disconnect()}),(r,o)=>(B(),G("section",{class:"timeline-section",style:nt({backgroundImage:`url(${e.backgroundImage})`})},[N("div",mI,[N("div",pI,[(B(!0),G(Ce,null,Xe(e.timeline,(l,a)=>(B(),G("div",{key:a,class:be(["timeline-item",{left:a%2===0,right:a%2!==0,active:t.value===a}]),ref_for:!0,ref_key:"timelineItems",ref:i},[o[0]||(o[0]=N("div",{class:"icon flex justify-center items-center"},[N("i",{class:"fas fa-long-arrow-alt-down"})],-1)),N("div",hI,[N("img",{src:l.backgroundImg,alt:l.title},null,8,gI),N("div",vI,[N("small",null,Ee(l.time),1),N("h3",yI,Ee(l.title),1),N("div",{innerHTML:l.content},null,8,bI)])])],2))),128)),o[1]||(o[1]=N("div",{class:"line"},null,-1)),N("div",{class:"line-active",style:nt({height:n.value+"px"})},null,4)])])],4))}},SI=De(_I,[["__scopeId","data-v-6afe4a88"]]),wI=Object.freeze(Object.defineProperty({__proto__:null,default:SI},Symbol.toStringTag,{value:"Module"})),wi=gu("categoty",()=>({fetchCategory:async()=>await ft.get("public/category"),getCategory:async(o={})=>{const l=new URLSearchParams;return Object.entries(o).forEach(([a,c])=>{Array.isArray(c)?c.forEach(u=>l.append(a,String(u))):c!=null&&l.append(a,String(c))}),await ft.get(`admin/category?${l.toString()}`)},getCategoryById:async o=>await ft.get("public/category/detail?id="+o),getCategoryBySlug:async o=>await ft.get("public/category/detail?slug="+o),createCategory:async o=>{const l={...o,id:+o.id};return await ft.post("admin/category",l)},updateCategory:async o=>{const l={...o,id:+o.id};return await ft.put("admin/category",l)}})),Qi=gu("post",()=>({fetchPost:async(o={})=>{const l=new URLSearchParams;return Object.entries(o).forEach(([a,c])=>{Array.isArray(c)?c.forEach(u=>l.append(a,String(u))):c!=null&&l.append(a,String(c))}),await ft.get(`admin/service?${l.toString()}`)},getPostBySlug:async o=>await ft.get("public/service/detail?slug="+o),getPostById:async o=>await ft.get("public/service/detail?id="+o),createPost:async o=>{const l={...o,id:+o.id};return await ft.post("admin/service",l)},updatePost:async o=>{const l={...o,id:+o.id};return await ft.put("admin/service",l)},getPostByCategory:async o=>await ft.get("admin/service/getByCategory",{params:{categoryId:o.categoryId,subCategoryIds:o.subCategoryIds},paramsSerializer:l=>{const a=new URLSearchParams;return 
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.team-architect[data-v-81456526]{padding:5%}
.container[data-v-81456526]{max-width:1200px;margin:auto}
.layout[data-v-81456526]{display:grid;grid-template-columns:1fr 1.4fr;gap:20px;align-items:start}
.content[data-v-81456526]{padding:0% 15%}
.content .title[data-v-81456526]{margin-bottom:20px;letter-spacing:1px}
.content .desc[data-v-81456526]{line-height:1.8}
.teams[data-v-81456526]{display:grid;grid-template-columns:repeat(2,1fr);gap:25px}
.team-card[data-v-81456526]{cursor:pointer}
.image[data-v-81456526]{width:100%;height:280px;background-size:cover;background-position:center;transition:.3s;object-fit:cover}
.image[data-v-81456526]:hover{scale:1.1}
.info[data-v-81456526]{text-align:center;margin-top:12px}
.name[data-v-81456526]{line-height:2em;letter-spacing:1px}
.sub[data-v-81456526]{letter-spacing:1px}
@media (max-width: 1024px){.layout[data-v-81456526]{grid-template-columns:1fr}.content[data-v-81456526]{padding:40px 10px}}
@media (max-width: 768px){.teams[data-v-81456526]{grid-template-columns:1fr}}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/doi-ngu-kien-truc-su",
  "index": 1,
  "props": {
   "content": "<div>Đội ngũ kiến trúc sư của NUT Design là những người trẻ giàu chuyên môn, giàu cảm hứng và sở hữu tư duy thiết kế hiện đại. Chúng tôi làm việc dựa trên nền tảng lắng nghe và thấu hiểu, từ đó phát triển những giải pháp không chỉ đẹp về thẩm mỹ mà còn hiệu quả trong công năng và bền vững trong vận hành.&nbsp;</div><div><br></div><div>Tinh thần làm việc chỉn chu, trách nhiệm và sáng tạo giúp chúng tôi tạo dựng nên phong cách đặc trưng mang dấu ấn NUT Design: hiện đại, tinh gọn và giàu tính ứng dụng. Không ngừng học hỏi, cập nhật xu hướng và nâng cao chuyên môn, đội ngũ KTS NUT Design cam kết đồng hành cùng khách hàng trong suốt quá trình kiến tạo tổ ấm mang đến những không gian sống chất lượng, đúng mong muốn và có giá trị lâu dài cho mỗi gia đình.</div>",
   "title": "Đội Ngũ Tâm huyết sáng tạo",
   "teams": [
    {
     "name": "Ngọc Tùng",
     "slug": "#",
     "subName": "Tổng giám đốc",
     "backgroundImg": null
    },
    {
     "name": "Hoàng Sơn",
     "slug": "#",
     "subName": "Giám đốc thiết kế",
     "backgroundImg": null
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
