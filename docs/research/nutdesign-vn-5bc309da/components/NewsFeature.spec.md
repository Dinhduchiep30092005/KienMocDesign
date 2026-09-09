# NewsFeature Specification

## Overview
- **Target file:** `src/components/site/sections/NewsFeature.tsx`
- **Scope attribute:** `data-v-2d0ca412` — mọi phần tử SFC gốc render đều mang thuộc tính này và
  stylesheet đã vendor chọn theo nó. Phát nó ra trên **mọi** phần tử của component.
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/NewsFeature.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-2d0ca412.css`
- **Xuất hiện ở:** cả 77 trang chi tiết dự án `/du-an/<slug>`.

Khối "dự án khác" cuối trang chi tiết: tiêu đề + mô tả HTML, lưới 3 cột thẻ dự án, và một
nút tuỳ chọn. Tiêu đề, lưới và nút mỗi phần mang `fadeInUp` riêng.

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
wi=gu("categoty",()=>({fetchCategory:async()=>await ft.get("public/category"),getCategory:async(o={})=>{const l=new URLSearchParams;return Object.entries(o).forEach(([a,c])=>{Array.isArray(c)?c.forEach(u=>l.append(a,String(u))):c!=null&&l.append(a,String(c))}),await ft.get(`admin/category?${l.toString()}`)},getCategoryById:async o=>await ft.get("public/category/detail?id="+o),getCategoryBySlug:async o=>await ft.get("public/category/detail?slug="+o),createCategory:async o=>{const l={...o,id:+o.id};return await ft.post("admin/category",l)},updateCategory:async o=>{const l={...o,id:+o.id};return await ft.put("admin/category",l)}})),Qi=gu("post",()=>({fetchPost:async(o={})=>{const l=new URLSearchParams;return Object.entries(o).forEach(([a,c])=>{Array.isArray(c)?c.forEach(u=>l.append(a,String(u))):c!=null&&l.append(a,String(c))}),await ft.get(`admin/service?${l.toString()}`)},getPostBySlug:async o=>await ft.get("public/service/detail?slug="+o),getPostById:async o=>await ft.get("public/service/detail?id="+o),createPost:async o=>{const l={...o,id:+o.id};return await ft.post("admin/service",l)},updatePost:async o=>{const l={...o,id:+o.id};return await ft.put("admin/service",l)},getPostByCategory:async o=>await ft.get("admin/service/getByCategory",{params:{categoryId:o.categoryId,subCategoryIds:o.subCategoryIds},paramsSerializer:l=>{const a=new URLSearchParams;return a.append("categoryId",l.categoryId),l.subCategoryIds.forEach(c=>a.append("subCategoryIds",c)),a.toString()}})})),EI={class:"text-center q-mb-xl"},xI={class:"heading-title text-weight-600 q-mb-md"},TI=["innerHTML"],CI={class:"block-feature-news q-mb-xl"},kI={class:"relative overflow-hidden box-image w-100"},PI={class:"q-px-md q-pt-md q-pb-lg text-left w-100"},LI={class:"font-size-16 text-weight-600 q-mb-sm ellipsis-2-lines"},OI={class:"text-grey-10 q-mb-sm ellipsis-3-lines text-justify"},II={class:"q-my-md"},AI={key:0,class:"text-center"},MI={__name:"NewsFeature",props:{title:{type:String,default:"Tiêu đề"},content:{type:String,default:"<strong>NUT</strong> – Mô tả"},items:{type:Array,default:()=>[{slug:"tin-tuc/tintuc-1",backgroundImg:pe,name:"Tin tức nổi bật 1",body:`[
              {
                "name": "BannerImageBase",
                "props": {
                  "backgroundImg": "${pe}"
                },
                "metaProps": {
                  "backgroundImg": {
                    "type": "File",
                    "default": null
                  }
                }
              },
              {
                "name": "IntroSection",
                "props": {
                  "content": "<p>Mô tả... </p>"
                },
                "metaProps": {
                  "dark": {
                    "type": "Boolean",
                    "default": false
                  },
                  "title": {
                    "type": "Text",
                    "default": null
                  },
                  "button": {
                    "type": "Object",
                    "default": null
                  },
                  "content": {
                    "type": "Html",
                    "default": " "
                  },
                  "maxWidth": {
                    "type": "Number",
                    "default": null
                  },
                  "fontSizeTitle": {
                    "type": "Number",
                    "default": null
                  }
                }
              }
            ]`},{slug:"tin-tuc/tintuc-2",backgroundImg:pe,name:"Tin tức nổi bật 2",body:`[
              {
                "name": "BannerImageBase",
                "props": {
                  "backgroundImg": "${pe}"
                },
                "metaProps": {
                  "backgroundImg": {
                    "type": "File",
                    "default": null
                  }
                }
              },
              {
                "name": "IntroSection",
                "props": {
                  "content": "<p>Mô tả... </p>"
                },
                "metaProps": {
                  "dark": {
                    "type": "Boolean",
                    "default": false
                  },
                  "title": {
                    "type": "Text",
                    "default": null
                  },
                  "button": {
                    "type": "Object",
                    "default": null
                  },
                  "content": {
                    "type": "Html",
                    "default": " "
                  },
                  "maxWidth": {
                    "type": "Number",
                    "default": null
                  },
                  "fontSizeTitle": {
                    "type": "Number",
                    "default": null
                  }
                }
              }
            ]`},{slug:"tin-tuc/tintuc-3",backgroundImg:pe,name:"Tin tức nổi bật 3",body:`[
              {
                "name": "BannerImageBase",
                "props": {
                  "backgroundImg": "${pe}"
                },
                "metaProps": {
                  "backgroundImg": {
                    "type": "File",
                    "default": null
                  }
                }
              },
              {
                "name": "IntroSection",
                "props": {
                  "content": "<p>Mô tả... </p>"
                },
                "metaProps": {
                  "dark": {
                    "type": "Boolean",
                    "default": false
                  },
                  "title": {
                    "type": "Text",
                    "default": null
                  },
                  "button": {
                    "type": "Object",
                    "default": null
                  },
                  "content": {
                    "type": "Html",
                    "default": " "
                  },
                  "maxWidth": {
                    "type": "Number",
                    "default": null
                  },
                  "fontSizeTitle": {
                    "type": "Number",
                    "default": null
                  }
                }
              }
            ]`}]},button:{type:Object,default:null}},setup(e){const t=e,{normalizedLink:n}=In(un(t.button,"slug")),i=f=>{try{const p=JSON.parse(f||null);if(!Array.isArray(p))return"";const d=p.find(m=>{var b;return(b=m.props)==null?void 0:b.content});return d&&d.props.content?d.props.content.replace(/<\/?[^>]+(>|$)/g,"").trim():""}catch(p){return console.warn("Invalid JSON body:",p),""}},s=se([]),{fetchPost:r}=Qi(),{getCategory:o}=wi(),l=f=>typeof f!="string"?null:f.startsWith("post-")?{type:"post",id:Number(f.slice(5))}:f.startsWith("cat-")?{type:"cat",id:Number(f.slice(4))}:null,a=async f=>{if(!(f!=null&&f.length))return[];const p=await r({ids:f});return(p==null?void 0:p.data)??p??[]},c=async f=>{if(!(f!=null&&f.length))return[];const p=await o({ids:f});return(p==null?void 0:p.data)??p??[]},u=async f=>{try{const p=(f||[]).map(l).filter(y=>y&&Number.isFinite(y.id));if(p.length===0&&Array.isArray(f)&&f.length>0&&typeof f[0]=="object"){s.value=f;return}const d=[...new Set(p.filter(y=>y.type==="cat").map(y=>y.id))],m=[...new Set(p.filter(y=>y.type==="post").map(y=>y.id))],[b,S]=await Promise.all([c(d),a(m)]),v=new Map((b||[]).map(y=>[y.id,y])),h=new Map((S||[]).map(y=>[y.id,y])),g=[];for(const y of p)if(y.type==="cat"){const _=v.get(y.id);_&&g.push({..._,name:_.name,slug:_.slug,backgroundImg:_.backgroundImg})}else if(y.type==="post"){const _=h.get(y.id);_&&g.push({..._,name:_.name,slug:_.slug,backgroundImg:_.backgroundImg})}s.value=g}catch(p){console.error("Lỗi khi loadByIds:",p),s.value=[]}};return ve(()=>t.items,f=>{u(f)},{immediate:!0,deep:!0}),(f,p)=>{const d=On("router-link"),m=Ye("intersect-animate");return B(),G("section",{class:be(["text-grey-10",f.$q.screen.lt.md?" q-pa-sm":"q-pa-md"])},[N("div",{class:be(["q-mx-auto",f.$q.screen.lt.md?"w-100":"elementor-container"])},[Se((B(),G("div",EI,[N("h2",xI,Ee(e.title),1),N("p",{class:"text-weight-regular",innerHTML:e.content},null,8,TI)])),[[m,{animation:"fadeInUp"}]]),Se((B(),G("div",CI,[(B(!0),G(Ce,null,Xe(s.value,(b,S)=>(B(),G("div",{key:S},[re(d,{class:"card card-new bg-white full-height flex cursor-pointer text-underline-none text-black",to:"/"+b.slug},{default:Te(()=>[N("div",kI,[re(wt,{src:b.backgroundImg||ge(pe),alt:"Ảnh "+b.name,class:"img-custom w-100"},null,8,["src","alt"])]),N("div",PI,[N("p",LI,Ee(b.name),1),N("p",OI,Ee(i(b.body)),1),N("div",II,[re(d,{to:b.slug,class:"link-custom text-weight-600 text-grey-10 text-underline-none"},{default:Te(()=>[p[0]||(p[0]=Kn(" Chi tiết ")),re(St,{name:"keyboard_double_arrow_right"})]),_:2,__:[0]},1032,["to"])])])]),_:2},1032,["to"])]))),128))])),[[m,{animation:"fadeInUp"}]]),e.button?Se((B(),G("div",AI,[re(ct,{class:"btn-dark q-mt-md q-px-xl",href:ge(n),label:e.button.name,rounded:"",unelevated:""},null,8,["href","label"])])),[[m,{animation:"fadeInUp"}]]):Oe("",!0)],2)],2)}}},NI=De(MI,[["__scopeId","data-v-2d0ca412"]])
```

