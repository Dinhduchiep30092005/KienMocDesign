# ContactSection Specification

## Overview
- **Target file:** `src/components/site/sections/ContactSection.tsx`
- **Scope attribute:** `data-v-bcde9780` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/home-contact-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/ContactSection.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-bcde9780.css`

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
write(v)),v;if(!I&&c){const j=g.read(z);return typeof c=="function"?c(j,v):h==="object"&&!Array.isArray(j)?{...v,...j}:j}else return typeof z!="string"?z:g.read(z)}function C(I){if(!(I&&I.storageArea!==n)){if(I&&I.key==null){b.value=v;return}if(!(I&&I.key!==S.value)){y();try{(I==null?void 0:I.newValue)!==g.write(b.value)&&(b.value=L(I))}catch(z){d(z)}finally{I?He(_):_()}}}}function R(I){C(I.detail)}return b}function Mk(e,t,n={}){const{window:i=ma}=n;return Ak(e,t,i==null?void 0:i.localStorage,n)}const ft=st.create({baseURL:"/api/"}),Av=st.create({baseURL:"/api/"}),fm=Mk("token",""),Mv=e=>(fm.value&&(e.headers.Authorization=`Bearer ${fm.value}`),e);ft.interceptors.request.use(Mv);Av.interceptors.request.use(Mv);ft.interceptors.response.use(e=>e.status<300?e.data.data:Promise.reject({message:e.data.message}),e=>{var t;return e.response?(t=e.response.data)!=null&&t.error?Promise.reject({message:e.response.data.error,status:e.response.status}):Promise.reject({message:"Unknown error",status:e.response.status||500}):Promise.reject({message:"Lost connection to server",status:503})});Av.interceptors.response.use(e=>e);const Nk=1e3*60*60,Nv=gu("contactInfo",()=>{const e=se(null),t=se(null);return{fetchContactInfo:async()=>await ft.get("admin/contact-info"),createContactInfo:async o=>{const l={...o,id:+o.id};return await ft.post("admin/contact-info",l)},updateContactInfo:async o=>{const l={...o,id:+o.id};return await ft.put("admin/contact-info",l)},publicContactInfo:async()=>{const o=Date.now();if(e.value&&t.value&&o-t.value<Nk)return e.value;const l=await ft.get("public/contact-info");return e.value=l,t.value=o,l}}});let Ii=[],$r=[];function Rv(e){$r=$r.filter(t=>t!==e)}function Rk(e){Rv(e),$r.push(e)}function mm(e){Rv(e),$r.length===0&&Ii.length!==0&&(Ii[Ii.length-1](),Ii=[])}function Za(e){$r.length===0?e():Ii.push(e)}function $k(e){Ii=Ii.filter(t=>t!==e)}const Dk=qt({name:"QForm",props:{autofocus:Boolean,noErrorFocus:Boolean,noResetFocus:Boolean,greedy:Boolean,onSubmit:Function},emits:["reset","validationSuccess","validationError"],setup(e,{slots:t,emit:n}){const i=Le(),s=se(null);let r=0;const o=[];function l(d){const m=typeof d=="boolean"?d:e.noErrorFocus!==!0,b=++r,S=(g,y)=>{n(`validation${g===!0?"Success":"Error"}`,y)},v=g=>{const y=g.validate();return typeof y.then=="function"?y.then(_=>({valid:_,comp:g}),_=>({valid:!1,comp:g,err:_})):Promise.resolve({valid:y,comp:g})};return(e.greedy===!0?Promise.all(o.map(v)).then(g=>g.filter(y=>y.valid!==!0)):o.reduce((g,y)=>g.then(()=>v(y).then(_=>{if(_.valid===!1)return Promise.reject(_)})),Promise.resolve()).catch(g=>[g])).then(g=>{if(g===void 0||g.length===0)return b===r&&S(!0),!0;if(b===r){const{comp:y,err:_}=g[0];if(_!==void 0&&console.error(_),S(!1,y),m===!0){const w=g.find(({comp:E})=>typeof E.focus=="function"&&hs(E.$)===!1);w!==void 0&&w.comp.focus()}}return!1})}function a(){r++,o.forEach(d=>{typeof d.resetValidation=="function"&&d.resetValidation()})}function c(d){d!==void 0&&Ht(d);const m=r+1;l().then(b=>{m===r&&b===!0&&(e.onSubmit!==void 0?n("submit",d):(d==null?void 0:d.target)!==void 0&&typeof d.target.submit=="function"&&d.target.submit())})}function u(d){d!==void 0&&Ht(d),n("reset"),He(()=>{a(),e.autofocus===!0&&e.noResetFocus!==!0&&f()})}function f(){Za(()=>{if(s.value===null)return;const d=s.value.querySelector("[autofocus][tabindex], [data-autofocus][tabindex]")||s.value.querySelector("[autofocus] [tabindex], [data-autofocus] [tabindex]")||s.value.querySelector("[autofocus], [data-autofocus]")||Array.prototype.find.call(s.value.querySelectorAll("[tabindex]"),m=>m.tabIndex!==-1);d==null||d.focus({preventScroll:!0})})}pi(eg,{bindComponent(d){o.push(d)},unbindComponent(d){const m=o.indexOf(d);m!==-1&&o.splice(m,1)}});let p=!1;return Is(()=>{p=!0}),Aa(()=>{p===!0&&e.autofocus===!0&&f()}),Qe(()=>{e.autofocus===!0&&f()}),Object.assign(i.proxy,{validate:l,resetValidation:a,submit:c,reset:u,focus:f,getValidationComponents:()=>o}),()=>K("form",{class:"q-form",ref:s,onSubmit:c,onReset:u},rn(t.default))}});function $u(){return Nt(Zh)}const Fk={class:"row q-col-gutter-md"},qk={class:"col-12 col-md-6 col-lg-6"},Bk={class:"col-12 col-md-6 col-lg-6"},Vk={class:"col-12 col-md-12 col-lg-12"},jk={class:"col-12 col-sm-12"},Hk={class:"col-12"},Uk={class:"q-ml-none q-mt-md"},zk={key:0},Wk={key:1},Gk={class:"row q-col-gutter-md items-baseline"},Yk={class:"col-12 col-md-9"},Kk={class:"flex items-center q-px-lg"},Xk={key:0,class:"text-right"},Qk={class:"flex items-center q-px-xl"},Jk={__name:"ContactSection",props:{title:{type:String,default:"Tiêu đề"},positionTitle:{type:String,default:"left"},dark:{type:Boolean,default:!1},fullWidthButton:{type:Boolean,default:!0}},setup(e){const{notify:t}=$u(),n=se({name:"",phone:"",mail:"",title:"",description:""}),i=async()=>{try{(await ft.post("/public/contact",n.value)).id&&(t({type:"positive",message:"Liên hệ thành công",timeout:3e3,position:"top-right"}),s())}catch({message:r}){t({type:"negative",message:r,timeout:3e3,position:"top-right"})}},s=()=>{n.value={name:"",phone:"",mail:"",title:"",description:""}};return(r,o)=>{const l=Ye("intersect-animate");return Se((B(),G("section",{class:be([e.dark?"bg-dark text-white":"",r.$q.screen.lt.md?"q-pa-lg":"q-pa-xl"])},[N("h2",{class:be(["heading-title relative-position text-uppercase text-weight-600","text-"+e.positionTitle])},Ee(e.title),3),Se((B(),G("div",null,[re(Dk,{onSubmit:i},{default:Te(()=>[N("div",Fk,[N("div",qk,[Se(N("input",{type:"text",class:"input-contact",id:"fullName","onUpdate:modelValue":o[0]||(o[0]=a=>n.value.name=a),placeholder:"Tên quý khách *",spellcheck:"false"},null,512),[[pn,n.value.name]])]),N("div",Bk,[Se(N("input",{type:"text",class:"input-contact",id:"phone","onUpdate:modelValue":o[1]||(o[1]=a=>n.value.phone=a),placeholder:"Số điện thoại *",spellcheck:"false"},null,512),[[pn,n.value.phone]])]),N("div",Vk,[Se(N("input",{type:"email",class:"input-contact",required:"","onUpdate:modelValue":o[2]||(o[2]=a=>n.value.email=a),placeholder:"Email *",spellcheck:"false"},null,512),[[pn,n.value.email]])]),N("div",jk,[Se(N("input",{type:"text",class:"input-contact",id:"title","onUpdate:modelValue":o[3]||(o[3]=a=>n.value.title=a),placeholder:"Địa chỉ, khu vực, vị trí của công trình"},null,512),[[pn,n.value.title]])]),N("div",Hk,[Se(N("textarea",{spellcheck:"false",id:"description",name:"description",class:"input-contact","onUpdate:modelValue":o[4]||(o[4]=a=>n.value.description=a),placeholder:"Nội dung liên hệ",rows:"4"},null,512),[[pn,n.value.description]])])]),N("div",Uk,[e.fullWidthButton?(B(),G("div",zk,[Se(N("input",{id:"agree","onUpdate:modelValue":o[5]||(o[5]=a=>n.value.agree=a),type:"checkbox",label:"",required:""},null,512),[[Tr,n.value.agree]]),o[7]||(o[7]=N("label",{class:"inline",for:"agree"}," Khi thực hiện hoạt động này đồng nghĩa với việc Quý khách đã đồng ý với Quy định & Điều khoản sử dụng trên trang của chúng tôi. ",-1))])):(B(),G("div",Wk,[N("div",Gk,[N("div",Yk,[Se(N("input",{id:"agree","onUpdate:modelValue":o[6]||(o[6]=a=>n.value.agree=a),type:"checkbox",label:"",required:""},null,512),[[Tr,n.value.agree]]),o[8]||(o[8]=N("label",{class:"inline",for:"agree"}," Khi thực hiện hoạt động này đồng nghĩa với việc Quý khách đã đồng ý với Quy định & Điều khoản sử dụng trên trang của chúng tôi. ",-1))]),N("div",{class:be(["col-12 col-md-3",r.$q.screen.lt.sm?"full-width":"text-right"])},[re(ct,{type:"submit",class:be(["q-pa-sm",r.$q.screen.lt.sm?"full-width":"",e.dark?"btn-light":"btn-dark"]),"no-caps":"",unelevated:"",dense:""},{default:Te(()=>[N("div",Kk,[re(St,{name:"fa-regular fa-paper-plane",size:"18px",class:"q-mr-sm"}),o[9]||(o[9]=N("span",null,"Gửi đăng ký",-1))])]),_:1},8,["class"])],2)])]))]),e.fullWidthButton?(B(),G("div",Xk,[re(ct,{type:"submit",class:be(["q-pa-sm q-mt-md",e.fullWidthButton?"full-width":"",e.dark?"btn-light":"btn-dark"]),"no-caps":"",unelevated:"",dense:""},{default:Te(()=>[N("div",Qk,[re(St,{name:"fa-regular fa-paper-plane",size:"18px",class:"q-mr-sm"}),o[10]||(o[10]=N("span",null,"Gửi đăng ký",-1))])]),_:1},8,["class"])])):Oe("",!0)]),_:1})])),[[l,{animation:"fadeInUp"}]])],2)),[[l,{animation:"fadeInUp"}]])}}},Du=De(Jk,[["__scopeId","data-v-bcde9780"]]),Zk=Object.freeze(Object.defineProperty({__proto__:null,default:Du},Symbol.toStringTag,{value:"Module"})),eP={class:"overflo
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.bg-dark .input-contact[data-v-bcde9780]{background-color:#35312fad;color:#fff}
.input-contact[data-v-bcde9780]{border-radius:0}
textarea[data-v-bcde9780]:focus-visible,input[data-v-bcde9780]:focus-visible{outline:none!important}
input[type=date][data-v-bcde9780],input[type=email][data-v-bcde9780],input[type=number][data-v-bcde9780],input[type=password][data-v-bcde9780],input[type=search][data-v-bcde9780],input[type=tel][data-v-bcde9780],input[type=text][data-v-bcde9780],input[type=url][data-v-bcde9780],select[data-v-bcde9780],textarea[data-v-bcde9780]{border:1px solid #666;border-radius:3px;padding:.5rem 1rem;transition:all .3s;width:100%}
.custom-icon-send[data-v-bcde9780]{transform:rotate(-45deg)}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/",
  "index": 6,
  "props": {
   "fullWidthButton": false,
   "title": "Nhận giải pháp thiết kế phù hợp với không gian của bạn",
   "dark": true,
   "positionTitle": "center"
  }
 },
 {
  "page": "/gioi-thieu",
  "index": 6,
  "props": {
   "fullWidthButton": true,
   "title": "Nhận giải pháp thiết kế phù hợp với không gian của bạn",
   "dark": true
  }
 },
 {
  "page": "/lien-he",
  "index": 1,
  "props": {
   "fullWidthButton": true,
   "title": "Nhận giải pháp thiết kế phù hợp với không gian của bạn"
  }
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
