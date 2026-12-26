/* Album: đếm ngày, dòng thời gian, xem ảnh to, video và phiếu quà */
{
// ===== Sửa nội dung ở đây. Thêm ảnh: đặt file cạnh trang rồi thêm một dòng =====
const LINE=[
["Tháng 9 – 10/2025","Những ngày đầu yêu nhau",[["lop-hoc","Một người tạo dáng, một người buồn ngủ"],["khau-trang","Đeo khẩu trang vẫn biết là cười"],["cua-so","Áo đồng phục bên cửa sổ"],["ao-hong","Kính tròn, áo hồng"]]],
["Mùa đông 2025","Giáng sinh có nhau",[["photobooth-noel","Dải ảnh photobooth đầu đông","s"],["mu-hong","Tóc xõa, nghiêng đầu ngày 25/12"]]],
["Tháng 1/2026","Năm mới, vẫn là em",[["ao-no","Nhìn thẳng vào anh"],["t1-chu-v","Chu môi, giơ hai ngón","q"],["t1-phong-ma","Đang nghĩ gì mà phồng má","q"]]],
["Tháng 4 – 6/2026","Chụp kỷ yếu",[["ky-chi-tay","Em chỉ đâu anh nhìn đó","q"],["ky-cuoi","Cười đến phải che miệng","q"],["ky-tua-vai","Có vai anh đây","q"],["ky-cau-thang","Nắm tay ở cầu thang","q"],["ky-ao-dai","Áo dài trắng và chiếc lá"],["ky-sach","Ôm cuốn sổ, cúi đầu cười"],["ky-dung","Nữ sinh của anh"],["cuoi","Hai ngón tay, một nụ cười"],["ky-cuoi-tuoi","Cười tươi nhất hàng"],["ky-lop","Giữa cả lớp vẫn thấy em"]]],
["11/4/2026","Một buổi đi chơi",[["ao-vang-1","Lúc chưa được khen"],["ao-vang-2","Lúc được khen rồi"]]],
["Tháng 6/2026","Đi thi năng khiếu ở trường",[["ao-do","Áo đỏ ra trận","q"]]],
["23 – 27/7/2026","Em đi du lịch Đài Loan",[["ben-ho","Trời xanh, hồ rộng, em cười"],["gio-ho","Đứng nghe gió bên hồ"],["pho-den-long","Phố đèn lồng"],["selfie-nang","Selfie giữa trời nắng"]]],
["28/7/2026","Lại đi photobooth",[["photobooth-he","Ôm một cái cho đỡ nhớ","s"]]],
["6/8/2026","Áo ca rô hồng",[["t8-ca-ro","Cười mỉm","q"],["t8-chong-cam","Dỗi hay làm nũng đấy?","q"]]],
["27/11/2026","Một tháng trước sinh nhật",[["chong-cam","Chống cằm nghĩ gì đấy?"]]],
["27/12/2026","Em tròn 18 tuổi",[],"Chúc mừng sinh nhật Cục Dàng của anh."],
["Tết Nguyên Đán 2027","Mình lại được gặp nhau",[],"Chờ anh nhé, sắp Tết rồi."]];
const VIDS=[{vid:"video-mario",cap:"Mario mặc áo Happy Day"},{vid:"video-ao-len",cap:"Áo len trắng"},{vid:"video-ao-den",cap:"Mười lăm giây làm duyên"}];
const PICS=[{img:"ao-dai.jpg",cap:"Áo dài với hoa ly"},{img:"nhay-mat.jpg",cap:"Nháy mắt, nhòe vẫn xinh"},{img:"hoa-tim.jpg",cap:"Em với bông hoa tím"},{img:"no-hong.jpg",cap:"Nơ hồng, thỏ con và cái bĩu môi"},{img:"nham-mat.jpg",cap:"Nhắm mắt lại, ước đi em"}];
const GIFTS=[["Một chầu trà sữa","Size lớn, topping bao nhiêu tùy em."],["Một ngày em quyết hết","Ăn gì, đi đâu, xem phim gì, không ai cãi."],["Một lần thắng khi giận nhau","Đưa phiếu ra là bên kia xin lỗi trước."],["Một cái ôm thật lâu","Em nói thôi thì mới thôi."]];
const $=i=>document.getElementById(i),mk=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
// danh sách ảnh cho khung xem to, đúng thứ tự trên trang
const ANH=[["hai-dua","Hai đứa giữa quảng trường nắng"],["nhin-nhau","Nhìn nhau thế này thêm nhiều năm nữa nhé"],...LINE.flatMap(l=>l[2].map(p=>[p[0],p[1]])),...PICS.map(p=>[p.img.replace('.jpg',''),p.cap])];
const Album=window.Album={init,open,onVideo:null,setPlay:null};
let calm=false;

function init(o={}){
 calm=!!o.calm;ngay();render();dem();khungXem();phieu();video();
 const main=$('main')||document.body,chay=()=>{if(!main.inert)hien()};
 new MutationObserver(chay).observe(main,{attributes:true,attributeFilter:['inert']});chay();
 addEventListener('scroll',cuon,{passive:true});addEventListener('resize',cuon);if('ResizeObserver'in window)new ResizeObserver(cuon).observe($('tl'));cuon();
 if(!calm&&matchMedia('(hover:hover) and (pointer:fine)').matches)nghieng(main)}

/* ---- ngày yêu nhau ---- */
let tong=0;
function ngay(){const n=new Date;tong=Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(2025,4,19))/864e5);$('num').textContent=tong.toLocaleString('vi-VN')}
function dem(){const f=()=>{const n=new Date;$('gio').textContent=`cộng thêm ${n.getHours()} giờ ${n.getMinutes()} phút ${n.getSeconds()} giây của hôm nay`;if(!n.getHours()&&!n.getMinutes()&&!n.getSeconds())ngay()};f();setInterval(f,1000)}
function demLen(){const t0=performance.now(),b=$('num');const f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/1800));b.textContent=Math.round(tong*(1-(1-k)**4)).toLocaleString('vi-VN');if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}