## Original scoped CSS (đã có sẵn trong src/styles/site.css — KHÔNG thêm lại)

```css
.block-feature-news[data-v-2d0ca412]{display:grid;grid-template-columns:repeat(3,1fr);grid-gap:20px}
.card-new[data-v-2d0ca412]{transition:.3s ease}
.card-new[data-v-2d0ca412]{border:1px solid #c2c2c2}
.box-image[data-v-2d0ca412]{height:240px}
.img-custom[data-v-2d0ca412]{transition:.3s;height:240px}
.img-custom[data-v-2d0ca412]:hover{transform:scale(1.1)}
.link-custom[data-v-2d0ca412]{transition:all .3s}
.link-custom[data-v-2d0ca412]:hover{opacity:.7}
@media (max-width: 1024px){.block-feature-news[data-v-2d0ca412]{grid-template-columns:repeat(2,1fr)}}
@media (max-width: 768px){.block-feature-news[data-v-2d0ca412]{grid-template-columns:repeat(1,1fr)}}
```

## Props trong dữ liệu CMS thật

| Prop | Số trang có | Kiểu |
|---|---|---|
| `content` | 77 / 77 | string |
| `button` | 77 / 77 | object |
| `title` | 77 / 77 | string |
| `items` | 77 / 77 | array |

