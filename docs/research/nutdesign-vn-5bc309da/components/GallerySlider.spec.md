# GallerySlider Specification

## Overview
- **Target file:** `src/components/site/sections/GallerySlider.tsx`
- **Scope attribute:** `data-v-325ff704` — mọi phần tử SFC gốc render đều mang thuộc tính này và
  stylesheet đã vendor chọn theo nó. Phát nó ra trên **mọi** phần tử của component.
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/GallerySlider.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-325ff704.css`
- **Xuất hiện ở:** cả 77 trang chi tiết dự án `/du-an/<slug>`.

Lưới ảnh kiểu mosaic (mỗi ô chiếm số cột/hàng tính từ tỉ lệ ảnh thật) cộng một lightbox
toàn màn hình dùng QDialog + QCarousel. Toàn bộ `<section>` mang `fadeInUp`.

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
ju={left:!0,right:!0,up:!0,down:!0,horizontal:!0,vertical:!0},IN=Object.keys(ju);ju.all=!0;function Nm(e){const t={};for(const n of IN)e[n]===!0&&(t[n]=!0);return Object.keys(t).length===0?ju:(t.horizontal===!0?t.left=t.right=!0:t.left===!0&&t.right===!0&&(t.horizontal=!0),t.vertical===!0?t.up=t.down=!0:t.up===!0&&t.down===!0&&(t.vertical=!0),t.horizontal===!0&&t.vertical===!0&&(t.all=!0),t)}const AN=["INPUT","TEXTAREA"];function Rm(e,t){return t.event===void 0&&e.target!==void 0&&e.target.draggable!==!0&&typeof t.handler=="function"&&AN.includes(e.target.nodeName.toUpperCase())===!1&&(e.qClonedBy===void 0||e.qClonedBy.indexOf(t.uid)===-1)}function MN(){if(window.getSelection!==void 0){const e=window.getSelection();e.empty!==void 0?e.empty():e.removeAllRanges!==void 0&&(e.removeAllRanges(),sa.is.mobile!==!0&&e.addRange(document.createRange()))}else document.selection!==void 0&&document.selection.empty()}function NN(e){const t=[.06,6,50];return typeof e=="string"&&e.length&&e.split(":").forEach((n,i)=>{const s=parseFloat(n);s&&(t[i]=s)}),t}const RN=Wh({name:"touch-swipe",beforeMount(e,{value:t,arg:n,modifiers:i}){if(i.mouse!==!0&&et.has.touch!==!0)return;const s=i.mouseCapture===!0?"Capture":"",r={handler:t,sensitivity:NN(n),direction:Nm(i),noop:ws,mouseStart(o){Rm(o,r)&&gS(o)&&(Zs(r,"temp",[[document,"mousemove","move",`notPassive${s}`],[document,"mouseup","end","notPassiveCapture"]]),r.start(o,!0))},touchStart(o){if(Rm(o,r)){const l=o.target;Zs(r,"temp",[[l,"touchmove","move","notPassiveCapture"],[l,"touchcancel","end","notPassiveCapture"],[l,"touchend","end","notPassiveCapture"]]),r.start(o)}},start(o,l){et.is.firefox===!0&&gl(e,!0);const a=hc(o);r.event={x:a.left,y:a.top,time:Date.now(),mouse:l===!0,dir:!1}},move(o){if(r.event===void 0)return;if(r.event.dir!==!1){Ht(o);return}const l=Date.now()-r.event.time;if(l===0)return;const a=hc(o),c=a.left-r.event.x,u=Math.abs(c),f=a.top-r.event.y,p=Math.abs(f);if(r.event.mouse!==!0){if(u<r.sensitivity[1]&&p<r.sensitivity[1]){r.end(o);return}}else if(window.getSelection().toString()!==""){r.end(o);return}else if(u<r.sensitivity[2]&&p<r.sensitivity[2])return;const d=u/l,m=p/l;r.direction.vertical===!0&&u<p&&u<100&&m>r.sensitivity[0]&&(r.event.dir=f<0?"up":"down"),r.direction.horizontal===!0&&u>p&&p<100&&d>r.sensitivity[0]&&(r.event.dir=c<0?"left":"right"),r.direction.up===!0&&u<p&&f<0&&u<100&&m>r.sensitivity[0]&&(r.event.dir="up"),r.direction.down===!0&&u<p&&f>0&&u<100&&m>r.sensitivity[0]&&(r.event.dir="down"),r.direction.left===!0&&u>p&&c<0&&p<100&&d>r.sensitivity[0]&&(r.event.dir="left"),r.direction.right===!0&&u>p&&c>0&&p<100&&d>r.sensitivity[0]&&(r.event.dir="right"),r.event.dir!==!1?(Ht(o),r.event.mouse===!0&&(document.body.classList.add("no-pointer-events--children"),document.body.classList.add("non-selectable"),MN(),r.styleCleanup=b=>{r.styleCleanup=void 0,document.body.classList.remove("non-selectable");const S=()=>{document.body.classList.remove("no-pointer-events--children")};b===!0?setTimeout(S,50):S()}),r.handler({evt:o,touch:r.event.mouse!==!0,mouse:r.event.mouse,direction:r.event.dir,duration:l,distance:{x:u,y:p}})):r.end(o)},end(o){var l;r.event!==void 0&&(No(r,"temp"),et.is.firefox===!0&&gl(e,!1),(l=r.styleCleanup)==null||l.call(r,!0),o!==void 0&&r.event.dir!==!1&&Ht(o),r.event=void 0)}};if(e.__qtouchswipe=r,i.mouse===!0){const o=i.mouseCapture===!0||i.mousecapture===!0?"Capture":"";Zs(r,"main",[[e,"mousedown","mouseStart",`passive${o}`]])}et.has.touch===!0&&Zs(r,"main",[[e,"touchstart","touchStart",`passive${i.capture===!0?"Capture":""}`],[e,"touchmove","noop","notPassiveCapture"]])},updated(e,t){const n=e.__qtouchswipe;n!==void 0&&(t.oldValue!==t.value&&(typeof t.value!="function"&&n.end(),n.handler=t.value),n.direction=Nm(t.modifiers))},beforeUnmount(e){var n;const t=e.__qtouchswipe;t!==void 0&&(No(t,"main"),No(t,"temp"),et.is.firefox===!0&&gl(e,!1),(n=t.styleCleanup)==null||n.call(t),delete e.__qtouchswipe)}});function $N(){let e=Object.create(null);return{getCache:(t,n)=>e[t]===void 0?e[t]=typeof n=="function"?n():n:e[t],setCache(t,n){e[t]=n},hasCache(t){return Object.hasOwnProperty.call(e,t)},clearCache(t){t!==void 0?delete e[t]:e=Object.create(null)}}}const DN={name:{required:!0},disable:Boolean},$m={setup(e,{slots:t}){return()=>K("div",{class:"q-panel scroll",role:"tabpanel"},rn(t.default))}},FN={modelValue:{required:!0},animated:Boolean,infinite:Boolean,swipeable:Boolean,vertical:Boolean,transitionPrev:String,transitionNext:String,transitionDuration:{type:[String,Number],default:300},keepAlive:Boolean,keepAliveInclude:[String,Array,RegExp],keepAliveExclude:[String,Array,RegExp],keepAliveMax:Number},qN=["update:modelValue","beforeTransition","transition"];function BN(){const{props:e,emit:t,proxy:n}=Le(),{getCache:i}=$N(),{registerTimeout:s}=ua();let r,o;const l=se(null),a={value:null};function c(I){const z=e.vertical===!0?"up":"left";T((n.$q.lang.rtl===!0?-1:1)*(I.direction===z?1:-1))}const u=q(()=>[[RN,c,void 0,{horizontal:e.vertical!==!0,vertical:e.vertical,mouse:!0}]]),f=q(()=>e.transitionPrev||`slide-${e.vertical===!0?"down":"right"}`),p=q(()=>e.transitionNext||`slide-${e.vertical===!0?"up":"left"}`),d=q(()=>`--q-transition-duration: ${e.transitionDuration}ms`),m=q(()=>typeof e.modelValue=="string"||typeof e.modelValue=="number"?e.modelValue:String(e.modelValue)),b=q(()=>({include:e.keepAliveInclude,exclude:e.keepAliveExclude,max:e.keepAliveMax})),S=q(()=>e.keepAliveInclude!==void 0||e.keepAliveExclude!==void 0);ve(()=>e.modelValue,(I,z)=>{const j=y(I)===!0?_(I):-1;o!==!0&&E(j===-1?0:j<_(z)?-1:1),a.value!==j&&(a.value=j,t("beforeTransition",I,z),s(()=>{t("transition",I,z)},e.transitionDuration))});function v(){T(1)}function h(){T(-1)}function g(I){t("update:modelValue",I)}function y(I){return I!=null&&I!==""}function _(I){return r.findIndex(z=>z.props.name===I&&z.props.disable!==""&&z.props.disable!==!0)}function w(){return r.filter(I=>I.props.disable!==""&&I.props.disable!==!0)}function E(I){const z=I!==0&&e.animated===!0&&a.value!==-1?"q-transition--"+(I===-1?f.value:p.value):null;l.value!==z&&(l.value=z)}function T(I,z=a.value){let j=z+I;for(;j!==-1&&j<r.length;){const U=r[j];if(U!==void 0&&U.props.disable!==""&&U.props.disable!==!0){E(I),o=!0,t("update:modelValue",U.props.name),setTimeout(()=>{o=!1});return}j+=I}e.infinite===!0&&r.length!==0&&z!==-1&&z!==r.length&&T(I,I===-1?r.length:-1)}function k(){const I=_(e.modelValue);return a.value!==I&&(a.value=I),!0}function x(){const I=y(e.modelValue)===!0&&k()&&r[a.value];return e.keepAlive===!0?[K(kp,b.value,[K(S.value===!0?i(m.value,()=>({...$m,name:m.value})):$m,{key:m.value,style:d.value},()=>I)])]:[K("div",{class:"q-panel scroll",style:d.value,key:m.value,role:"tabpanel"},[I])]}function L(){if(r.length!==0)return e.animated===!0?[K(Ln,{name:l.value},x)]:x()}function C(I){return r=ZS(rn(I.default,[])).filter(z=>z.props!==null&&z.props.slot===void 0&&y(z.props.name)===!0),r.length}function R(){return r}return Object.assign(n,{next:v,previous:h,goTo:g}),{panelIndex:a,panelDirectives:u,updatePanelsList:C,updatePanelIndex:k,getPanelContent:L,getEnabledPanels:w,getPanels:R,isValidPanelName:y,keepAliveProps:b,needsUniqueKeepAliveWrapper:S,goToPanelByOffset:T,goToPanel:g,nextPanel:v,previousPanel:h}}const VN=qt({name:"QCarouselSlide",props:{...DN,imgSrc:String},setup(e,{slots:t}){const n=q(()=>e.imgSrc?{backgroundImage:`url("${e.imgSrc}")`}:{});return()=>K("div",{class:"q-carousel__slide",style:n.value},rn(t.default))}});let Ks=0;const jN={fullscreen:Boolean,noRouteFullscreenExit:Boolean},HN=["update:fullscreen","fullscreen"];function UN(){const e=Le(),{props:t,emit:n,proxy:i}=e;let s,r,o;const l=se(!1);yu(e)===!0&&ve(()=>i.$route.fullPath,()=>{t.noRouteFullscreenExit!==!0&&u()}),ve(()=>t.fullscreen,f=>{l.value!==f&&a()}),ve(l,f=>{n("update:fullscreen",f),n("fullscreen",f)});function a(){l.value===!0?u():c()}function c(){l.value!==!0&&(l.value=!0,o=i.$el.parentNode,o.replaceChild(r,i.$el),document.body.appendChild(i.$el),Ks++,Ks===1&&document.body.classList.add("q-body--fullscreen-mixin"),s={handler:u},Pr.add(s))}function u(){l.value===!0&&(s!==void 0&&(Pr.remove(s),s=void 0),o.replaceChild(i.$el,r),l.value=!1,Ks=Math.max(0,Ks-1),Ks===0&&(document.body.classList.remove("q-body--fullscreen-mixin"),i.$el.scrollIntoView!==void 0&&setTimeout(()=>{i.$el.scrollIntoView()})))}return ou(()=>{r=document.createElement("span")}),Qe(()=>{t.fullscreen===!0&&c()}),ut(u),Object.assign(i,{toggleFullscreen:a,setFullscreen:c,exitFullscreen:u}),{inFullscreen:l,toggleFullscreen:a}}const zN=["top","right","bottom","left"],WN=["regular","flat","outline","push","unelevated"],GN=qt({name:"QCarousel",props:{...to,...FN,...jN,transitionPrev:{type:String,default:"fade"},transitionNext:{type:String,default:"fade"},height:String,padding:Boolean,controlColor:String,controlTextColor:String,controlType:{type:String,validator:e=>WN.includes(e),default:"flat"},autoplay:[Number,Boolean],arrows:Boolean,prevIcon:String,nextIcon:String,navigation:Boolean,navigationPosition:{type:String,validator:e=>zN.includes(e)},navigationIcon:String,navigationActiveIcon:String,thumbnails:Boolean},emits:[...HN,...qN],setup(e,{slots:t}){const{proxy:{$q:n}}=Le(),i=no(e,n);let s=null,r;const{updatePanelsList:o,getPanelContent:l,panelDirectives:a,goToPanel:c,previousPanel:u,nextPanel:f,getEnabledPanels:p,panelIndex:d}=BN(),{inFullscreen:m}=UN(),b=q(()=>m.value!==!0&&e.height!==void 0?{height:e.height}:{}),S=q(()=>e.vertical===!0?"vertical":"horizontal"),v=q(()=>e.navigationPosition||(e.vertical===!0?"right":"bottom")),h=q(()=>`q-carousel q-panel-parent q-carousel--with${e.padding===!0?"":"out"}-padding`+(m.value===!0?" fullscreen":"")+(i.value===!0?" q-carousel--dark q-dark":"")+(e.arrows===!0?` q-carousel--arrows-${S.value}`:"")+(e.navigation===!0?` q-carousel--navigation-${v.value}`:"")),g=q(()=>{const x=[e.prevIcon||n.iconSet.carousel[e.vertical===!0?"up":"left"],e.nextIcon||n.iconSet.carousel[e.vertical===!0?"down":"right"]];return e.vertical===!1&&n.lang.rtl===!0?x.reverse():x}),y=q(()=>e.navigationIcon||n.iconSet.carousel.navigationIcon),_=q(()=>e.navigationActiveIcon||y.value),w=q(()=>({color:e.controlColor,textColor:e.controlTextColor,round:!0,[e.controlType]:!0,dense:!0}));ve(()=>e.modelValue,()=>{e.autoplay&&E()}),ve(()=>e.autoplay,x=>{x?E():s!==null&&(clearTimeout(s),s=null)});function E(){const x=LS(e.autoplay)===!0?Math.abs(e.autoplay):5e3;s!==null&&clearTimeout(s),s=setTimeout(()=>{s=null,x>=0?f():u()},x)}Qe(()=>{e.autoplay&&E()}),ut(()=>{s!==null&&clearTimeout(s)});function T(x,L){return K("div",{class:`q-carousel__control q-carousel__navigation no-wrap absolute flex q-carousel__navigation--${x} q-carousel__navigation--${v.value}`+(e.controlColor!==void 0?` text-${e.controlColor}`:"")},[K("div",{class:"q-carousel__navigation-inner flex flex-center no-wrap"},p().map(L))])}function k(){const x=[];if(e.navigation===!0){const L=t["navigation-icon"]!==void 0?t["navigation-icon"]:R=>K(ct,{key:"nav"+R.name,class:`q-carousel__navigation-icon q-carousel__navigation-icon--${R.active===!0?"":"in"}active`,...R.btnProps,onClick:R.onClick}),C=r-1;x.push(T("buttons",(R,I)=>{const z=R.props.name,j=d.value===I;return L({index:I,maxIndex:C,name:z,active:j,btnProps:{icon:j===!0?_.value:y.value,size:"sm",...w.value},onClick:()=>{c(z)}})}))}else if(e.thumbnails===!0){const L=e.controlColor!==void 0?` text-${e.controlColor}`:"";x.push(T("thumbnails",C=>{const R=C.props;return K("img",{key:"tmb#"+R.name,class:`q-carousel__thumbnail q-carousel__thumbnail--${R.name===e.modelValue?"":"in"}active`+L,src:R.imgSrc||R["img-src"],onClick:()=>{c(R.name)}})}))}return e.arrows===!0&&d.value>=0&&((e.infinite===!0||d.value>0)&&x.push(K("div",{key:"prev",class:`q-carousel__control q-carousel__arrow q-carousel__prev-arrow q-carousel__prev-arrow--${S.value} absolute flex flex-center`},[K(ct,{icon:g.value[0],...w.value,onClick:u})])),(e.infinite===!0||d.value<r-1)&&x.push(K("div",{key:"next",class:`q-carousel__control q-carousel__arrow q-carousel__next-arrow q-carousel__next-arrow--${S.value} absolute flex flex-center`},[K(ct,{icon:g.value[1],...w.value,onClick:f})]))),us(t.control,x)}return()=>(r=o(t),K("div",{class:h.value,style:b.value},[ag("div",{class:"q-carousel__slides-container"},l(),"sl-cont",e.swipeable,()=>a.value)].concat(k())))}}),YN=["onClick"],KN={class:"row items-center justify-between q-px-md q-py-sm"},XN={class:"text-white q-ml-sm"},QN={__name:"GallerySlider",props:{images:{type:Array,default:()=>[{backgroundImg:pe},{backgroundImg:pe},{backgroundImg:pe},{backgroundImg:pe}]},gap:{type:[Number,String],default:8},baseRow:{type:[Number,String],default:10},landscapeThreshold:{type:Number,default:1.15},colsLg:{type:Number,default:8},colsMd:{type:Number,default:6},colsSm:{type:Number,default:2}},setup(e){const t=$u(),n=e,i=se(null),s=se(!1),r=se(0),o=()=>{i.value&&i.value.next()},l=()=>{i.value&&i.value.previous()},a=E=>{r.value=E,s.value=!0},c=q(()=>t.screen.lt.sm?n.colsSm:t.screen.lt.md?n.colsMd:n.colsLg),u=q(()=>Number(n.gap)||0),f=q(()=>Number(n.baseRow)||10),p=se(null),d=se(0);let m=null;const b=q(()=>({gridTemplateColumns:`repeat(${c.value}, minmax(0, 1fr))`,gridAutoRows:`${f.value}px`,gap:`${u.value}px`})),S=se({});function v(E,T){if(!E)return;const k=new Image;k.onload=()=>{const x=k.naturalWidth||k.width,L=k.naturalHeight||k.height;S.value={...S.value,[T]:x>0&&L>0?x/L:1}},k.onerror=()=>{S.value={...S.value,[T]:1}},k.src=E}function h(){p.value&&(d.value=p.value.clientWidth||0)}function g(){const E=c.value,T=u.value*(E-1),k=(d.value-T)/E;return k>0?k:0}function y(E){return c.value<=2?1:E>=n.landscapeThreshold?2:1}function _(E,T){const k=E/T,x=f.value+u.value,L=Math.ceil((k+u.value)/(x||1));return Math.max(L,1)}const w=E=>{const T=S.value[E]||1,k=Math.min(y(T),c.value),L=g()*k+u.value*(k-1),C=_(L,T);return{gridColumnEnd:`span ${k}`,gridRowEnd:`span ${C}`}};return Qe(()=>{h(),m=new ResizeObserver(()=>{h()}),p.value&&m.observe(p.value),n.images.forEach((E,T)=>v(E==null?void 0:E.backgroundImg,T))}),ut(()=>{m&&p.value&&m.unobserve(p.value),m=null}),ve(()=>n.images,E=>{S.value={},(E||[]).forEach((T,k)=>v(T==null?void 0:T.backgroundImg,k))},{deep:!0}),ve(c,async()=>{await He(),h()},{immediate:!1}),(E,T)=>{const k=Ye("intersect-animate");return Se((B(),G("section",{class:be(["q-py-lg",ge(t).screen.lt.md?"q-px-md":"q-px-xl"])},[N("div",{ref_key:"gridRef",ref:p,class:"mosaic-grid",style:nt(b.value)},[(B(!0),G(Ce,null,Xe(e.images,(x,L)=>(B(),G("div",{key:L,class:"mosaic-item cursor-pointer",style:nt(w(L)),onClick:C=>a(L)},[re(wt,{src:x.backgroundImg,alt:x.alt||`Ảnh ${L}`,class:"mosaic-img",fit:"cover",loading:"lazy"},null,8,["src","alt"])],12,YN))),128))],4),re(iy,{modelValue:s.value,"onUpdate:modelValue":T[2]||(T[2]=x=>s.value=x),maximized:""},{default:Te(()=>[re(ey,{class:"bg-dark",autofocus:"",tabindex:"0",style:{outline:"none"},onKeydown:[Js(o,["right"]),Js(l,["left"]),Js(o,["up"]),Js(l,["down"])]},{default:Te(()=>[N("div",KN,[N("div",XN,Ee(r.value+1)+" / "+Ee(e.images.length),1),re(ct,{flat:"",round:"",icon:"close",color:"white",onClick:T[0]||(T[0]=x=>s.value=!1)})]),re(GN,{ref_key:"carouselRef",ref:i,modelValue:r.value,"onUpdate:modelValue":T[1]||(T[1]=x=>r.value=x),animated:"",swipeable:"",infinite:"",arrows:"","control-color":"black",height:"calc(100vh - 61px)"},{default:Te(()=>[(B(!0),G(Ce,null,Xe(e.images,(x,L)=>(B(),Ze(VN,{key:L,name:L,class:"flex flex-center"},{default:Te(()=>[re(wt,{src:x.backgroundImg,fit:"contain",class:"full-height full-width"},null,8,["src"])]),_:2},1032,["name"]))),128))]),_:1},8,["modelValue"])]),_:1})]),_:1},8,["modelValue"])],2)),[[k,{animation:"fadeInUp"}]])}}},JN=De(QN,[["__scopeId","data-v-325ff704"]])
```