/* ---- dựng nội dung ---- */
const the=(f,c,x='')=>`<figure class="tilt ${x}"><button class="pb" data-anh="${f}" aria-label="Xem to: ${c}"><img src="${f}.jpg" alt="${c}" loading="lazy"></button><figcaption>${c}</figcaption></figure>`;
function render(){
 $('line').innerHTML=LINE.map(([d,t,p,n])=>`<li><div class="when"><b>${d}</b><h3>${t}</h3>${n?`<p>${n}</p>`:''}</div>${p.length?`<div class="ph">${p.map(([f,c,x])=>the(f,c,x)).join('')}</div>`:''}</li>`).join('');
 const k=Math.ceil((Date.UTC(2027,1,6)-7*36e5-Date.now())/864e5);if(k>0)$('line').lastElementChild.firstElementChild.insertAdjacentHTML('beforeend',`<p id="tet">Còn ${k} ngày nữa là mùng 1 Tết</p>`);
 $('pics').innerHTML=PICS.map(p=>the(p.img.replace('.jpg',''),p.cap)).join('');
 $('vids').innerHTML=VIDS.map(p=>`<figure><video src="${p.vid}.mp4" poster="${p.vid}.jpg" controls playsinline preload="none" aria-label="${p.cap}"></video><figcaption>${p.cap}</figcaption></figure>`).join('');
 document.addEventListener('click',e=>{const b=e.target.closest('[data-anh]');if(b)open(b.dataset.anh)})}

/* ---- video: chỉ một cái chạy, báo cho nhạc nền ---- */
function video(){const v=[...$('vids').querySelectorAll('video')];let dang=false;
 const bao=()=>{const x=v.some(o=>!o.paused&&!o.ended);if(x!=dang){dang=x;Album.onVideo?.(x)}};
 v.forEach(a=>{a.onplay=()=>{v.forEach(o=>o!=a&&o.pause());bao()};a.onpause=a.onended=()=>setTimeout(bao,60)})}

/* ---- hiện dần khi cuộn ---- */
let daHien=false;
function hien(){cuon();if(daHien)return;daHien=true;if(calm||!('IntersectionObserver'in window))return;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);if(e.target.id=='num')demLen();else e.target.classList.remove('rv')}),{rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('#line .when,#line figure,#pics figure,#vids figure').forEach(e=>{e.style.setProperty('--tre',[...e.parentNode.children].indexOf(e)%3*.09+'s');e.classList.add('rv');io.observe(e)});
 io.observe($('num'))}
let cho=0;
function cuon(){if(!cho)cho=requestAnimationFrame(()=>{cho=0;const H=innerHeight,r=$('tl').getBoundingClientRect(),y=Math.min(r.height-20,Math.max(14,H*.62-r.top));
 $('thanh').style.transform=`scaleY(${(y-14)/Math.max(1,r.height-34)})`;$('tim').style.transform=`translateY(${y-14}px)`;
 for(const li of $('line').children)li.classList.toggle('qua',li.offsetTop+8<=y);
 if(!calm){const u=document.querySelector('#us .pb').getBoundingClientRect();if(u.bottom>0&&u.top<H)document.querySelector('#us img').style.setProperty('--troi',-7+7*Math.max(-1,Math.min(1,(u.top+u.height/2-H/2)/(H/2+u.height/2)))+'%')}})}

/* ---- thẻ nghiêng theo chuột ---- */
function nghieng(main){let c=null;const tha=()=>{if(!c)return;c.classList.remove('dang');c.style.removeProperty('--rx');c.style.removeProperty('--ry');c=null};
 main.addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;const t=e.target.closest?.('.tilt');if(t!=c){tha();c=t}if(!t)return;
  const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;t.classList.add('dang');
  t.style.setProperty('--ry',(x-.5)*18+'deg');t.style.setProperty('--rx',(.5-y)*14+'deg');t.style.setProperty('--gx',x*100+'%');t.style.setProperty('--gy',y*100+'%')});
 main.addEventListener('pointerleave',tha)}

