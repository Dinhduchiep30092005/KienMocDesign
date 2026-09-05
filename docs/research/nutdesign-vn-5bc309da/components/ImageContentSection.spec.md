# ImageContentSection Specification

## Overview
- **Target file:** `src/components/site/sections/ImageContentSection.tsx`
- **Scope attribute:** `data-v-9bf0f522` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/gioi-thieu-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/ImageContentSection.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-9bf0f522.css`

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
Object.freeze(Object.defineProperty({__proto__:null,default:gP},Symbol.toStringTag,{value:"Module"})),yP=["src","alt"],bP={class:"flex q-py-md q-px-xl items-center content-center"},_P={key:0,class:"w-100"},SP={class:"section-title text-uppercase text-weight-600 q-mb-md word-break"},wP=["innerHTML"],EP=["src"],xP={__name:"ImageContentSection",props:{image:{type:String,default:pe},title:{type:String,default:"Tiêu đề"},content:{type:String,default:"Mô tả"},imagePosition:{type:String,default:"left"},reverse:{type:[Boolean,String],default:!1},contentCenter:{type:[Boolean,String],default:!1}},setup(e){const t=e,n=q(()=>`col-12 ${t.contentCenter?"col-md-6":"col-md-8"}`),i=q(()=>`col-12 ${t.contentCenter?"col-md-6":"col-md-4"}`);return(s,r)=>{const o=Ye("intersect-animate");return B(),G("section",{class:be(["row bg-grey-2 overflow-hidden",{"flex-wrap-reverse":e.reverse}])},[e.imagePosition.toLocaleLowerCase()==="left"?Se((B(),G("div",{key:0,class:be(n.value)},[N("img",{src:e.image,alt:"Ảnh "+e.title,class:"section-image"},null,8,yP)],2)),[[o,{animation:"fadeInLeft"}]]):Oe("",!0),Se((B(),G("div",{class:be([i.value,"col-12 flex"])},[N("div",bP,[e.title?(B(),G("div",_P,[N("h2",SP,Ee(e.title),1)])):Oe("",!0),N("div",{class:"section-content word-break",innerHTML:e.content},null,8,wP)])],2)),[[o,{animation:e.imagePosition.toLocaleLowerCase()==="left"?"fadeInRight":"fadeInLeft"}]]),e.imagePosition.toLocaleLowerCase()==="right"?Se((B(),G("div",{key:1,class:be(n.value)},[N("img",{src:e.image,alt:"image",class:"section-image"},null,8,EP)],2)),[[o,{animation:"fadeInRight"}]]):Oe("",!0)],2)}}},TP=De(xP,[["__scopeId","data-v-9bf0f522"]]),CP=Object.freeze(Object.defineProperty({__proto__:null,default:TP},Symbol.toStringTag,{value:"Module"})),kP={class:"block-intro"},PP={class:"heading-title text-weight-600 text-uppercase text-center word-
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.section-image[data-v-9bf0f522]{width:100%;object-fit:cover}
.section-title[data-v-9bf0f522]{font-size:1.2rem;line-height:1.5em;letter-spacing:1px}
.section-content[data-v-9bf0f522]{line-height:1.6}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/gioi-thieu",
  "index": 2,
  "props": {
   "content": "<div>Chúng tôi đặt câu hỏi:</div><div>&nbsp;“Điều gì khiến một tổ ấm trở nên trọn vẹn?”</div><div>Từ câu hỏi đó, NUT Design ra đời với triết lý rõ ràng:</div><div>&nbsp;Thiết kế tốt phải bắt đầu từ sự lắng nghe và thấu hiểu. Chúng tôi lựa chọn hướng đến những giá trị bền vững.&nbsp;</div><div>Slogan “Sáng tạo những gì bạn muốn” là kim chỉ nam cho mọi dự án. Đại diện cho cam kết của NUT: Biến mong ước của khách hàng thành không gian sống lý tưởng, bằng sự sáng tạo, chuyên môn và sự tận tâm trong từng chi tiết.</div><div><br></div> ",
   "title": "SÁNG TẠO NHỮNG GÌ BẠN MUỐN",
   "contentCenter": true,
   "image": "/files/a6442cee-0294-4a32-9962-754e871d0475.jpg"
  }
 },
 {
  "page": "/gioi-thieu",
  "index": 3,
  "props": {
   "content": "<div>NUT Design hướng đến trở thành một trong những đơn vị thiết kế – thi công kiến trúc nội thất hiện đại uy tín hàng đầu. Chúng tôi định hướng phát triển thành thương hiệu đi đầu trong việc thiết kế không gian hiện đại – chỉn chu – bền vững, tạo ra những tổ ấm có giá trị cao và trải nghiệm sống chất lượng cho khách hàng.</div><div><br></div> ",
   "reverse": true,
   "imagePosition": "right",
   "title": " Tầm nhìn",
   "contentCenter": true,
   "image": "/files/c9664280-1612-405b-a6dd-e072004f32dc.jpg"
  }
 },
 {
  "page": "/gioi-thieu",
  "index": 4,
  "props": {
   "content": "<div>Sứ mệnh của NUT Design là mang đến những giải pháp thiết kế – thi công nội thất hiện đại, tiện nghi và bền vững, đáp ứng trọn vẹn mong muốn của gia chủ. Chúng tôi tạo ra không gian sống không chỉ đẹp về hình thức, mà còn thật sự vận hành tốt, mang lại cảm xúc và giá trị lâu dài</div><div>NUT mong muốn được đồng hành cùng khách hàng để xây dựng một tổ ấm hiện đại và giàu trải nghiệm.</div><div><br></div> ",
   "title": "Sứ mệnh",
   "contentCenter": true,
   "image": "/files/256f703d-1c55-4486-aa1b-f46533adf5d6.png"
  }
 },
 {
  "page": "/gioi-thieu",
  "index": 5,
  "props": {
   "content": "Tại NUT Design, khách hàng là trung tâm của mọi quyết định thiết kế. Chúng tôi bắt đầu bằng việc lắng nghe để thấu hiểu nhu cầu thật của gia chủ, từ đó phát triển giải pháp hiện đại, chỉn chu và bền vững. NUT cam kết đồng hành cùng khách hàng từ ý tưởng đến hoàn thiện, đảm bảo trải nghiệm minh bạch, chuyên nghiệp và chất lượng nhất. ",
   "imagePosition": "right",
   "title": "Giá trị cốt lõi",
   "reverse": true,
   "contentCenter": true,
   "image": "/files/a340e797-d6d3-467b-bbee-01a7c8b699cc.jpg"
  }
 },
 {
  "page": "/ve-chung-toi",
  "index": 3,
  "props": {
   "content": "<div>Chúng tôi đặt câu hỏi:</div><div>&nbsp;“Điều gì khiến một tổ ấm trở nên trọn vẹn?”</div><div>Từ câu hỏi đó, NUT Design ra đời với triết lý rõ ràng:</div><div>&nbsp;Thiết kế tốt phải bắt đầu từ sự lắng nghe và thấu hiểu. Chúng tôi lựa chọn hướng đến những giá trị bền vững.&nbsp;</div><div>Slogan “Sáng tạo những gì bạn muốn” là kim chỉ nam cho mọi dự án. Đại diện cho cam kết của NUT: Biến mong ước của khách hàng thành không gian sống lý tưởng, bằng sự sáng tạo, chuyên môn và sự tận tâm trong từng chi tiết.</div>",
   "imagePosition": "left",
   "title": "SÁNG TẠO NHỮNG GÌ BẠN MUỐN",
   "contentCenter": true,
   "image": "/files/e3a22466-5510-417a-a026-97d0059bfe00.jpg"
  }
 },
 {
  "page": "/ve-chung-toi",
  "index": 4,
  "props": {
   "content": "NUT Design hướng đến trở thành một trong những đơn vị thiết kế – thi công kiến trúc nội thất hiện đại uy tín hàng đầu. Chúng tôi định hướng phát triển thành thương hiệu đi đầu trong việc thiết kế không gian hiện đại – chỉn chu – bền vững, tạo ra những tổ ấm có giá trị cao và trải nghiệm sống chất lượng cho khách hàng.",
   "imagePosition": "right",
   "title": "Tầm nhìn",
   "contentCenter": true,
   "image": "/files/38fad5d9-510a-467b-b9ea-30fd559c4883.jpg",
   "reverse": true
  }
 },
 {
  "page": "/ve-chung-toi",
  "index": 5,
  "props": {
   "content": "<div>Sứ mệnh của NUT Design là mang đến những giải pháp thiết kế – thi công nội thất hiện đại, tiện nghi và bền vững, đáp ứng trọn vẹn mong muốn của gia chủ. Chúng tôi tạo ra không gian sống không chỉ đẹp về hình thức, mà còn thật sự vận hành tốt, mang lại cảm xúc và giá trị lâu dài</div><div>NUT mong muốn được đồng hành cùng khách hàng để xây dựng một tổ ấm hiện đại và giàu trải nghiệm</div>",
   "contentCenter": true,
   "title": "Sứ mệnh",
   "image": "/files/8f5657c6-83e9-412a-9d40-570728e73e43.png"
  }
 },
 {
  "page": "/ve-chung-toi",
  "index": 6,
  "props": {
   "content": "Tại NUT Design, khách hàng là trung tâm của mọi quyết định thiết kế. Chúng tôi bắt đầu bằng việc lắng nghe để thấu hiểu nhu cầu thật của gia chủ, từ đó phát triển giải pháp hiện đại, chỉn chu và bền vững. NUT cam kết đồng hành cùng khách hàng từ ý tưởng đến hoàn thiện, đảm bảo trải nghiệm minh bạch, chuyên nghiệp và chất lượng nhất.",
   "imagePosition": "right",
   "title": "Giá trị cốt lõi",
   "contentCenter": true,
   "image": "/files/b297e92d-710d-407f-b2f1-e56cbf56a15e.jpg",
   "reverse": true
  }
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
