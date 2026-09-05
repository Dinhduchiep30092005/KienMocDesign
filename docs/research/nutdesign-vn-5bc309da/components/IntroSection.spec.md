# IntroSection Specification

## Overview
- **Target file:** `src/components/site/sections/IntroSection.tsx`
- **Scope attribute:** `data-v-618820db` — every element the Vue SFC rendered carries this attribute, and the
  ported stylesheet selects on it. Emit it on every element of this component.
- **Screenshot reference:** `docs/design-references/nutdesign-vn-5bc309da/home-intro-1440.png`
- **Original source (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/vue/IntroSection.js`
- **Original scoped CSS (authoritative):** `docs/research/nutdesign-vn-5bc309da/source/css/data-v-618820db.css`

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
Object.freeze(Object.defineProperty({__proto__:null,default:TP},Symbol.toStringTag,{value:"Module"})),kP={class:"block-intro"},PP={class:"heading-title text-weight-600 text-uppercase text-center word-break"},LP=["innerHTML"],OP={key:0,class:"text-center rounded-borders"},IP={__name:"IntroSection",props:{title:{type:String,default:"Tiêu đề"},content:{type:String,default:"Mô tả"},maxWidth:{type:[String,Number],default:900},button:{type:Object,default:null},dark:{type:Boolean,default:!1}},setup(e){const t=e,{normalizedLink:n}=In(un(t.button,"slug"));return(i,s)=>{const r=Ye("intersect-animate");return Se((B(),G("section",{class:be([e.dark?"bg-dark-custom text-white":"",i.$q.screen.lt.md?"q-px-md":""])},[N("div",kP,[N("div",{class:"q-mx-auto",style:nt({maxWidth:i.$q.screen.lt.md?"100%":e.maxWidth+"px"})},[N("h2",PP,Ee(e.title),1),N("div",{class:"content-html q-pb-md word-break",innerHTML:e.content},null,8,LP),e.button?(B(),G("div",OP,[re(ct,{class:be(["q-mt-md q-px-xl bg-white text-black",e.dark?"btn-light":"btn-dark"]),rounded:"",href:ge(n),label:e.button.name},null,8,["class","href","label"])])):Oe("",!0)],4)])],2)),[[r,{animation:"fadeInUp"}]])}}},AP=De(IP,[["__scopeId","data-v-618820db"]]),MP=Object.freeze(Object.defineProperty({__proto__:null,default:AP},Symbol.toStringTag,{value:"Module"})),NP={__name:"SpaceSection",props:{height:{type:[String,Number],default:90}},setup(e){return(t,n)=>(
```

## Original scoped CSS (already present in src/styles/site.css — do NOT re-add it)

```css
.block-intro[data-v-618820db]{padding:80px 0}
@media (max-width: 768px){.block-intro[data-v-618820db]{padding:40px 0}}
.bg-dark-custom[data-v-618820db]{background-color:#2c2b2b!important}
.content-html[data-v-618820db] img,.content-html[data-v-618820db] video,.content-html[data-v-618820db] iframe{max-width:100%;height:auto}
.content-html[data-v-618820db] table{width:100%!important;max-width:100%;display:block;overflow-x:auto;-webkit-overflow-scrolling:touch}
.content-html[data-v-618820db] *{max-width:100%;box-sizing:border-box}
.content-html[data-v-618820db] p,.content-html[data-v-618820db] div,.content-html[data-v-618820db] section{max-width:100%}
.word-break[data-v-618820db]{overflow-wrap:anywhere;word-break:break-word}
```

## Real prop payloads this component must render

These are the exact CMS payloads the component receives on the cloned pages. Types are as-is from
JSON (note the string-typed numbers) — mirror the original's coercion.

```json
[
 {
  "page": "/",
  "index": 1,
  "props": {
   "content": "<div>NUT Design dần khẳng định mình là đơn vị Hàng đầu trong lĩnh vực nội thất kiến trúc Hiện đại. Chuyên cung cấp giải pháp thiết kế – thi công kiến trúc nội thất trọn gói, với mục tiêu mang đến những không gian sống hiện đại, tinh tế và bền vững cho mỗi gia đình.</div> ",
   "title": "NUT Design - Sáng tạo những gì bạn muốn ",
   "fontSizeTitle": "30"
  }
 },
 {
  "page": "/",
  "index": 3,
  "props": {
   "content": "<div>Phong cách thiết kế NUT Design theo đuổi là HIện đại, tập trung vào sự chỉn chu trong từng chi tiết, sự bền vững trong vật liệu, và sự thoải mái dành cho gia chủ.Mỗi không gian đều được NUT thiết kế với sự cân bằng giữa thẩm mỹ và công năng, tối ưu hoá không gian và trải nghiệm sống và tạo nên giá trị bền vững cho gia chủ.</div> ",
   "dark": true,
   "fontSizeTitle": "32",
   "title": "dấu ấn hiện đại "
  }
 },
 {
  "page": "/dich-vu",
  "index": 3,
  "props": {
   "content": "<div><b>B1: Tư vấn Online – Thu thập thông tin ban đầu</b></div><div>NUT tiếp nhận yêu cầu từ khách hàng thông qua hình thức tư vấn online.</div><div>Chúng tôi thu thập đầy đủ thông tin quan trọng như:</div><div>- Diện tích căn hộ / khu đất</div><div>- Tên dự án</div><div>- Phong cách mong muốn</div><div>- Nhu cầu của từng phòng – từng thành viên</div><div>- Mức ngân sách dự kiến</div><div>Đây là bước giúp chúng tôi hiểu rõ đề bài trước khi đưa ra phương án phù hợp.</div><div><br></div><div><b>B2: Tư vấn trực tiếp &amp; Ký hợp đồng thiết kế</b></div><div>Dựa trên thông tin đã thu thập, NUT tiến hành buổi tư vấn trực tiếp để trao đổi thông nhất sâu hơn về:</div><div>- Phong cách thiết kế phù hợp</div><div>- Công năng cho từng không gian</div><div>- Thời gian thiết kế và thi công</div><div>Sau khi thống nhất, hai bên tiến hành ký Hợp đồng Thiết kế.</div><div><br></div><div><b>B3: Thiết kế công trình - Quy trình thiết kế bao gồm 3 giai đoạn:</b></div><div>&nbsp;- Khảo sát hiện trạng: Tiến hành khảo sát thực tế, lấy thông số, hình ảnh cần thiết cho thiết kế. Trao đổi hình ảnh định hướng phong cách.&nbsp;</div><div>- Thiết kế mặt bằng 2D (3–5 ngày): NUT lên phương án bố trí mặt bằng nội thất, tối ưu công năng và dòng di chuyển.</div><div>- Phối cảnh 3D &amp; Hồ sơ kỹ thuật: Dựng 3D mô phỏng trực quan không gian, chỉnh sửa theo mong muốn khách hàng (15–20 ngày)</div><div>Sau khi chốt 3D, tiến hành lập Hồ sơ kỹ thuật (chi tiết thi công cho từng hạng mục)</div><div><br></div><div><b>B4: Báo giá &amp; lựa chọn vật liêu&nbsp;</b></div><div>Dựa toàn bộ phối cảnh 3D &amp; bản vẽ kĩ thuật đã thống nhất. NUT đề xuất phương án thi công, vật liệu sử dụng phù hợp với mức đầu tư.&nbsp;</div><div>Khách hàng nhận báo giá chi tiết, trao đổi và thống nhất trước khi ký Hợp đồng Thi công.</div><div><br></div><div><b>B5: Thi công &amp; hoàn thiện&nbsp;</b></div><div>Đội ngũ NUT triển khai thi công các hạng mục theo hợp đồng, đảm bảo:</div><div>- Đúng tiến độ</div><div>- Đúng vật liệu</div><div>- Đúng tiêu chuẩn kỹ thuật</div><div>- Đúng thiết kế</div><div>Quá trình thi công được giám sát chặt chẽ nhằm đảm bảo chất lượng hoàn thiện cao nhất.</div><div><br></div><div><b>B6: Nghiệm thu&nbsp;</b></div><div>NUT phối hợp nghiệm thu với 3 bên: khách hàng – nhà thầu – đội ngũ giám sát của NUT.</div><div>Tất cả hạng mục được đối chiếu theo hồ sơ thiết kế, biện pháp thi công và vật liệu đã cam kết trong hợp đồng.</div><div><br></div><div><b>B7: Quyết toán &amp; thanh lý hợp đồng&nbsp;</b></div><div>Sau khi nghiệm thu hoàn tất và thống nhất toàn bộ hạng mục:</div><div>Khách hàng thanh toán theo giá trị quyết toán</div><div>NUT chuyển sang giai đoạn bảo hành – bảo trì theo chính sách cam kết</div>",
   "title": "Quy trình làm việc"
  }
 },
 {
  "page": "/gioi-thieu",
  "index": 1,
  "props": {
   "content": "<div>NUT Design được thành lập vào năm 2021, xuất phát từ mong muốn tạo ra những không gian sống hiện đại, tinh tế và thật sự phù hợp với nhu cầu của từng gia đình. Trải qua từng công trình, NUT Design xây dựng cho mình vị thế là đơn vị thiết kế – thi công nội thất hiện đại uy tín hàng đầu miền Bắc, đặc biệt trong phân khúc căn hộ cao cấp, nhà phố và các không gian hiện đại. Mỗi dự án với chúng tôi không chỉ là một công trình, mà là một hành trình đồng hành cùng khách hàng để tạo nên: một không gian đẹp, tiện nghi, bền vững và giàu cảm xúc.</div><div><br></div> ",
   "title": "Câu chuyện thương hiệu"
  }
 },
 {
  "page": "/thiet-ke-thi-cong-tron-goi",
  "index": 2,
  "props": {
   "content": "<div><b>B1: Tư vấn Online – Thu thập thông tin ban đầu</b></div><div>NUT tiếp nhận yêu cầu từ khách hàng thông qua hình thức tư vấn online.</div><div>Chúng tôi thu thập đầy đủ thông tin quan trọng như:</div><div>- Diện tích căn hộ / khu đất</div><div>- Tên dự án</div><div>- Phong cách mong muốn</div><div>- Nhu cầu của từng phòng – từng thành viên</div><div>- Mức ngân sách dự kiến</div><div>Đây là bước giúp chúng tôi hiểu rõ đề bài trước khi đưa ra phương án phù hợp.</div><div><br></div><div><div><b>B2: Tư vấn trực tiếp &amp; Ký hợp đồng thiết kế</b></div><div>Dựa trên thông tin đã thu thập, NUT tiến hành buổi tư vấn trực tiếp để trao đổi thông nhất sâu hơn về:</div><div>- Phong cách thiết kế phù hợp</div><div>- Công năng cho từng không gian</div><div>- Thời gian thiết kế và thi công</div><div>Sau khi thống nhất, hai bên tiến hành ký Hợp đồng Thiết kế.</div></div><div><br></div><div><div><b>B3: Thiết kế công trình - Quy trình thiết kế bao gồm 3 giai đoạn:</b></div><div>&nbsp;- Khảo sát hiện trạng: Tiến hành khảo sát thực tế, lấy thông số, hình ảnh cần thiết cho thiết kế. Trao đổi hình ảnh định hướng phong cách.&nbsp;</div><div>- Thiết kế mặt bằng 2D (3–5 ngày): NUT lên phương án bố trí mặt bằng nội thất, tối ưu công năng và dòng di chuyển.</div><div>- Phối cảnh 3D &amp; Hồ sơ kỹ thuật: Dựng 3D mô phỏng trực quan không gian, chỉnh sửa theo mong muốn khách hàng (15–20 ngày)</div><div>Sau khi chốt 3D, tiến hành lập Hồ sơ kỹ thuật (chi tiết thi công cho từng hạng mục)</div></div><div><br></div><div><div><b>B4: Báo giá &amp; lựa chọn vật liêu&nbsp;</b></div><div>Dựa toàn bộ phối cảnh 3D &amp; bản vẽ kĩ thuật đã thống nhất. NUT đề xuất phương án thi công, vật liệu sử dụng phù hợp với mức đầu tư.&nbsp;</div><div>Khách hàng nhận báo giá chi tiết, trao đổi và thống nhất trước khi ký Hợp đồng Thi công.</div></div><div><br></div><div><div><b>B5: Thi công &amp; hoàn thiện&nbsp;</b></div><div>Đội ngũ NUT triển khai thi công các hạng mục theo hợp đồng, đảm bảo:</div><div>- Đúng tiến độ</div><div>- Đúng vật liệu</div><div>- Đúng tiêu chuẩn kỹ thuật</div><div>- Đúng thiết kế</div><div>Quá trình thi công được giám sát chặt chẽ nhằm đảm bảo chất lượng hoàn thiện cao nhất.</div></div><div><br></div><div><div><b>B6: Nghiệm thu&nbsp;</b></div><div>NUT phối hợp nghiệm thu với 3 bên: khách hàng – nhà thầu – đội ngũ giám sát của NUT.</div><div>Tất cả hạng mục được đối chiếu theo hồ sơ thiết kế, biện pháp thi công và vật liệu đã cam kết trong hợp đồng.</div></div><div><br></div><div><div><b>B7: Quyết toán &amp; thanh lý hợp đồng&nbsp;</b></div><div>Sau khi nghiệm thu hoàn tất và thống nhất toàn bộ hạng mục:</div><div>Khách hàng thanh toán theo giá trị quyết toán</div><div>NUT chuyển sang giai đoạn bảo hành – bảo trì theo chính sách cam kết</div></div>",
   "title": "Quy trình làm việc"
  }
 },
 {
  "page": "/bao-hanh-va-bao-tri",
  "index": 1,
  "props": {
   "content": "<div><b>I. THỜI GIAN BẢO HÀNH</b></div><div>Mọi sản phẩm được cung cấp bởi NUT Design đều được bảo hành trong 12 tháng kể từ ngày nghiệm thu cuối của sản phẩm.</div><div><br></div><div><b>II. ĐIỀU KIỆN BẢO HÀNH</b></div><div>NUT Design sẽ bảo hành đối với các sản phẩm bị lỗi do nhà sản xuất, quá trình vận chuyển hoặc lỗi trong quá trình lắp đặt gây ra.</div><div>Sau khi hết thời hạn bảo hành, Đối với các sản phẩm được cung cấp bởi NUT Design, chúng tôi sẽ tiếp tục hỗ trợ khách hàng lắp đặt và sửa chữa tuy nhiên chi phí sẽ được tính dựa trên thực tế sửa chữa sản phẩm.</div><div><br></div><div><b>III. TRƯỜNG HỢP KHÔNG ÁP DỤNG CHÍNH SÁCH BẢO HÀNH</b></div><div>Đối với những sản phẩm bị hỏng hóc do lỗi người sử dụng như: Gãy, vỡ, trầy, biến dạng, sản phẩm bị thay đổi kết cấu, sản phẩm bị ngập nước, tác động hơi nước hoặc nhiệt độ cao. Tất cả trường hợp trên hoặc tương tự NUT Design vẫn sẽ hỗ trợ khách hàng sửa chữa tuy nhiên chi phí vật tư linh kiện thay thế khách hàng sẽ thanh toán.</div><div><br></div><div><b>VI. THỜI GIAN TRIỂN KHAI BẢO HÀNH</b></div><div>Trong vòng 24 tiếng kể từ khi nhận được yêu cầu của khách hàng, NUT Design sẽ cử chuyên viên kỹ thuật tới khảo sát thực tế và lên kế hoạch sửa chữa cụ thể với khách hàng.</div><div>Bất kỳ thắc mắc nào về quy trình bảo hành, xin vui lòng liên hệ hotline hoặc truy cập website của NUT Design để được tư vấn chi tiết. Chúng tôi cam kết mang lại trải nghiệm tốt nhất cho quý khách hàng và luôn sẵn lòng hỗ trợ trong mọi tình huống.</div>",
   "title": "CHÍNH SÁCH BẢO HÀNH TẠI NUT Design "
  }
 },
 {
  "page": "/bao-hanh-va-bao-tri",
  "index": 5,
  "props": {
   "content": "<div><b>Bước 1: Tiếp nhận &amp; xác nhận thông tin</b></div><div>Khách hàng thông báo vấn đề qua hotline hoặc các kênh hỗ trợ.</div><div>NUT xác nhận tình trạng sơ bộ và lên lịch kiểm tra.</div><div><br></div><div><div><b>Bước 2: Kiểm tra hiện trạng &amp; đề xuất phương án</b></div><div>Đội kỹ thuật đến công trình để kiểm tra trực tiếp, đánh giá nguyên nhân và mức độ ảnh hưởng.</div><div>Từ đó, NUT đề xuất lịch bảo trì và phương án xử lý phù hợp: điều chỉnh kỹ thuật – sửa chữa – thay thế (nếu cần)&nbsp;</div></div><div><b><br></b></div><div><div><b>Bước 3:&nbsp;Tiến hành bảo trì</b></div><div>Kỹ thuật viên thực hiện bảo trì theo đúng tiêu chuẩn kỹ thuật và vật liệu đã cam kết, đảm bảo an toàn và vệ sinh trong quá trình thi công.</div></div><div><br></div><div><div><b>Bước 4: Nghiệm thu &amp; cập nhật hồ sơ bảo trì</b></div><div>Khách hàng kiểm tra và xác nhận hạng mục đã được xử lý hoàn chỉnh.</div><div>NUT cập nhật hồ sơ để tiếp tục theo dõi và hỗ trợ trong các lần bảo trì tiếp theo.&nbsp;</div><div>Tùy từng loại công trình, NUT có thể: nhắc lịch bảo trì định kỳ (3 tháng / 6 tháng / 1 năm). Kiểm tra tổng thể công năng và độ ổn định của nội thất</div></div><div><br></div>",
   "title": "Quy trình bảo hành - bảo trì  "
  }
 },
 {
  "page": "/ve-chung-toi",
  "index": 2,
  "props": {
   "content": "<div>NUT Design được thành lập vào năm 2021, xuất phát từ mong muốn tạo ra những không gian sống hiện đại, tinh tế và thật sự phù hợp với nhu cầu của từng gia đình. Trải qua từng công trình, NUT Design xây dựng cho mình vị thế là đơn vị thiết kế – thi công nội thất hiện đại uy tín hàng đầu miền Bắc, đặc biệt trong phân khúc căn hộ cao cấp, nhà phố và các không gian hiện đại. Mỗi dự án với chúng tôi không chỉ là một công trình, mà là một hành trình đồng hành cùng khách hàng để tạo nên: một không gian đẹp, tiện nghi, bền vững và giàu cảm xúc.</div><div><br></div>",
   "title": "Câu chuyện thương hiệu"
  }
 }
]
```

## Responsive behaviour
Everything not listed as a `$q.screen` branch in the source above lives in media queries inside the
scoped CSS shown above, which is already loaded — so reproducing the markup reproduces the
responsive behaviour. Desktop is 1440px, tablet 768px, mobile 390px; Quasar's thresholds are
`lt.sm` = <600, `lt.md` = <1024, `gt.sm` = >=600.