## Original scoped CSS (đã có sẵn trong src/styles/site.css — KHÔNG thêm lại)

```css
.mosaic-grid[data-v-325ff704]{display:grid;grid-auto-flow:dense}
.mosaic-item[data-v-325ff704]{overflow:hidden;background:#eee}
.mosaic-img[data-v-325ff704]{width:100%;height:100%;transition:transform .35s ease}
.mosaic-item:hover .mosaic-img[data-v-325ff704]{transform:scale(1.1)}
```

## Props trong dữ liệu CMS thật

| Prop | Số trang có | Kiểu |
|---|---|---|
| `images` | 77 / 77 | array |
| `gap` | 77 / 77 | number |
| `rowHeight` | 33 / 77 | number |

## Điểm phải giữ đúng

- **Số cột theo breakpoint Quasar:** `ltSm` → `colsSm` (2), `ltMd` → `colsMd` (6), còn lại `colsLg` (8).
- **Tỉ lệ ảnh phải đo thật:** mỗi ảnh được nạp bằng `new Image()`, lấy `naturalWidth/naturalHeight`;
  lỗi tải thì tỉ lệ mặc định là 1. Span chỉ tính đúng sau khi ảnh đã tải xong, nên lưới **tự sắp lại**
  khi ảnh về — đó là hành vi của bản gốc, không phải lỗi.
