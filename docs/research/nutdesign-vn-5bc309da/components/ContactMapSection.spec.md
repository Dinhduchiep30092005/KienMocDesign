# ContactMapSection Specification

## Overview
- **Target file:** `src/components/site/sections/ContactMapSection.tsx`
- **Scope attribute:** `data-v-d7b8ec3f` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/home-map-footer-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/ContactMapSection.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-d7b8ec3f.css`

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
Object.freeze(Object.defineProperty({__proto__:null,default:$v},Symbol.toStringTag,{value:"Module"})),x$=1,T$=4,C$=[{name:"sortOrder",label:"Vị trí Sắp xếp",align:"center",field:"sortOrder",sortable:!0},{name:"name",label:"Tên danh mục",align:"left",field:"name",sortable:!0},{name:"slug",label:"Url truy cập",align:"left",field:"slug",sortable:!0},{name:"backgroundImg",label:"Ảnh",align:"left",field:"backgroundImg"},{name:"isDisplay",label:"Trạng thái hiển thị",align:"center",field:"isDisplay",sortable:!0},{name:"action",label:"Hoạt động",align:"center",field:"action"}],k$=[{name:"no",label:"#",align:"left",field:"no"},{name:"name",label:"Tên dự án",align:"left",field:"name",sortable:!0},{name:"categoryName",label:"Thuộc danh mục",align:"left",field:"categoryName",sortable:!0},{name:"subCategoryNames",label:"Thuộc danh mục con",align:"left",field:"subCategoryNames",sortable:!0},{name:"slug",label:"Url truy cập",align:"left",field:"slug",sortable:!0},{name:"backgroundImg",label:"Ảnh",align:"left",field:"backgroundImg"},{name:"action",label:"Hoạt động",align:"center",field:"action"}],P$=[{name:"no",label:"#",align:"left",field:"no"},{name:"email",label:"Địa chỉ email",align:"left",field:"email"},{name:"name",label:"Họ tên",align:"left",field:"name",sortable:!0},{name:"phone",label:"SĐT",align:"left",field:"phone"},{name:"title",label:"Tiêu đề",align:"center",field:"tile",sortable:!0},{name:"description",label:"Mô tả",align:"left",field:"description"},{name:"createdAt",label:"Ngày tạo",align:"left",field:"createdAt"}],L$=[{name:"no",label:"#",align:"left",field:"no"},{name:"type",label:"Loại thông tin",align:"left",field:"type",sortable:!0},{name:"name",label:"Tên thông tin",align:"left",field:"name",sortable:!0},{name:"detail",label:"Thông tin chi tiết",align:"left",field:"detail"},{name:"isDisplay",label:"Hiển thị",align:"center",field:"isDisplay",sortable:!0}],uP=0,dP=1,fP=2,mP=3,Dv=4,O$=[{value:uP,label:"Email"},{value:dP,label:"Số điện thoại"},{value:fP,label:"Địa chỉ"},{value:mP,label:"Website"},{value:Dv,label:"Map URL"}],pP={class:"block-contact-map"},hP={__name:"ContactMapSection",props:{titleForm:{type:String,default:"Gửi mail cho chúng tôi"}},setup(e){const{publicContactInfo:t}=Nv(),n=q(()=>{var r;return((r=i.value.filter(o=>o.type===Dv)[0])==null?void 0:r.detail)||"https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7450.612577166632!2d105.767518!3d20.980356!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ad000a190fc9%3A0x232c9a6e56b3cda8!2zQ8O0bmcgdHkgVE5ISCBLaeG6v24gVHLDumMgJiBO4buZaSBUaOG6pXQgTlVUIERlc2lnbg!5e0!3m2!1svi!2sus!4v1763627868891!5m2!1svi!2sus"}),i=se([{type:0,name:"Email",detail:"nutdesignhanoi@gmail.com"},{type:1,name:"Hotline",detail:"097 112 66 21"},{type:2,name:"Office & Showroom",detail:"CTT2-4 - KĐT Him Lam - Vạn Phúc - Hà Đông - Hà Nội , Hanoi, Vietnam"},{type:3,name:"Website",detail:"nutdesign.vn"},{type:4,name:"",detail:"https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7450.612577166632!2d105.767518!3d20.980356!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ad000a190fc9%3A0x232c9a6e56b3cda8!2zQ8O0bmcgdHkgVE5ISCBLaeG6v24gVHLDumMgJiBO4buZaSBUaOG6pXQgTlVUIERlc2lnbg!5e0!3m2!1svi!2sus!4v1763627868891!5m2!1svi!2sus"}]),s=async()=>{try{const r=await t();if(!Array.isArray(r))return;r&&(i.value=r)}catch(r){console.log(r.message)}};return Qe(async()=>{s()}),(r,o)=>{const l=Ye("intersect-animate");return Se((B(),G("section",null,[N("div",pP,[re(Du,{title:e.titleForm},null,8,["title"]),re($v,{mapUrl:n.value,height:"60"},null,8,["mapUrl"])])])),[[l,{animation:"fadeInUp"}]])}}},gP=De(hP,[["__scopeId","data-v-d7b8ec3f"]]),vP=Object.freeze(Object.defineProperty({__proto__:null,default:gP},Symbol.toStringTag,{value:"Module"})),yP=["src","alt"],bP={class:"flex q-py-md q-px-xl items-center content-center"},_P={key:0,class:"w-
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.block-contact-map[data-v-d7b8ec3f]{display:grid;grid-template-columns:1fr 2fr}
@media (max-width: 1024px){.block-contact-map[data-v-d7b8ec3f]{grid-template-columns:1fr}}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/du-an",
  "index": 1,
  "props": {
   "titleForm": "Nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/dich-vu",
  "index": 5,
  "props": {
   "titleForm": "Nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/video",
  "index": 2,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/tin-tuc",
  "index": 4,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/chung-cu",
  "index": 3,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/lien-ke",
  "index": 3,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/nha-pho",
  "index": 3,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/duplex",
  "index": 3,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/du-an-thuc-te",
  "index": 3,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/hinh-anh-thiet-ke",
  "index": 3,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/thiet-ke-thi-cong-tron-goi",
  "index": 4,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/bao-hanh-va-bao-tri",
  "index": 6,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/ve-chung-toi",
  "index": 7,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 },
 {
  "page": "/doi-ngu-kien-truc-su",
  "index": 2,
  "props": {
   "titleForm": "nhận giải pháp thiết kế"
  }
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
