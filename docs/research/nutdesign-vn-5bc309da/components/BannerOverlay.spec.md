# BannerOverlay Specification

## Overview
- **Target file:** `src/components/site/sections/BannerOverlay.tsx`
- **Scope attribute:** `data-v-6a61e1b4` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/du-an-banner-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/BannerOverlay.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-6a61e1b4.css`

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
Object.freeze(Object.defineProperty({__proto__:null,default:n1},Symbol.toStringTag,{value:"Module"})),s1=["src"],r1={class:"absolute-full flex flex-center column text-center text-white"},o1={class:"text-weight-600 word-break"},a1=["innerHTML"],l1={__name:"BannerOverlay",props:{title:{type:String,default:"Tiêu Đề"},content:{type:String,default:"<p>Mô tả</p>"},image:{type:String,default:pe},height:{type:[String,Number],default:72}},setup(e){return(t,n)=>{const i=Ye("intersect-animate");return Se((B(),G("section",{class:"banner-box relative-position",style:nt({height:e.height+"vh"})},[N("img",{src:e.image,alt:"Banner",class:"banner-image"},null,8,s1),n[0]||(n[0]=N("div",{class:"overlay-custom absolute-full"},null,-1)),N("div",r1,[N("h1",o1,Ee(e.title),1),N("div",{class:"text-body1 word-break",innerHTML:e.content},null,8,a1)])],4)),[[i,{animation:"fadeInUp"}]])}}},c1=De(l1,[["__scopeId","data-v-6a61e1b4"]]),u1=Object.freeze(Object.defineProperty({__proto__:null,default:c1},Symbol.toStringTag,{value:"Module"}));function d1(e){return e==null?"":String(e).trim().replace(/^\/+|\/+$/g,"")}function s$(e){if(!e&&e
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.banner-box[data-v-6a61e1b4]{width:100%;position:relative;overflow:hidden;transition:.5s}
.banner-image[data-v-6a61e1b4]{width:100%;height:100%;object-fit:cover;transition:transform .5s ease}
.text-body1[data-v-6a61e1b4]{line-height:1.8;max-width:600px}
.overlay-custom[data-v-6a61e1b4]{background-color:#0009}
@media (max-width: 768px){.text-body1[data-v-6a61e1b4]{font-size:.875rem}}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/dich-vu",
  "index": 0,
  "props": {
   "content": "Giải pháp thiết kế thi công trọn gói của NUT Design mang lại cho khách hàng một quy trình hoàn chỉnh, đồng bộ và tối ưu không gian cuối cùng vừa đẹp, vừa tiện nghi và đúng với mong muốn ban đầu của gia chủ.",
   "title": "DỊCH VỤ",
   "image": "/files/25cfa8fe-afe9-4d42-aa5b-346313d6f82d.jpg"
  }
 },
 {
  "page": "/video",
  "index": 0,
  "props": {
   "content": "By NUT Design",
   "title": "VIDEO DỰ ÁN THỰC TẾ",
   "image": "/files/57da7f27-e837-4b0c-a494-b15cb6790ed3.jpg"
  }
 },
 {
  "page": "/gioi-thieu",
  "index": 0,
  "props": {
   "content": "NUT Design",
   "title": "VỀ CHÚNG TÔI",
   "image": "/files/13134c30-983e-418e-8c40-46613c0a6072.jpg"
  }
 },
 {
  "page": "/tin-tuc",
  "index": 0,
  "props": {
   "content": " ",
   "title": "TIN TỨC & SỰ KIỆN",
   "height": "60",
   "image": "/files/fd25d161-2571-45d1-8b66-05c9b54b1506.jpg"
  }
 },
 {
  "page": "/lien-he",
  "index": 0,
  "props": {
   "content": "NUT DESIGN",
   "title": "LIÊN HỆ VỚI CHÚNG TÔI",
   "image": "/files/a1f70457-59e5-4229-b4bd-ccf9fbb2a4ee.jpg"
  }
 },
 {
  "page": "/chung-cu",
  "index": 0,
  "props": {
   "content": "<br>",
   "title": "DỰ ÁN CHUNG CƯ",
   "image": "/files/db6f3143-e9dc-47de-b365-41ac2e84c93e.jpg"
  }
 },
 {
  "page": "/lien-ke",
  "index": 0,
  "props": {
   "content": "<br>",
   "title": "LIỀN KỀ",
   "image": "/files/2cf0c547-c3c1-4fd8-aaac-fc85760e756d.png"
  }
 },
 {
  "page": "/nha-pho",
  "index": 0,
  "props": {
   "content": "<br>",
   "title": "NHÀ PHỐ",
   "image": "/files/642f9f3b-748d-4d69-bc5b-7f035d95a989.jpg"
  }
 },
 {
  "page": "/duplex",
  "index": 0,
  "props": {
   "content": "<br>",
   "title": "DUPLEX",
   "image": "/files/52244748-27c8-44da-b7a8-77df149a2209.jpg"
  }
 },
 {
  "page": "/du-an-thuc-te",
  "index": 0,
  "props": {
   "content": "<br>",
   "title": "DỰ ÁN THỰC TẾ",
   "image": "/files/7f5d460a-78be-4faf-910c-084858feb604.jpg"
  }
 },
 {
  "page": "/hinh-anh-thiet-ke",
  "index": 0,
  "props": {
   "content": "<br>",
   "title": "HÌNH ẢNH THIẾT KẾ",
   "image": "/files/26191eff-dfef-4d9e-998f-df614220a2d2.jpg"
  }
 },
 {
  "page": "/thiet-ke-thi-cong-tron-goi",
  "index": 0,
  "props": {
   "content": "Giải pháp thiết kế thi công trọn gói của NUT Design mang lại cho khách hàng một quy trình hoàn chỉnh, đồng bộ và tối ưu không gian cuối cùng vừa đẹp, vừa tiện nghi và đúng với mong muốn ban đầu của gia chủ.",
   "image": "/files/6ea7ca5d-9d0d-4d07-8862-20ff718cc79c.jpg",
   "title": "DỊCH VỤ"
  }
 },
 {
  "page": "/bao-hanh-va-bao-tri",
  "index": 0,
  "props": {
   "content": "NUT DESIGN",
   "title": "BẢO HÀNH VÀ BẢO TRÌ",
   "image": "/files/60fc5ff9-02a9-41ce-95d1-28d6cedff9d4.jpg"
  }
 },
 {
  "page": "/ve-chung-toi",
  "index": 0,
  "props": {
   "content": "NUT Design",
   "image": "/files/7d6da3b8-1b5e-4257-a3f9-a4ef72e73656.jpg",
   "title": "VỀ CHÚNG TÔI"
  }
 },
 {
  "page": "/doi-ngu-kien-truc-su",
  "index": 0,
  "props": {
   "content": "<br>",
   "title": "ĐỘI NGŨ KIẾN TRÚC SƯ",
   "image": "/files/8ded2c30-f93f-4701-b50a-388c3d76a425.jpg"
  }
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