- **Công thức span** (giữ nguyên từng phép tính):
  - `colSpan = min(cols <= 2 ? 1 : (ratio >= landscapeThreshold ? 2 : 1), cols)`
  - `colWidth = (containerWidth - gap * (cols - 1)) / cols`, âm thì kẹp về 0
  - `itemWidth = colWidth * colSpan + gap * (colSpan - 1)`
  - `rowSpan = max(ceil((itemWidth / ratio + gap) / (baseRow + gap)), 1)`
- `containerWidth` lấy từ `clientWidth` của chính lưới, theo dõi bằng `ResizeObserver`.
- `.mosaic-grid` có `grid-auto-flow: dense` — thứ tự ô có thể khác thứ tự mảng, đúng bản gốc.
- **`rowHeight` trong dữ liệu CMS không phải `baseRow`.** Component khai báo `baseRow` và không hề
  đọc `rowHeight`, nên 33 trang gửi `rowHeight: 100` mà bản gốc vẫn dùng `baseRow = 10`. Đây là khoá
  passthrough giống `fontSizeTitle`, không phải một field để sửa.
- **Lightbox:** QDialog `maximized`; QCard `bg-dark` `autofocus` `tabindex="0"`; phím phải/lên → ảnh sau,
  trái/xuống → ảnh trước; thanh trên hiện `"<i+1> / <tổng>"` và nút đóng; QCarousel `animated swipeable
  infinite arrows` `control-color="black"` `height="calc(100vh - 61px)"`, mỗi slide là QImg `fit="contain"`.

