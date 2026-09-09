# ProjectDetailSection Specification

## Overview
- **Target file:** `src/components/site/sections/ProjectDetailSection.tsx`
- **Scope attribute:** `data-v-2f865aa0` — mọi phần tử SFC gốc render đều mang thuộc tính này và
  stylesheet đã vendor chọn theo nó. Phát nó ra trên **mọi** phần tử của component.
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/ProjectDetailSection.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-2f865aa0.css`
- **Xuất hiện ở:** cả 77 trang chi tiết dự án `/du-an/<slug>`.

Dải hai cột "nội dung bên trái, ảnh bên phải" mở đầu phần mô tả của mỗi trang chi tiết dự án.
Cột trái nhận `fadeInLeft`, cột phải nhận `fadeInRight`; `<section>` gốc **không** mang directive nào.

## Original compiled Vue render function

Đây là render function đã biên dịch, lấy nguyên văn từ bundle của nutdesign.vn. Nó là chuẩn gốc cho
cấu trúc DOM, tên lớp, các nhánh điều kiện và giá trị mặc định.
Minified helper aliases: `N` = createElementVNode, `G`/`B` = openBlock+createElementBlock,
`be` = normalizeClass, `nt` = normalizeStyle, `Ee` = toDisplayString, `Xe` = renderList,
`re` = createVNode, `Se` = withDirectives, `Ye` = resolveDirective, `On` = resolveComponent,
`Oe` = createCommentVNode (the `v-if` else branch), `Ze` = createBlock, `Ce` = Fragment,
`ct` = QBtn, `wt` = QImg, `St` = QIcon, `iy` = QDialog, `ey` = QCard, `GN` = QCarousel,
`VN` = QCarouselSlide, `Js` = withKeys, `pe` = the `defaultNoImage` placeholder.

```js
yM={class:"content-image-block overflow-hidden"},bM={class:"container"},_M={class:"title"},SM=["innerHTML"],wM={class:"col right"},EM={class:"image-wrapper"},xM=["src","alt"],TM={class:"image-desc q-mt-md"},CM=["innerHTML"],kM={__name:"ProjectDetailSection",props:{title:{type:String,default:"Tiêu đề"},content:{type:String,default:null},image:{type:String,default:null},descriptionImage:{type:String,default:""},reverse:{type:Boolean,default:!1}},setup(e){return(t,n)=>{const i=Ye("intersect-animate");return B(),G("section",yM,[N("div",bM,[N("div",{class:be(["row",{reverse:e.reverse}])},[Se((B(),G("div",{class:be(["col left q-pb-md",t.$q.screen.lt.md?"":"q-px-xl"])},[N("h1",_M,Ee(e.title),1),N("div",{class:"content",innerHTML:e.content},null,8,SM)],2)),[[i,{animation:"fadeInLeft"}]]),Se((B(),G("div",wM,[N("div",EM,[N("img",{src:e.image,alt:"Ảnh "+(e.title||"")},null,8,xM)]),N("div",TM,[N("div",{innerHTML:e.descriptionImage},null,8,CM)])])),[[i,{animation:"fadeInRight"}]])],2)])])}}},PM=De(kM,[["__scopeId","data-v-2f865aa0"]])
```

## Original scoped CSS (đã có sẵn trong src/styles/site.css — KHÔNG thêm lại)

```css
.content-image-block[data-v-2f865aa0]{padding:80px 0}
.container[data-v-2f865aa0]{margin:0 auto;padding:0 24px}
.row[data-v-2f865aa0]{display:flex;gap:60px;align-items:flex-start}
.row.reverse[data-v-2f865aa0]{flex-direction:row-reverse}
.left[data-v-2f865aa0]{flex:1}
.title[data-v-2f865aa0]{font-size:19px;font-weight:600;margin-bottom:24px;line-height:1.3}
.content[data-v-2f865aa0]{line-height:1.8}
.right[data-v-2f865aa0]{flex:1.1}
.image-wrapper img[data-v-2f865aa0]{width:100%;height:auto;display:block;object-fit:cover}
.image-desc[data-v-2f865aa0]{line-height:1.6}
@media (max-width: 992px){.row[data-v-2f865aa0],.row.reverse[data-v-2f865aa0]{flex-direction:column;gap:40px}}
```

## Props trong dữ liệu CMS thật

| Prop | Số trang có | Kiểu |
|---|---|---|
| `content` | 77 / 77 | string |
| `descriptionImage` | 77 / 77 | string |
| `title` | 77 / 77 | string |
| `reverse` | 2 / 77 | boolean |
| `image` | 77 / 77 | string |

## Điểm phải giữ đúng

- `title` render trong `<h1>`, không phải `<h2>` — đây là thẻ h1 của trang chi tiết.
- `content` và `descriptionImage` đều là HTML thô (`innerHTML`).
- Cột trái thêm `q-px-xl` **chỉ khi** màn hình `>= md`; dưới md thì không có lớp đệm ngang nào.
- `reverse` chỉ đổi `flex-direction` qua lớp `.row.reverse`; dữ liệu thật chỉ có `false` và `null`.
- Ảnh là thẻ `<img>` trần, **không** phải QImg — nên không có ô giữ tỉ lệ như QImg.

## Payload thật (nguyên văn từ API)

```json
[
 {
  "page": "/du-an/vinhomes-dcapitale",
  "index": 1,
  "props": {
   "content": "<div><span data-sheets-root=\"1\" style=\"color: rgb(0, 0, 0); font-size: 10pt; font-family: Arial;\"><b>Dự án |&nbsp;</b></span><span style=\"color: rgb(0, 0, 0); font-family: Arial; font-size: 13.3333px;\">Chung cư Vinhomes D'Capitale</span></div><span data-sheets-root=\"1\" style=\"color: rgb(0, 0, 0); font-size: 10pt; font-family: Arial;\"><b>Địa điểm&nbsp;</b>| Trần Duy Hưng, Hà Nội&nbsp;<br><b>Diện tích&nbsp;</b>| 118m2 - 3PN<br><b>Phong cách thiết kế&nbsp;</b>| Hiện Đại<br><b>Đơn vị thiết kế &amp; thi công&nbsp;</b>| NUT Design</span>",
   "descriptionImage": "<br>",
   "title": "THÔNG TIN DỰ ÁN THAM KHẢO ",
   "reverse": false,
   "image": "/files/d48a696b-22d3-4f58-be51-9e3bdc7dcfe0.png"
  }
 },
 {
  "page": "/du-an/han-jardin",
  "index": 1,
  "props": {
   "content": "<div><span data-sheets-root=\"1\" style=\"color: rgb(0, 0, 0); font-size: 10pt; font-family: Arial;\"><b>Dự án |&nbsp;</b></span><span style=\"color: rgb(0, 0, 0); font-family: Arial; font-size: 13.3333px;\">Chung cư Han Jardin</span></div><span data-sheets-root=\"1\" style=\"\"><b style=\"color: rgb(0, 0, 0); font-family: Arial; font-size: 10pt;\">Địa điểm&nbsp;</b><font color=\"#000000\" face=\"Arial\"><span style=\"font-size: 10pt;\">|</span><span style=\"font-size: 13.3333px;\">&nbsp;Hà Nội&nbsp;</span></font><div style=\"\"><font color=\"#000000\" face=\"Arial\"><span style=\"font-size: 13.3333px;\">&nbsp;Diện tích | 105m2</span></font></div><div style=\"\"><font color=\"#000000\" face=\"Arial\"><span style=\"font-size: 13.3333px;\">&nbsp;Phong cách thiết kế | Hiện Đại</span></font></div><b style=\"color: rgb(0, 0, 0); font-family: Arial; font-size: 10pt;\">Đơn vị thiết kế &amp; thi công&nbsp;</b><font color=\"#000000\" face=\"Arial\"><span style=\"font-size: 10pt;\">| NUT Design</span></font></span>",
   "descriptionImage": "<br>",
   "title": "THÔNG TIN DỰ ÁN THAM KHẢO ",
   "reverse": false,
   "image": "/files/ee51339f-37dc-4408-ab8b-003f6f918aee.jpg"
  }
 },
 {
  "page": "/du-an/haven-park-residences-ecopark",
  "index": 1,
  "props": {
   "content": "<div style=\"color: rgb(0, 0, 0); font-family: Futural, sans-serif; font-size: 16px;\"><span data-sheets-root=\"1\" style=\"font-family: Arial; font-size: 10pt;\"><b>Dự án |</b></span><font color=\"#000000\" face=\"Arial\"><span style=\"font-size: 13.3333px;\">&nbsp;Haven Park Residences&nbsp;</span></font></div><span data-sheets-root=\"1\" style=\"color: rgb(0, 0, 0); font-size: 10pt; font-family: Arial;\"><b>Địa điểm&nbsp;</b>| Khu đô thị Ecopark<br><b>Diện tích&nbsp;</b>|&nbsp;112m2<br><b>Phong cách thiết kế&nbsp;</b>| Hiện Đại<br><b>Đơn vị thiết kế &amp; thi công&nbsp;</b>| NUT Design</span>",
   "descriptionImage": "<br>",
   "title": "THÔNG TIN DỰ ÁN THAM KHẢO",
   "image": "/files/4e4c46d1-2702-4c4e-afe4-a8ae522b1662.png"
  }
 }
]
```