## Điểm phải giữ đúng

- `items` là mảng chuỗi `"post-<id>"` (đôi chỗ lẫn `null`) và đi qua đúng `loadByIds`
  (`resolveItems` bên bản port). Mảng object thì dùng thẳng, giống bản gốc.
- **Đoạn mô tả của mỗi thẻ được rút ra từ `body` của bài được trỏ tới**, không phải từ `description`:
  parse `body`, tìm block **đầu tiên** có `props.content`, gỡ hết thẻ HTML rồi `trim`. JSON hỏng thì trả
  chuỗi rỗng. Vì vậy `resolveItems` phải mang theo `body` thì thẻ mới có mô tả.
- **Hai liên kết trong một thẻ dùng href khác nhau, và đó là quirk của bản gốc:** thẻ ngoài trỏ tới
  `"/" + slug` (tuyệt đối), còn liên kết "Chi tiết" bên trong trỏ tới `slug` trần — tức là một đường dẫn
  **tương đối**. Giữ nguyên, đừng "sửa" cho giống nhau.
- `<section>` đổi lớp đệm theo màn hình: `ltMd` → `q-pa-sm`, còn lại `q-pa-md`; lớp trong đổi
  `w-100` ↔ `elementor-container` theo cùng ngưỡng.
- Nút cuối chỉ hiện khi có `button`, dùng `normalizedLink()` trên `button.slug`.

## Payload thật (nguyên văn từ API)

```json
[
 {
  "page": "/du-an/vinhomes-dcapitale",
  "index": 3,
  "props": {
   "content": "<br>",
   "button": {
    "name": "Xem thêm",
    "slug": "https://nutdesign.vn/du-an-thuc-te"
   },
   "title": "DỰ ÁN KHÁC",
   "items": [
    "post-16",
    "post-7",
    "post-23"
   ]
  }
 },
 {
  "page": "/du-an/han-jardin",
  "index": 3,
  "props": {
   "content": "<br>",
   "button": {
    "name": "Xem thêm",
    "slug": "https://nutdesign.vn/du-an-thuc-te"
   },
   "title": "DỰ ÁN KHÁC",
   "items": [
    "post-45",
    "post-42",
    "post-10"
   ]
  }
 },
 {
  "page": "/du-an/haven-park-residences-ecopark",
  "index": 3,
  "props": {
   "content": "<br>",
   "button": {
    "name": "Xem thêm",
    "slug": "https://nutdesign.vn/du-an-thuc-te"
   },
   "title": "DỰ ÁN KHÁC",
   "items": [
    "post-22",
    "post-4",
    "post-23"
   ]
  }
 }
]
```