/* ---- xem ảnh to ---- */
let hop,ray,so=0,luc=0;
function khungXem(){hop=mk('dialog');hop.id='xem';hop.setAttribute('aria-label','Xem ảnh');
 const mui=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
 hop.innerHTML=`<div class="ray" tabindex="-1">${ANH.map(([f,c])=>`<div class="sl"><img data-src="${f}.jpg" alt="${c}"><p>${c}</p></div>`).join('')}</div><button class="lui" aria-label="Ảnh trước">${mui('M15 5l-7 7 7 7')}</button><span class="dem" aria-live="polite"></span><button class="toi" aria-label="Ảnh sau">${mui('M9 5l7 7-7 7')}</button><button class="dong" aria-label="Đóng">${mui('M6 6l12 12M18 6L6 18')}</button>`;
 document.body.append(hop);ray=hop.firstElementChild;
 // cú chạm vừa mở khung không được tính là chạm để đóng
 hop.addEventListener('click',e=>{if(performance.now()-luc<400){e.stopPropagation();e.preventDefault()}},true);
 ray.addEventListener('scroll',()=>{const i=Math.round(ray.scrollLeft/Math.max(1,ray.clientWidth));if(i!=so&&ANH[i])toi(i)},{passive:true});
 hop.querySelector('.lui').onclick=()=>di(-1);hop.querySelector('.toi').onclick=()=>di(1);hop.querySelector('.dong').onclick=()=>hop.close();
 ray.onclick=e=>{if(e.target.className=='sl')hop.close()};
 hop.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();di(d)}};
 hop.onclose=()=>{document.documentElement.style.overflow=''};
 addEventListener('resize',()=>{if(hop.open)ray.scrollLeft=so*ray.clientWidth})}
function toi(i){so=i;for(const k of[i-1,i,i+1]){const m=ray.children[k]?.firstElementChild;if(m&&!m.src)m.src=m.dataset.src}hop.querySelector('.dem').textContent=`${i+1} / ${ANH.length}`}
let dich=0;
function di(d){dich=Math.max(0,Math.min(ANH.length-1,(Math.abs(dich-so)>1?so:dich)+d));toi2(dich)}
function toi2(i){const m=ray.children[i].firstElementChild;if(!m.src)m.src=m.dataset.src;ray.scrollTo({left:i*ray.clientWidth,behavior:calm?'auto':'smooth'})}
function open(ten){const i=ANH.findIndex(a=>a[0]==ten);if(i<0||!hop)return false;dich=i;document.documentElement.style.overflow='hidden';if(!hop.open){luc=performance.now();hop.showModal()}toi(i);ray.scrollTo({left:i*ray.clientWidth,behavior:'instant'});return true}

/* ---- phiếu quà lật được ---- */
const DAU='<svg viewBox="-34 -36 68 74" aria-hidden="true"><path d="M0-20C22-24 31-6 22 10 15 23 6 31 0 33-6 31-15 23-22 10-31-6-22-24 0-20Z" fill="#ff6f8e" stroke="#fff8ee" stroke-width="3"/><g fill="#ffe3a0"><circle cx="-7" cy="-4" r="2.2"/><circle cx="8" cy="-6" r="2.2"/><circle cx="1" cy="8" r="2.2"/><circle cx="-9" cy="12" r="2.2"/><circle cx="13" cy="7" r="2.2"/><circle cx="3" cy="21" r="2.2"/></g><path d="M-19-19Q-8-27 0-19 8-27 19-19 9-10 0-15-9-10-19-19Z" fill="#6cb85c"/><path d="M0-18q0-9 6-12" stroke="#6cb85c" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
function phieu(){let used=[];try{used=JSON.parse(localStorage.getItem('phieu'))||[]}catch{}
 $('cou').innerHTML=GIFTS.map(([a,b],i)=>`<div class="t"><div class="lat"><button class="mat truoc" aria-label="Lật món quà ${i+1}">${DAU}<span><strong>Món quà ${i+1}</strong><span>Chạm để lật</span></span></button><div class="mat sau" inert><b>${a}</b><p>${b}</p><button></button><span class="moc" aria-hidden="true">Đã dùng</span></div></div></div>`).join('');
 [...$('cou').children].forEach((e,i)=>{const tr=e.querySelector('.truoc'),sau=e.querySelector('.sau'),b=sau.querySelector('button');
  const lat=()=>{e.classList.add('mo');tr.inert=true;sau.inert=false};
  const ve=()=>{const u=used.includes(i);e.toggleAttribute('data-used',u);b.textContent=u?'Dùng lại':'Dùng';b.setAttribute('aria-pressed',u);b.setAttribute('aria-label',(u?'Đã dùng, bấm để dùng lại: ':'Dùng: ')+GIFTS[i][0])};
  tr.onclick=()=>{lat();b.focus({preventScroll:true})};
  b.onclick=()=>{const u=used.includes(i);used=u?used.filter(x=>x!=i):[...used,i];try{localStorage.setItem('phieu',JSON.stringify(used))}catch{}ve();e.classList.toggle('dong',!u)};
  ve();if(used.includes(i))lat()})}
}
