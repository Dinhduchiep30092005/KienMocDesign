# BaseCoverflowShowcase Specification

## Overview
- **Target file:** `src/components/site/sections/BaseCoverflowShowcase.tsx`
- **Scope attribute:** `data-v-25c260f5` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/home-showcase-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/BaseCoverflowShowcase.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-25c260f5.css`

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
Object.freeze(Object.defineProperty({__proto__:null,default:hN},Symbol.toStringTag,{value:"Module"})),vN=["src","alt"],yN={__name:"BaseCoverflowShowcase",props:{slides:{type:Array,default:()=>[{backgroundImg:pe,name:"Tên dự án 1"},{backgroundImg:pe,name:"Tên dự án 2"},{backgroundImg:pe,name:"Tên dự án 3"},{backgroundImg:pe,name:"Tên dự án 4"},{backgroundImg:pe,name:"Tên dự án 5"}]},buttons:{type:Array,default:()=>[{name:"Đăng ký thiết kế",slug:"lien-he"},{name:"xem Thêm dự án khác",slug:"du-an"}]}},setup(e){const t=se(null),n=e,{normalizedLink:i}=In(un(n.button,"slug")),s=se(null),r=se(0),o=u=>{u.params.pagination.el=t.value,u.pagination.destroy(),u.pagination.init(),u.pagination.render(),u.pagination.update(),s.value=u,r.value=u.realIndex??u.activeIndex??0},l=u=>{r.value=u.realIndex??u.activeIndex??0},a=q(()=>n.slides[r.value]||{name:"",subtitle:""}),c={320:{slidesPerView:1,spaceBetween:10},640:{slidesPerView:1,spaceBetween:15},768:{slidesPerView:1.7,coverflowEffect:{stretch:"-5%"}},1024:{slidesPerView:1.8,spaceBetween:10,coverflowEffect:{stretch:"-6%"}}};return(u,f)=>(B(),G("section",null,[re(ge(Jr),{modules:[ge(el),ge(eo),ge(Vu),ge(Jv),ge(DO)],"slides-per-view":1,"centered-slides":!0,autoplay:{delay:5e3,disableOnInteraction:!1,pauseOnMouseEnter:!0},loop:!0,pagination:{clickable:!0,el:t.value,bulletClass:"custom-bullet",bulletActiveClass:"custom-bullet-active"},navigation:!0,speed:1500,effect:"coverflow",class:be(["w-100","fullscreen-swiper"]),breakpoints:c,zoom:{maxRatio:3,minRatio:2},coverflowEffect:{rotate:0,scale:1,modifier:1.8,slideShadows:!0},onSwiper:o,onSlideChange:l},{default:Te(()=>[(B(!0),G(Ce,null,Xe(e.slides,(p,d)=>(B(),Ze(ge(Zr),{key:d},{default:Te(()=>[N("img",{src:p.backgroundImg,class:"slide-logo w-100 h-100",alt:"Ảnh "+d},null,8,vN)]),_:2},1024))),128))]),_:1},8,["modules","pagination"]),N("div",{ref_key:"paginationRef",ref:t,class:"custom-pagination q-mt-md"},null,512),N("div",{class:be(["slide-title-outer q-mt-lg",u.$q.screen.lt.md?"q-ma-md":""])},[re(Ln,{name:"fade-title",mode:"out-in"},{default:Te(()=>[(B(),G("div",{class:"title",key:a.value.name},[N("strong",null,Ee(a.value.name),1)]))]),_:1}),a.value.subtitle?(B(),Ze(Ln,{key:0,name:"fade-subtitle",mode:"out-in"},{default:Te(()=>[(B(),G("div",{class:"subtitle",key:a.value.subtitle},Ee(a.value.subtitle),1))]),_:1})):Oe("",!0)],2),N("div",{class:be(["flex justify-center items-center",u.$q.screen.lt.md?"q-py-md":"q-py-xl"])},[(B(!0),G(Ce,null,Xe(e.buttons,(p,d)=>(B(),Ze(ct,{key:d,href:ge(i),label:p.name,rounded:"",unelevated:"",class:be(["btn-dark q-mt-md q-px-xl",d>0?"q-mx-md":""])},null,8,["href","label","class"]))),128))],2)]))}},bN=De(yN,[["__scopeId","data-v-25c260f5"]]),_N=Object.freeze(Object.defineProperty({__proto__:null,default:bN},Symbol.toStringTag,{value:"Module"})),SN=["src","alt"],wN={__name:"BaseImageSwiper",props:{images:{type:Array,required:!1,default:()=>[{
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.fullscreen-swiper[data-v-25c260f5]{height:100%}
.slide-logo[data-v-25c260f5]{object-fit:cover}
.swiper-slide-active[data-v-25c260f5]{transform:scale(1.5);transition:transform 2s ease}
[data-v-25c260f5] .swiper-button-next,[data-v-25c260f5] .swiper-button-prev{width:40px;height:80px;background-repeat:no-repeat;background-position:center;background-size:80%;transition:all .3s ease}
[data-v-25c260f5] .swiper-button-next svg,[data-v-25c260f5] .swiper-button-prev svg{display:none}
[data-v-25c260f5] .swiper-button-next:hover,[data-v-25c260f5] .swiper-button-prev:hover{background-size:82%}
[data-v-25c260f5] .swiper-button-next{background-image:url("data:image/svg+xml,%3c?xml%20version='1.0'%20encoding='UTF-8'%20standalone='no'?%3e%3c!--%20Created%20with%20Inkscape%20(http://www.inkscape.org/)%20--%3e%3csvg%20width='40'%20height='80'%20viewBox='0%200%2010.583333%2021.166667'%20version='1.1'%20id='svg5'%20xmlns='http://www.w3.org/2000/svg'%20xmlns:svg='http://www.w3.org/2000/svg'%3e%3cdefs%20id='defs2'%20/%3e%3cg%20id='layer1'%3e%3cpath%20style='color:%23000000;fill:%23000000;stroke-linecap:round;stroke-linejoin:round;-inkscape-stroke:none'%20d='M%202.7851563,0.0234375%20A%20-0.24083699,0.24083699%200%200%200%202.6679688,0.34179688%20L%207.4316406,10.583984%202.6679688,20.824219%20a%20-0.24083699,0.24083699%200%200%200%200.1171875,0.320312%20-0.24083699,0.24083699%200%200%200%200.3203125,-0.117187%20L%207.9160156,10.685547%20a%20-0.24086108,0.24086108%200%200%200%200,-0.203125%20L%203.1054688,0.13867187%20A%20-0.24083699,0.24083699%200%200%200%202.7851563,0.0234375%20Z'%20id='path981'%20/%3e%3c/g%3e%3c/svg%3e")}
[data-v-25c260f5] .swiper-button-prev{background-image:url("data:image/svg+xml,%3c?xml%20version='1.0'%20encoding='UTF-8'%20standalone='no'?%3e%3c!--%20Created%20with%20Inkscape%20(http://www.inkscape.org/)%20--%3e%3csvg%20width='40'%20height='80'%20viewBox='0%200%2010.583333%2021.166667'%20version='1.1'%20id='svg5'%20xmlns='http://www.w3.org/2000/svg'%20xmlns:svg='http://www.w3.org/2000/svg'%3e%3cdefs%20id='defs2'%20/%3e%3cg%20id='layer1'%3e%3cpath%20style='color:%23000000;fill:%23000000;stroke-linecap:round;stroke-linejoin:round;-inkscape-stroke:none'%20d='M%207.7987488,0.0234375%20A%20-0.24083699,0.24083699%200%200%201%207.9159363,0.34179688%20L%203.1522645,10.583984%207.9159363,20.824219%20A%20-0.24083699,0.24083699%200%200%201%207.7987488,21.144531%20-0.24083699,0.24083699%200%200%201%207.4784363,21.027344%20L%202.6678895,10.685547%20a%20-0.24086108,0.24086108%200%200%201%200,-0.203125%20L%207.4784363,0.13867187%20A%20-0.24083699,0.24083699%200%200%201%207.7987488,0.0234375%20Z'%20id='path981'%20/%3e%3c/g%3e%3c/svg%3e")}
.custom-pagination[data-v-25c260f5]{display:flex;justify-content:center;gap:12px;pointer-events:auto;z-index:20;height:auto;align-items:center}
[data-v-25c260f5] .custom-bullet{width:6px;height:6px;background-color:#000;border-radius:50%;opacity:.9;transition:transform .25s ease,background .25s ease,opacity .25s ease;display:inline-block;margin:5px 10px;position:relative}
[data-v-25c260f5] .custom-bullet-active{position:relative;margin:7px;opacity:1}
[data-v-25c260f5] .custom-bullet:after,[data-v-25c260f5] .custom-bullet.custom-bullet-active:after{content:"";position:absolute;top:50%;left:50%;width:300%;height:300%;border:1px solid black;border-radius:50%;transform:translate(-50%,-50%);transition:2s;opacity:0}
[data-v-25c260f5] .custom-bullet:hover:after,[data-v-25c260f5] .custom-bullet.custom-bullet-active:after{opacity:1}
.slide-title-outer[data-v-25c260f5]{text-align:center;pointer-events:none}
.slide-title-outer .title[data-v-25c260f5]{font-size:1.25rem;font-weight:700;letter-spacing:1px}
.slide-title-outer .subtitle[data-v-25c260f5]{margin-top:6px;font-size:14px;color:#6b6b6b;letter-spacing:1px}
.fade-title-enter-active[data-v-25c260f5],.fade-title-leave-active[data-v-25c260f5],.fade-subtitle-enter-active[data-v-25c260f5],.fade-subtitle-leave-active[data-v-25c260f5]{transition:opacity .6s cubic-bezier(.4,0,.2,1),transform .6s cubic-bezier(.4,0,.2,1)}
.fade-title-enter-from[data-v-25c260f5],.fade-title-leave-to[data-v-25c260f5],.fade-subtitle-enter-from[data-v-25c260f5],.fade-subtitle-leave-to[data-v-25c260f5]{opacity:0;transform:translateY(10px)}
.fade-title-enter-to[data-v-25c260f5],.fade-title-leave-from[data-v-25c260f5],.fade-subtitle-enter-to[data-v-25c260f5],.fade-subtitle-leave-from[data-v-25c260f5]{opacity:1;transform:translateY(0)}
@media (max-width: 1024px){[data-v-25c260f5] .swiper-button-next,[data-v-25c260f5] .swiper-button-prev{width:50px;height:50px}.slide-title-outer .title[data-v-25c260f5]{font-size:1.125rem}}
@media (max-width: 768px){[data-v-25c260f5] .swiper-button-next,[data-v-25c260f5] .swiper-button-prev{width:40px;height:40px}.slide-title-outer .title[data-v-25c260f5]{font-size:1rem}}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/",
  "index": 2,
  "props": {
   "slides": [
    {
     "name": "THE MATRIX ONE",
     "slug": "du-an/the-matrix-one-ii",
     "backgroundImg": "/files/714dd903-726b-4ff7-9bbc-8133a3ca875a.jpg",
     "childName": {
      "__key": "1763027700000LFStudioVN.com_01398--.jpg10883932"
     }
    },
    {
     "name": "DUPLEX SUNSHINE GREEN ICONIC",
     "slug": "du-an/thiet-ke/duplex-sunshine-green-iconic",
     "backgroundImg": "/files/0fb3ae0c-20ff-44dc-b196-a3da7c77066c.jpg",
     "childName": {
      "__key": "1768968590000A_PK_005.0000.jpg2173756"
     }
    },
    {
     "name": "NHÀ PHỐ TÂY HỒ",
     "slug": "du-an/nha-pho-tay-ho",
     "backgroundImg": "/files/6e0e34c6-0238-4c02-b592-a2ef71093cfb.jpg",
     "childName": {
      "__key": "1763027686000NUT THUY KHUE1441.jpg23473394"
     }
    },
    {
     "name": "VINHOMES OCEAN PARK 3",
     "slug": "du-an/vinhomes-ocean-park-3",
     "backgroundImg": "/files/a59d537f-5cd1-4b35-adef-c85cb6b90399.png",
     "childName": {
      "__key": "1774062059089Goldtower (4).png15197458"
     }
    },
    {
     "name": "CT8 MỸ ĐÌNH",
     "slug": "du-an/thiet-ke/ct8-my-dinh",
     "backgroundImg": "/files/2f3708e9-1773-40e8-9cc9-0a2aad09ec0d.png",
     "childName": {
      "__key": "1772167458785CT8.png2938103"
     }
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