## Payload thật (nguyên văn từ API)

```json
[
 {
  "page": "/du-an/vinhomes-dcapitale",
  "index": 2,
  "props": {
   "images": [
    {
     "backgroundImg": "/files/d0c15624-29f1-4d6b-8f86-effa7bacc4e5.png",
     "childName": {
      "__key": "175401418000014.png3008664"
     }
    },
    {
     "backgroundImg": "/files/679724e3-0eca-4648-ba7e-297ecbf9cecc.png",
     "childName": {
      "__key": "175401418000015.png2886906"
     }
    },
    {
     "backgroundImg": "/files/ce383e64-440d-469f-9ebc-c0d2b2373afa.png",
     "childName": {
      "__key": "175401418000016.png2928256"
     }
    },
    {
     "backgroundImg": "/files/e5501057-a862-4cff-ab2d-a05a314b9be1.png",
     "childName": {
      "__key": "175401418000017.png2826196"
     }
    },
    {
     "backgroundImg": "/files/85ba081e-8139-444e-bf32-be875b199653.png",
     "childName": {
      "__key": "175401418000018.png2789557"
     }
    },
    {
     "backgroundImg": "/files/9e415dc5-a055-4572-ba61-1a90d4f0b93b.png",
     "childName": {
      "__key": "175401418000019.png2887348"
     }
    },
    {
     "backgroundImg": "/files/5b5cb3db-1140-46c3-9e79-505d24eaa7dd.png",
     "childName": {
      "__key": "1754014180000Untitled17.png3082740"
     }
    },
    {
     "backgroundImg": "/files/09859072-9c4b-4a9e-9a14-10d677fcc7c5.png",
     "childName": {
      "__key": "1754014180000Untitled13.png510268"
     }
    },
    {
     "backgroundImg": "/files/768beb28-6c9b-4a32-95d4-2add8daa0759.png",
     "childName": {
      "__key": "1754014180000Untitled14.png2161165"
     }
    },
    {
     "backgroundImg": "/files/87749a97-c0a2-4112-bb89-476e8f1c1af3.png",
     "childName": {
      "__key": "1754014180000Untitled15.png2376250"
     }
    },
    {
     "backgroundImg": "/files/49ae0e3c-819e-4d20-97eb-d473f8f67481.png",
     "childName": {
      "__key": "1754014180000Untitled16.png2444063"
     }
    },
    {
     "backgroundImg": "/files/bce0d5a5-2015-4861-9309-6d8a796b1ad4.png",
     "childName": {
      "__key": "1754014180000Untitled11.png2529379"
     }
    },
    {
     "backgroundImg": "/files/bb39db44-4e6f-4a9e-83e4-0e68ef77d06f.png",
     "childName": {
      "__key": "1754014180000Untitled12.png2552936"
     }
    },
    {
     "backgroundImg": "/files/b97de250-4bce-43a0-a82e-76b6e8ddaec3.png",
     "childName": {
      "__key": "175401418000020.png2818044"
     }
    },
    {
     "backgroundImg": "/files/117be088-7242-4d6c-99e9-8420960bf7c2.png",
     "childName": {
      "__key": "175401418000012.png2774081"
     }
    },
    {
     "backgroundImg": "/files/253be0e7-01bf-443f-bda9-9c587d2619d8.png",
     "childName": {
      "__key": "175401418000013.png3094774"
     }
    },
    {
     "backgroundImg": "/files/3019a6d1-a5bd-4ccc-bc2c-fa06c35bca6c.png",
     "childName": {
      "__key": "1754014180000Untitled4.png2854467"
     }
    },
    {
     "backgroundImg": "/files/50fe162d-2bba-4759-94be-2c1e818775cc.png",
     "childName": {
      "__key": "1754014180000Untitled3.png2512596"
     }
    },
    {
     "backgroundImg": "/files/b1578bd2-cd60-4290-8d3e-725dca987dcf.png",
     "childName": {
      "__key": "1754014180000Untitled8.png685727"
     }
    },
    {
     "backgroundImg": "/files/007219cd-ddae-4b78-9b10-cdf6a920795e.png",
     "childName": {
      "__key": "1754014180000Untitled6.png2765585"
     }
    },
    {
     "backgroundImg": "/files/67548c81-e5ba-4a0a-8225-e5df300da9bb.png",
     "childName": {
      "__key": "1754014180000Untitled7.png2880560"
     }
    },
    {
     "backgroundImg": "/files/2951236b-927c-4094-810b-14ca2b299ee4.png",
     "childName": {
      "__key": "175401418000011.png2936687"
     }
    },
    {
     "backgroundImg": "/files/c453c2a9-7b1c-4943-ad93-b94097ddd4fb.png",
     "childName": {
      "__key": "175401418000010.png2896295"
     }
    },
    {
     "backgroundImg": "/files/03f1c6f1-9c95-43d9-967e-55537b4a2b4b.png",
     "childName": {
      "__key": "17540141800009.png2617408"
     }
    },
    {
     "backgroundImg": "/files/3d5e29a7-725e-4316-b6e6-aea73c2b3ad4.png",
     "childName": {
      "__key": "1754014180000Untitled5.png2796477"
     }
    },
    {
     "backgroundImg": "/files/f3c917f8-93b6-4f4e-b76a-e525cb0a5a00.png",
     "childName": {
      "__key": "17540141800008.png2900985"
     }
    },
    {
     "backgroundImg": "/files/e5b6d661-f06a-4853-bbc2-4ae9bdd6e76d.png",
     "childName": {
      "__key": "17540141800007.png3028928"
     }
    },
    {
     "backgroundImg": "/files/b467bb9c-566c-4244-8606-f94994292f65.png",
     "childName": {
      "__key": "1754014180000Untitled.png2840155"
     }
    },
    {
     "backgroundImg": "/files/6fcd2e1d-77d6-4a6e-b7bb-516d81c00441.png",
     "childName": {
      "__key": "1754014180000Untitled1.png2768282"
     }
    },
    {
     "backgroundImg": "/files/3f3d2957-5cf8-43ce-bc6e-a8675cac3b2d.png",
     "childName": {
      "__key": "1754014180000Untitled2.png2753102"
     }
    },
    {
     "backgroundImg": "/files/77cc7ff1-8bdf-4baa-97b5-bbd0c895039b.png",
     "childName": {
      "__key": "1754014180000Untitled10.png658577"
     }
    },
    {
     "backgroundImg": "/files/4b2c7e39-f80a-46ab-bacd-a23eab9536df.png",
     "childName": {
      "__key": "1754014180000Untitled9.png612767"
     }
    }
   ],
   "gap": 10,
   "rowHeight": 100
  }
 },
 {
  "page": "/du-an/han-jardin",
  "index": 2,
  "props": {
   "images": [
    {
     "backgroundImg": "/files/930e4af6-3a09-4a1a-8e06-28bc65ed6265.jpg",
     "childName": {
      "__key": "1750836600000LFStudioVN.com__08688--_Resize.jpg1409756"
     }
    },
    {
     "backgroundImg": "/files/511e2315-7ab3-42f7-b5a0-c5f1b50b4a69.jpg",
     "childName": {
      "__key": "1750836586000LFStudioVN.com__08693--_Resize.jpg1526075"
     }
    },
    {
     "backgroundImg": "/files/5a74ac73-4ad4-4d83-af2a-4238c6a76b48.jpg",
     "childName": {
      "__key": "1750836622000LFStudioVN.com__08710--_Resize.jpg1701947"
     }
    },
    {
     "backgroundImg": "/files/f6558391-675a-411c-95f8-c3f23e5e87cb.jpg",
     "childName": {
      "__key": "1750836632000LFStudioVN.com__08716--_Resize.jpg1793298"
     }
    },
    {
     "backgroundImg": "/files/2d63e64f-e5be-4805-8a6c-1ef16e1abfc2.jpg",
     "childName": {
      "__key": "1750836644000LFStudioVN.com__08743--_Resize.jpg1570289"
     }
    },
    {
     "backgroundImg": "/files/ec974399-36bd-4196-a138-9a5a66386ba9.jpg",
     "childName": {
      "__key": "1750836708000LFStudioVN.com__08769--_Resize.jpg1524618"
     }
    },
    {
     "backgroundImg": "/files/d79f7f63-7461-4dec-86f5-230e0da5b0a0.jpg",
     "childName": {
      "__key": "1750836722000LFStudioVN.com__08772--_Resize.jpg1784892"
     }
    },
    {
     "backgroundImg": "/files/759b98c6-d628-44ef-a60f-9a376cb3dc90.jpg",
     "childName": {
      "__key": "1750836740000LFStudioVN.com__08776--_Resize.jpg1798316"
     }
    },
    {
     "backgroundImg": "/files/42902464-f979-4598-b60e-3c1d6e852943.jpg",
     "childName": {
      "__key": "1750836756000LFStudioVN.com__08779--_Resize.jpg1614798"
     }
    },
    {
     "backgroundImg": "/files/135e0398-a408-49f5-abc3-49a02df13aee.jpg",
     "childName": {
      "__key": "1750836834000LFStudioVN.com__08782--_Resize.jpg1694949"
     }
    },
    {
     "backgroundImg": "/files/38e9e3e8-3af5-43e5-95e1-c28c7d87ecc6.jpg",
     "childName": {
      "__key": "1750836860000LFStudioVN.com__08791--_Resize.jpg1614156"
     }
    },
    {
     "backgroundImg": "/files/2ca5ddfa-61ee-4340-b9a0-cff3e1913fb4.jpg",
     "childName": {
      "__key": "1750836874000LFStudioVN.com__08806--_Resize.jpg1633655"
     }
    },
    {
     "backgroundImg": "/files/d0ec7125-94cb-4ed8-9a6b-3d1055a39b54.jpg",
     "childName": {
      "__key": "1750836890000LFStudioVN.com__08822--_Resize.jpg1725360"
     }
    },
    {
     "backgroundImg": "/files/ca71ba42-334a-412e-96e6-8c16b08c6e98.jpg",
     "childName": {
      "__key": "1750836902000LFStudioVN.com__08822---2_Resize.jpg1771937"
     }
    },
    {
     "backgroundImg": "/files/c54cea5a-f8d9-4579-ba69-b00b7de34f6b.jpg",
     "childName": {
      "__key": "1750836918000LFStudioVN.com__08827--_Resize.jpg1636060"
     }
    },
    {
     "backgroundImg": "/files/44a8b52e-e81b-4821-9765-d0adf62bd260.jpg",
     "childName": {
      "__key": "1750836930000LFStudioVN.com__08836--_Resize.jpg1610866"
     }
    },
    {
     "backgroundImg": "/files/252250be-f8e9-4616-8703-79d2347a459a.jpg",
     "childName": {
      "__key": "1750836942000LFStudioVN.com__08841--_Resize.jpg1542404"
     }
    },
    {
     "backgroundImg": "/files/304f8877-6885-4af0-9415-b9c295905e71.jpg",
     "childName": {
      "__key": "1750836954000LFStudioVN.com__08846--_Resize.jpg1659741"
     }
    },
    {
     "backgroundImg": "/files/6b9582e9-fb64-48a0-acd3-95f7b251c77e.jpg",
     "childName": {
      "__key": "1750836968000LFStudioVN.com__08848_Resize.jpg2447321"
     }
    },
    {
     "backgroundImg": "/files/85ec4731-197c-4738-a92b-8a9c1ca7ef79.jpg",
     "childName": {
      "__key": "1750836980000LFStudioVN.com__08859--_Resize.jpg1864119"
     }
    },
    {
     "backgroundImg": "/files/32c6aadf-db59-405e-ac9d-1bf3274cf0a8.jpg",
     "childName": {
      "__key": "1750836994000LFStudioVN.com__08877--_Resize.jpg1633424"
     }
    },
    {
     "backgroundImg": "/files/200e9932-6084-40e6-ac58-6d4424dccf54.jpg",
     "childName": {
      "__key": "1750837006000LFStudioVN.com__08892--_Resize.jpg1764951"
     }
    },
    {
     "backgroundImg": "/files/568b6caf-a439-4107-88f5-ea0a8d426108.jpg",
     "childName": {
      "__key": "1750837020000LFStudioVN.com__08906--_Resize.jpg1509731"
     }
    },
    {
     "backgroundImg": "/files/bb65e7df-3329-41ca-8914-0d649532e3f1.jpg",
     "childName": {
      "__key": "1750837038000LFStudioVN.com__08912--_Resize.jpg1778081"
     }
    },
    {
     "backgroundImg": "/files/e115914d-dc61-4fa4-a506-2a2e4ae9dc1d.jpg",
     "childName": {
      "__key": "1750837052000LFStudioVN.com__08916-_Resize.jpg1345000"
     }
    },
    {
     "backgroundImg": "/files/00cc4375-8dbc-4e58-83ef-5582f1f92722.jpg",
     "childName": {
      "__key": "1750837072000LFStudioVN.com__08919--_Resize.jpg1670822"
     }
    },
    {
     "backgroundImg": "/files/8ea76386-5168-4c92-93a8-ebf05dc6a3ea.jpg",
     "childName": {
      "__key": "1750837086000LFStudioVN.com__08922-_Resize.jpg1571247"
     }
    },
    {
     "backgroundImg": "/files/97988a82-5d19-4bf9-b53c-e8ebce28a6f5.jpg",
     "childName": {
      "__key": "1750837098000LFStudioVN.com__08924-_Resize.jpg1562815"
     }
    },
    {
     "backgroundImg": "/files/d9bc36fa-0897-4db1-941c-329941573739.jpg",
     "childName": {
      "__key": "1750837110000LFStudioVN.com__08925_Resize.jpg1880312"
     }
    },
    {
     "backgroundImg": "/files/fd0bab10-c147-459b-95f2-2028cbfb9799.jpg",
     "childName": {
      "__key": "1750837122000LFStudioVN.com__08931_Resize.jpg1486381"
     }
    },
    {
     "backgroundImg": "/files/550c61f9-09ce-4eb8-a202-ba739ca99dfc.jpg",
     "childName": {
      "__key": "1750837132000LFStudioVN.com__08935--_Resize.jpg1815639"
     }
    },
    {
     "backgroundImg": "/files/d57c2a78-b783-499e-8ef1-45c2c9e78b27.jpg",
     "childName": {
      "__key": "1750837148000LFStudioVN.com__08947--_Resize.jpg1843340"
     }
    },
    {
     "backgroundImg": "/files/d53ed294-6eaa-4389-a11e-ae30206e3897.jpg",
     "childName": {
      "__key": "1750837166000LFStudioVN.com__08952--_Resize.jpg1377784"
     }
    },
    {
     "backgroundImg": "/files/b79757f1-0bdc-4b8c-8205-8bc6b54e3c3f.jpg",
     "childName": {
      "__key": "1750837180000LFStudioVN.com__08953_Resize.jpg1655873"
     }
    },
    {
     "backgroundImg": "/files/9ff4a23f-a897-4d55-b332-b140ce64f84a.jpg",
     "childName": {
      "__key": "1750837192000LFStudioVN.com__08956-_Resize.jpg1767759"
     }
    },
    {
     "backgroundImg": "/files/bd4e1dba-8e04-4a9f-994f-08211eb8709e.jpg",
     "childName": {
      "__key": "1750837204000LFStudioVN.com__08962--_Resize.jpg1636457"
     }
    },
    {
     "backgroundImg": "/files/5fed46f8-44cc-4b82-9747-6bfd5eeea603.jpg",
     "childName": {
      "__key": "1750837216000LFStudioVN.com__08968--_Resize.jpg1822808"
     }
    },
    {
     "backgroundImg": "/files/35d949a2-4cf7-43d8-a42c-beea8ba25c92.jpg",
     "childName": {
      "__key": "1750837226000LFStudioVN.com__08971--_Resize.jpg1815448"
     }
    },
    {
     "backgroundImg": "/files/2e4c4443-2543-4f3b-a881-6b4203a7355c.jpg",
     "childName": {
      "__key": "1750837238000LFStudioVN.com__08977--_Resize.jpg1647770"
     }
    },
    {
     "backgroundImg": "/files/57ca342e-1b6c-4e84-b892-2fd819e3cd87.jpg",
     "childName": {
      "__key": "1750837250000LFStudioVN.com__08980--_Resize.jpg1920281"
     }
    },
    {
     "backgroundImg": "/files/f4667377-8602-448a-9d37-76089a5de10e.jpg",
     "childName": {
      "__key": "1750837260000LFStudioVN.com__08982--_Resize.jpg1495114"
     }
    },
    {
     "backgroundImg": "/files/4a861312-2694-4832-aabf-5c3ed6323f11.jpg",
     "childName": {
      "__key": "1750837272000LFStudioVN.com__08986--_Resize.jpg1505864"
     }
    },
    {
     "backgroundImg": "/files/72874c9f-761c-4a88-9aa8-57a4b1a5f8cb.jpg",
     "childName": {
      "__key": "1750837286000LFStudioVN.com__08992-_Resize.jpg1608463"
     }
    },
    {
     "backgroundImg": "/files/06d06048-6e52-4dca-b1b6-867e5dc67b72.jpg",
     "childName": {
      "__key": "1750837298000LFStudioVN.com__08998--_Resize.jpg1387322"
     }
    },
    {
     "backgroundImg": "/files/1e0c84a7-d3b5-4835-993d-14576bbd36d1.jpg",
     "childName": {
      "__key": "1750837308000LFStudioVN.com__09001--_Resize.jpg1324314"
     }
    },
    {
     "backgroundImg": "/files/8081af8d-ec30-4593-8eb4-2db299388d9b.jpg",
     "childName": {
      "__key": "1750837324000LFStudioVN.com__09010-_Resize.jpg1590430"
     }
    },
    {
     "backgroundImg": "/files/b1699941-64b3-4857-8ba9-d96d841609d3.jpg",
     "childName": {
      "__key": "1750837338000LFStudioVN.com__09013-_Resize.jpg1619541"
     }
    },
    {
     "backgroundImg": "/files/5c2e5855-d21c-4240-b779-5f7863d403ae.jpg",
     "childName": {
      "__key": "1750837352000LFStudioVN.com__09023-_Resize.jpg1502320"
     }
    },
    {
     "backgroundImg": "/files/b7e2e8e9-059d-467c-8549-b920d25e17b1.jpg",
     "childName": {
      "__key": "1750837370000LFStudioVN.com__09026--_Resize.jpg1530547"
     }
    },
    {
     "backgroundImg": "/files/70ea3a5f-b1de-4841-a43f-f16f157cf5d8.jpg",
     "childName": {
      "__key": "1750837386000LFStudioVN.com__09029-_Resize.jpg1644234"
     }
    },
    {
     "backgroundImg": "/files/ea5e6c6f-da64-4612-9954-22f5c68af217.jpg",
     "childName": {
      "__key": "1750837400000LFStudioVN.com__09035--_Resize.jpg1643201"
     }
    },
    {
     "backgroundImg": "/files/50b483dd-2074-45a2-aee6-1f0858b97711.jpg",
     "childName": {
      "__key": "1750837414000LFStudioVN.com__09038--_Resize.jpg1724707"
     }
    }
   ],
   "gap": 10,
   "rowHeight": 100
  }
 },
 {
  "page": "/du-an/haven-park-residences-ecopark",
  "index": 2,
  "props": {
   "images": [
    {
     "backgroundImg": "/files/df9594f1-59ab-495e-b885-105eaf6689d9.jpg",
     "childName": {
      "__key": "17177330220001.jpg302599"
     }
    },
    {
     "backgroundImg": "/files/dd4eb906-ab60-4a99-a257-d46bf4384ab9.jpg",
     "childName": {
      "__key": "17177330220004.jpg316622"
     }
    },
    {
     "backgroundImg": "/files/83ccf995-dc8d-4b60-859e-aca256b6a996.jpg",
     "childName": {
      "__key": "17177330220002.jpg311519"
     }
    },
    {
     "backgroundImg": "/files/9160096b-daa2-44a9-9ab8-75d7eb956d82.jpg",
     "childName": {
      "__key": "17177330220003.jpg218602"
     }
    },
    {
     "backgroundImg": "/files/65596273-b32b-471c-a3bb-0b41ea8aed27.jpg",
     "childName": {
      "__key": "17177330220006.jpg193355"
     }
    },
    {
     "backgroundImg": "/files/0663b1f4-eaec-45b7-bd65-9ca425f6e8b6.jpg",
     "childName": {
      "__key": "17177330220005.jpg304197"
     }
    },
    {
     "backgroundImg": "/files/8c0ca523-a5ba-4b29-ab9c-5320ac838867.jpg",
     "childName": {
      "__key": "17177330220007.jpg255674"
     }
    },
    {
     "backgroundImg": "/files/c0a231a2-dd05-43a1-adbc-07d20f5526c3.jpg",
     "childName": {
      "__key": "17177330220008.jpg252973"
     }
    },
    {
     "backgroundImg": "/files/a7697cac-208c-4878-afa1-2ffbeb3048d3.jpg",
     "childName": {
      "__key": "17177330220009.jpg303189"
     }
    },
    {
     "backgroundImg": "/files/6391e2a3-6b5f-4521-a82c-41debe597abf.jpg",
     "childName": {
      "__key": "171773302200010.jpg246256"
     }
    },
    {
     "backgroundImg": "/files/e182e631-3d4e-41c1-a83d-8a07bdc0f3eb.jpg",
     "childName": {
      "__key": "171773302200011.jpg230573"
     }
    },
    {
     "backgroundImg": "/files/a322586f-07b4-4821-ac70-2db0e93ea095.jpg",
     "childName": {
      "__key": "171773302200013.jpg164084"
     }
    },
    {
     "backgroundImg": "/files/a8f418ab-ed11-4841-bb7e-a93b0222de9f.jpg",
     "childName": {
      "__key": "171773302200014.jpg169583"
     }
    },
    {
     "backgroundImg": "/files/7e3146fa-42dd-4f6a-8c89-5b31f816af8e.jpg",
     "childName": {
      "__key": "171773302200015.jpg192607"
     }
    },
    {
     "backgroundImg": "/files/88496162-24b8-4d08-916c-0473116a6e5f.jpg",
     "childName": {
      "__key": "171773302200016.jpg238578"
     }
    },
    {
     "backgroundImg": "/files/dd45f772-02ba-4716-83cb-bf4b3df00fd9.jpg",
     "childName": {
      "__key": "171773302200017.jpg224578"
     }
    },
    {
     "backgroundImg": "/files/29414306-3ca0-4cb8-b248-17a7e6be01d5.jpg",
     "childName": {
      "__key": "171773302200018.jpg168109"
     }
    },
    {
     "backgroundImg": "/files/d100d472-1a69-4a9e-a078-7fdee9f65deb.jpg",
     "childName": {
      "__key": "171773302200020.jpg194834"
     }
    },
    {
     "backgroundImg": "/files/a4fa2538-557e-4a45-aea0-6accb3ea5b86.jpg",
     "childName": {
      "__key": "171773302200021.jpg177964"
     }
    },
    {
     "backgroundImg": "/files/017b9deb-5e52-4055-b5c1-af87b11c6367.jpg",
     "childName": {
      "__key": "171773302200022.jpg206361"
     }
    },
    {
     "backgroundImg": "/files/fe6ca26f-86df-496f-b067-2d1652798387.jpg",
     "childName": {
      "__key": "171773302200023.jpg254803"
     }
    },
    {
     "backgroundImg": "/files/899053fb-5d78-457a-a1ff-5170a94873fd.jpg",
     "childName": {
      "__key": "171773302200024.jpg293107"
     }
    },
    {
     "backgroundImg": "/files/383dda99-bc2f-4b8a-b69c-15cc629db5c9.jpg",
     "childName": {
      "__key": "171773302200025.jpg179947"
     }
    },
    {
     "backgroundImg": "/files/7567881e-267b-41d6-901b-d2adf1875374.jpg",
     "childName": {
      "__key": "171773302200026.jpg167943"
     }
    },
    {
     "backgroundImg": "/files/b6427067-7b10-434e-ad82-cc5e275bf67d.jpg",
     "childName": {
      "__key": "171773302200027.jpg155286"
     }
    },
    {
     "backgroundImg": "/files/053c21fd-30fa-4b34-8332-0aec17aafd54.jpg",
     "childName": {
      "__key": "171773302200028.jpg139736"
     }
    },
    {
     "backgroundImg": "/files/02b035fd-5916-4ed7-8a8e-e26d22e7ba90.jpg",
     "childName": {
      "__key": "171773302200029.jpg195619"
     }
    },
    {
     "backgroundImg": "/files/7b382dda-1d45-4ddb-bd8b-b361b8ee6f2d.jpg",
     "childName": {
      "__key": "171773302200030.jpg200647"
     }
    },
    {
     "backgroundImg": "/files/75fa525f-7b6d-4c26-b946-7e10c9bc011a.jpg",
     "childName": {
      "__key": "171773302200031.jpg181235"
     }
    }
   ],
   "gap": 10,
   "rowHeight": 100
  }
 }
]
```
