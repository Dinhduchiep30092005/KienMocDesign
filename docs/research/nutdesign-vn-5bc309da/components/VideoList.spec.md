# VideoList Specification

## Overview
- **Target file:** `src/components/site/sections/VideoList.tsx`
- **Scope attribute:** `data-v-2739319e` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/video-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/VideoList.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-2739319e.css`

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
Object.freeze(Object.defineProperty({__proto__:null,default:vR},Symbol.toStringTag,{value:"Module"})),bR={class:"block-video q-mt-auto"},_R=["src"],SR={key:0,class:"text-center q-py-xl"},wR={__name:"VideoList",props:{videos:{type:Array,required:!1,default:()=>[{name:"Tên video 1",url:"https://www.youtube.com/embed/B78jOL-V3B4"},{name:"Tên video 2",url:"https://www.youtube.com/embed/YS3r93m_WJE"},{name:"Tên video 3",url:"https://www.youtube.com/embed/BRil7Ap2-Wk"},{name:"Tên video 4",url:"https://www.youtube.com/embed/s5KKkdVevDM"},{name:"Tên video 5",url:"https://www.youtube.com/embed/PJmhBuvyD-U"}]},button:{type:Object,default:null}},setup(e){const t=e,{normalizedLink:n}=In(un(t.button,"slug")),i=se([]),s=se({});let r;const o=(a="")=>{const c=a.match(/youtube\.com\/embed\/([^?&/]+)/i);return(c==null?void 0:c[1])||""},l=a=>{const c=o(a.url);return c?{backgroundImage:`url(https://i.ytimg.com/vi/${c}/hqdefault.jpg)`}:{}};return Qe(async()=>{await He(),r=new IntersectionObserver(a=>{for(const c of a){if(!c.isIntersecting)continue;const u=Number(c.target.getAttribute("data-idx"));s.value[u]=!0,r.unobserve(c.target)}},{rootMargin:"600px"}),i.value.forEach((a,c)=>{a&&(a.setAttribute("data-idx",String(c)),r.observe(a))})}),ut(()=>{r==null||r.disconnect()}),(a,c)=>(B(),G("section",null,[N("div",bR,[(B(!0),G(Ce,null,Xe(e.videos,(u,f)=>(B(),G("div",{key:f},[N("div",{class:"video-wrapper",ref_for:!0,ref_key:"wrappers",ref:i},[s.value[f]?(B(),G("iframe",{key:1,src:ge(tl)(u.url),class:"video-iframe",loading:"lazy",allow:"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",allowfullscreen:""},null,8,_R)):(B(),G("div",{key:0,class:"video-placeholder",style:nt(l(u))},null,4))],512),N("p",{class:be(["title text-center q-mt-md text-weight-600 text-uppercase",a.$q.screen.lt.md?"":"q-px-lg"])},Ee(u.name),3)]))),128))]),e.button?(B(),G("div",SR,[re(ct,{label:e.button.name,href:ge(n),target:"_blank",class:"btn-dark font-size-20 q-py-none q-px-xl",dense:"",rounded:""},null,8,["label","href"])])):Oe("",!0)]))}},ER=De(wR,[["__scopeId","data-v-2739319e"]]),xR=Object.freeze(Object.defineProperty({__proto__:null,default:ER},Symbol.toStringTag,{value:"Module"})),TR={class:"video-wrapper"},CR=["src"],kR={__name:"VideoSection",props:{url:{type:String,required:!
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.video-wrapper[data-v-2739319e]{position:relative;width:100%;padding-bottom:56.25%;background:#000;overflow:hidden}
.video-placeholder[data-v-2739319e]{position:absolute;top:0;right:0;bottom:0;left:0;background-size:cover;background-position:center}
.video-iframe[data-v-2739319e]{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;border:none}
.block-video[data-v-2739319e]{display:grid;grid-template-columns:1fr 1fr;gap:50px 30px;padding:5% 5% 0%}
.title[data-v-2739319e]{font-size:1.2rem}
@media (max-width: 1024px){.title[data-v-2739319e]{font-size:1rem}}
@media (max-width: 768px){.title[data-v-2739319e]{font-size:.875rem}.block-video[data-v-2739319e]{grid-template-columns:1fr;gap:20px}}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/video",
  "index": 1,
  "props": {
   "button": {
    "name": "Kênh Youtube",
    "slug": "https://www.youtube.com/@nutdesign1795"
   },
   "videos": [
    {
     "name": "Cùng NhaF giải mã sức hút căn hộ hiện đại 120m2 cho gia đình trẻ tại Goldsilk Hà Đông",
     "url": "https://www.youtube.com/embed/TlTlmWtMeHM?si=NZBKROM6bzfZHaw_"
    },
    {
     "name": "Trải nghiệm căn Liền kề 360𝒎2 tại Vinhomes Ocenpark 3 ",
     "url": "https://www.youtube.com/embed/CjgIEo8kjB4"
    },
    {
     "name": "Hoàn thiện Trọn Gói 1 TỶ - Căn Hộ Hiện Đại The Matrix One 112m2 Có Gì ?",
     "url": "https://www.youtube.com/embed/B78jOL-V3B4"
    },
    {
     "name": "CÓ GÌ BÊN TRONG CĂN HỘ HIỆN ĐẠI 120m2 “CHUẨN GU” GIA ĐÌNH TRẺ? ",
     "url": "https://www.youtube.com/embed/78glcF6YkqY"
    },
    {
     "name": "Khám Phá Căn Hộ Hiện Đại Tại Dự Án ''Han Jardin'' - 105𝒎2 ",
     "url": "https://www.youtube.com/embed/YS3r93m_WJE "
    },
    {
     "name": "NUTDESIGN cùng NhaF khám Phá Căn Hộ Công Nghệ Đẹp Hơn 3D tại The Matrix One",
     "url": "https://www.youtube.com/embed/UsbOhB1ytBE "
    },
    {
     "name": "Tuyệt phẩm căn hộ The Matrix One - 112𝒎2",
     "url": "https://www.youtube.com/embed/Fob9lVuUQ-w"
    },
    {
     "name": "Hoàn thiện căn hộ thông minh chỉ với 10triệu/m2",
     "url": "https://www.youtube.com/embed/sjamtZ7_Za0"
    },
    {
     "name": "Cực phẩm căn hộ hiện đại tại dự án Havenpark - Ecopark 110𝒎2 ",
     "url": "https://www.youtube.com/embed/b-tf3RGtFac"
    },
    {
     "name": "Khám phá nội thất căn hộ đập thông Vinhomes Smart City 115𝒎2 ",
     "url": "https://www.youtube.com/embed/Uo9cF2gKI6s "
    },
    {
     "name": "Cực Phẩm Căn Hộ Hiện Đại Tại Rainbow Văn Quán - Hà Đông 120𝒎2",
     "url": "https://www.youtube.com/embed/OVJeh6ZMgEU"
    },
    {
     "name": "Trải Nghiệm \"Cuộc Sống Tương Lai\" Với CĂN HỘ SMART HOME Tại Chung cư tại Linh Đàm",
     "url": "https://www.youtube.com/embed/BRil7Ap2-Wk "
    },
    {
     "name": "THI CÔNG THỰC TẾ CĂN HỘ IMPERIA - SMART CITY ",
     "url": "https://www.youtube.com/embed/Njp-GEvcWno "
    },
    {
     "name": "NUTDESIGN cùng NhaF Trải Nghiệm Căn Hộ ''Thông Minh'' Tại Golden Land - 275 Nguyễn Trãi",
     "url": "https://www.youtube.com/embed/s5KKkdVevDM?rel=0&modestbranding=1 "
    },
    {
     "name": "CĂN HỘ THE TONKIN 49M2 - VINSMART CITY ",
     "url": "https://www.youtube.com/embed/rVPVe70jhhY"
    },
    {
     "name": "Thực Tế Căn Hộ The Tonkin 2 Vinhomes Smart City 83𝒎2",
     "url": "https://www.youtube.com/embed/n33WbweZnl0 "
    },
    {
     "name": "Khám Phá Nội Thất Tối Giản Căn Hộ Safira Khang Điền 95𝒎2",
     "url": "https://www.youtube.com/embed/Go_SxGFjNcQ "
    },
    {
     "name": "Thực Tế Căn Hộ CT2 A1 - Tây Nam Linh Đàm 95𝒎2 ",
     "url": "https://www.youtube.com/embed/MfOMrtKPX6s "
    },
    {
     "name": "Thực Tế Thi Công Căn Hộ Pavilion 75𝒎2",
     "url": "https://www.youtube.com/embed/ph_NupZDYeE "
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
