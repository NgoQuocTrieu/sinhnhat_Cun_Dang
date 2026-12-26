/* Màn quà ban đêm: chuyển cảnh, nhạc nền, thổi nến, lá thư. Phần 3D nằm ở canh-3d.js, album ở album.js */
{
// ===== Sửa nội dung ở đây =====
const LETTER=`Ngày 19/5/2025, chuyện của tụi mình bắt đầu từ mấy dòng tin nhắn trên Messenger. Từ hôm đó, anh có một Cục Dàng để thương.

Chúc Cục Dàng của anh càng ngày càng xinh, càng đẹp, càng mạnh mẽ. Nhưng cũng phải biết làm nũng để anh còn dỗ nữa nhé.

Chúc em một ngày sinh nhật thật vui, thật may mắn, thật ý nghĩa. Thôi thì không có của cũng phải có lòng.

Tết Nguyên Đán này mình lại chuẩn bị được gặp nhau nữa rồi.

Anh ước là sẽ được chúc sinh nhật em nhiều năm về sau nữa cơ.

Anh yêu em.`;
const WISHES=["Ngày càng xinh, càng mạnh mẽ","Làm nũng thoải mái, luôn có anh dỗ","May mắn đến đúng lúc em cần","Đi thật nhiều nơi, có anh đi cùng"];
const REEL=[["nhin-nhau","Nhìn nhau thế này thêm nhiều năm nữa nhé"],["lop-hoc","Một người tạo dáng, một người buồn ngủ"],["hai-dua","Nắng quá mà vẫn phải chụp"],["ky-tua-vai","Có vai anh đây"],["ao-dai","Áo dài với hoa ly"],["ky-cau-thang","Nắm tay ở cầu thang"],["cuoi","Hai ngón tay, một nụ cười"],["ky-dung","Nữ sinh của anh"],["ben-ho","Trời xanh, hồ rộng, em cười"],["ky-cuoi-tuoi","Cười tươi nhất hàng"]];
// 20 ảnh trong trai-tim.jpg, xếp 5 cột x 4 hàng, đúng thứ tự này
const TRONG_TIM=["nhin-nhau","hai-dua","lop-hoc","khau-trang","cua-so","ao-hong","ao-dai","ben-ho","gio-ho","pho-den-long","cuoi","ky-tua-vai","ky-cau-thang","ky-sach","ky-dung","ky-cuoi-tuoi","ky-ao-dai","ao-vang-2","nhay-mat","ky-cuoi"];
// Mốc giây trong nhac.mp3: DROP khi tắt hết nến, TINH là đoạn nhạc tình, LEN tới NO là lúc sao băng bay rồi nổ
const DROP=27.72,TINH=39.9,LEN=97.4,NO=100.4;

const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
Album.init({calm});

/* ---------- nhạc nền xuyên suốt ---------- */
const au=new Audio();au.loop=true;au.preload='none';let want=true,nhip='',lv=0;const giu=new Set();
const nguon=()=>{if(!au.src)au.src='nhac.mp3'};
const ve=()=>{const p=!au.paused;$('nhac').classList.toggle('phat',p);$('nhac').setAttribute('aria-label',p?'Tắt nhạc':'Bật nhạc');$('nhac').setAttribute('aria-pressed',p)};
const hat=()=>{if(!want||giu.size||!au.paused)return;nguon();const p=au.play();p&&p.catch(()=>ve())};
const im=k=>{giu.add(k);au.pause()},thoi=k=>{giu.delete(k);hat()};
au.onplay=au.onpause=ve;
au.onerror=()=>{if(au.src.startsWith('blob:')){au.src='nhac.mp3';hat()}};
// tải trọn bài để tua tới đúng nhịp; máy nào cho tự phát thì phát luôn, không thì đợi chạm đầu tiên
fetch('nhac.mp3').then(r=>r.ok?r.blob():Promise.reject()).then(b=>{if(!au.src){au.preload='auto';au.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))}hat()}).catch(()=>{});
import('./nhip.js').then(m=>nhip=m.default).catch(()=>{});
for(const e of['click','touchend','keydown'])addEventListener(e,v=>{if(!v.target.closest?.('#nhac'))hat()},{passive:true});
$('nhac').onclick=()=>{if(au.paused){want=true;giu.delete('v');hat()}else{want=false;au.pause()}};
document.addEventListener('visibilitychange',()=>document.hidden?im('an'):thoi('an'));
Album.onVideo=x=>x?im('v'):thoi('v');
const beat=()=>{const v=au.paused?0:+(nhip[au.currentTime*20|0]||0)/9;return lv=Math.max(v,lv*.88)};
let mo=0;const tua=(t,nhanh)=>{nguon();clearInterval(mo);let v=1;const nhay=()=>{try{au.currentTime=t}catch{}au.volume=1};if(au.paused||nhanh)return nhay();mo=setInterval(()=>{v-=.12;if(v>0)au.volume=v;else{clearInterval(mo);nhay()}},34)};
{const vach=[...$('nhac').querySelectorAll('i')];if(!calm)setInterval(()=>{if(au.paused||document.hidden)return;const b=beat();vach.forEach((v,i)=>v.style.transform=`scaleY(${.22+.78*Math.min(1,b*(1-i%2*.35)+Math.abs(Math.sin(au.currentTime*(5+i*1.7)))*.35)})`)},70)}
// tiếng phù và tiếng chuông nhỏ
let ac=null;const keu=f=>{if(!want)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();f(ac,ac.currentTime)}catch{}};
const phu=()=>keu((a,t)=>{const n=a.createBuffer(1,a.sampleRate*.35,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=n;f.type='bandpass';f.frequency.value=900;g.gain.value=.5;s.connect(f).connect(g).connect(a.destination);s.start(t)});
const chuong=(...m)=>keu((a,t)=>m.forEach((k,i)=>{const o=a.createOscillator(),g=a.createGain(),s=t+i*.09;o.frequency.value=440*2**((k-69)/12);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.09,s+.01);g.gain.exponentialRampToValueAtTime(.0004,s+.9);o.connect(g).connect(a.destination);o.start(s);o.stop(s+1)}));
const rung=p=>{try{navigator.vibrate?.(p)}catch{}};

/* ---------- vẽ sẵn bản 2D, dùng khi máy không chạy được 3D ---------- */
$('flags').innerHTML='<path d="M0 8Q250 62 500 24T1000 8" fill="none" stroke="#8f0f33" stroke-width="3"/>'+[...Array(16)].map((_,i)=>{const x=20+i*62,t=(x+20)/500,u=t<1?t:t-1,y=t<1?8*(1-u)**2+124*u*(1-u)+24*u*u:24*(1-u)**2+(-28)*u*(1-u)+8*u*u;return`<path d="M${x} ${y-2}h42l-21 48Z" fill="${['#d41c46','#fff8ee','#ffd75e','#ff7a9a'][i%4]}"/>`}).join('');
const drip=(x,y,w,n,ry)=>{let d=`M${x} ${y}`;const s=w/n;for(let i=0;i<n;i++){const a=x+i*s,m=(a+s/2-x)/w*2-1,b=y+ry*Math.sqrt(1-m*m),l=[34,18,44,24,38,16][i%6];d+=`L${a} ${b}V${b+l}a${s/2} ${s/2} 0 0 0 ${s} 0V${b}`}return d+`L${x+w} ${y}Z`};
$('d1').setAttribute('d',drip(90,300,480,12,30));$('d2').setAttribute('d',drip(165,178,330,9,22));
$('berries').innerHTML=[[122,292],[538,292],[178,316],[482,316]].map(([x,y])=>`<use href="#sb" x="${x}" y="${y}"/>`).join('');
$('candles').innerHTML=[186,258,330,402,474].map((x,i)=>{const y=[176,186,190,186,176][i],c=['#ffd75e','#d41c46','#fff','#d41c46','#ffd75e'][i];return`<g class="c" role="button" tabindex="0" aria-label="Thổi nến ${i+1}"><rect class="hit" x="${x-35}" y="22" width="70" height="${y-14}" rx="16" fill="transparent"/><circle class="glow" cx="${x}" cy="62" r="50" fill="url(#g4)"/><rect x="${x-8}" y="92" width="16" height="${y-92}" rx="4" fill="${c}"/><path d="M${x+3} 92h5v${y-92}h-5Z" fill="#8f0f33" opacity=".22"/><path d="M${x-8} 112l16-10v10l-16 10Zm0 28l16-10v10l-16 10Z" fill="${c=='#fff'?'#ff8fab':'#fff'}"/><path d="M${x} 93v-12" stroke="#4a0a1e" stroke-width="3"/><g class="flame"><path d="M${x} 34c15 20 16 30 12 40-4 10-20 10-24 0-4-10-3-20 12-40Z" fill="#ff9226"/><path d="M${x} 54c7 10 8 14 6 20-2 6-10 6-12 0-2-6-1-10 6-20Z" fill="#fff3b8"/></g><path class="smoke" d="M${x} 78q-10-12 0-22t0-22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`}).join('');

/* ---------- chuyển cảnh ---------- */
let gl=null,timers=[];const later=(f,t)=>timers.push(setTimeout(f,calm?Math.min(t,300):t));
const cs=[...document.querySelectorAll('.c')],scs=[...document.querySelectorAll('.sc')];
const at=()=>scs.findIndex(x=>x.classList.contains('on')),dang=()=>$('show').hidden?'':scs[at()].id;
$('buoc').innerHTML=scs.map(()=>'<i></i>').join('');
function to(i){timers.forEach(clearTimeout);timers=[];tatMic();scs.forEach((x,k)=>{x.classList.toggle('on',k==i);x.inert=k!=i;$('buoc').children[k].className=k<=i?'qua':''});scs[i].scrollTop=0;gl?.go(scs[i].id);ENTER[scs[i].id]?.()}
const light=()=>{$('dim').style.opacity=.1+.18*cs.filter(c=>!c.classList.contains('off')).length};
const goBtn=s=>$(s).querySelector('.go');
const ENTER={
's-date'(){const n=$('nums'),cao=n.children[0].offsetHeight||90;goBtn('s-date').disabled=false;n.style.transition='none';n.style.transform='none';$('s-date').classList.remove('bay');n.children[26].classList.remove('hit');n.offsetHeight;n.style.transition='';later(()=>n.style.transform=`translateY(${-26*cao}px)`,500);later(()=>n.children[26].classList.add('hit'),3500)},
's-cake'(){cs.forEach(c=>c.classList.remove('off'));light();$('hint').style.visibility=$('thoi').style.visibility='';$('hint').textContent='Ước một điều, rồi chạm vào từng ngọn nến để thổi.';$('wish').textContent='Có một món quà nhỏ dành cho em'},
's-heart'(){if(au.currentTime<TINH-1||au.currentTime>TINH+25)tua(TINH)},
's-letter'(){$('s-letter').classList.remove('mo');$('env').disabled=false;$('txt').replaceChildren();$('txt').onclick=null},
's-star'(){$('st').textContent='Biến điều ước thành sao băng';$('sp').textContent='Nghĩ thầm một điều, rồi thả nó lên trời.';$('star').hidden=false;goBtn('s-star').hidden=true}};

/* thổi nến */
const con=()=>cs.filter(c=>!c.classList.contains('off'));
const blow=g=>{if(!g||g.classList.contains('off')||dang()!='s-cake')return;g.classList.add('off');light();gl?.blow(cs.indexOf(g));phu();rung(25);const n=con().length;
 $('wish').textContent=n?`Còn ${n} ngọn nữa thôi`:'Điều ước bay đi rồi';if(n)return;
 $('hint').style.visibility=$('thoi').style.visibility='hidden';tatMic();im('nen');
 later(()=>{tua(DROP,true);thoi('nen');gl?gl.party():pop();rung([40,60,40,60,120])},650);later(()=>to(2),gl?5600:3400)};
cs.forEach(g=>{g.onclick=()=>blow(g);g.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();blow(g)}}});
$('hetnen').onclick=()=>con().forEach((g,i)=>later(()=>blow(g),i*190));
// thổi thật vào micro: chỉ nghe tại chỗ để đo độ mạnh của hơi, không ghi lại gì
let mic=null;function tatMic(){if(!mic)return;const m=mic;mic=null;clearInterval(m.t);m.s?.getTracks().forEach(x=>x.stop());m.a?.close();$('mic').disabled=false;thoi('mic')}
if(self===top&&isSecureContext&&navigator.mediaDevices?.getUserMedia){$('mic').hidden=false;$('mic').onclick=async()=>{const m=mic={};$('mic').disabled=true;im('mic');try{
 m.s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(mic!=m){m.s.getTracks().forEach(x=>x.stop());return}
 m.a=new(window.AudioContext||window.webkitAudioContext)();await m.a.resume();const n=m.a.createAnalyser(),d=new Float32Array(1024);n.fftSize=1024;m.a.createMediaStreamSource(m.s).connect(n);let tu=0,nen=.015,v=0;const t0=performance.now();
 $('hint').textContent='Đưa máy lại gần rồi thổi phù một cái!';
 m.t=setInterval(()=>{n.getFloatTimeDomainData(d);let s=0;for(const x of d)s+=x*x;s=Math.sqrt(s/d.length);const n0=performance.now();if(v++<6)nen=Math.max(nen,Math.min(s,.03));if(s<Math.max(.065,nen*2.2))tu=0;else if(!tu)tu=n0;else if(n0-tu>140){tu=n0;blow(con()[0])}if(n0-t0>25000){tatMic();$('hint').textContent='Chưa nghe thấy gì, em chạm vào nến cũng được nhé.'}},50)
 }catch{if(mic==m)tatMic();$('hint').textContent='Không mở được micro, em chạm vào nến nhé.'}}}

$('nums').innerHTML=[...Array(31)].map((_,i)=>`<b>${i+1}</b>`).join('');
const seal='<svg viewBox="-34 -36 68 74" aria-hidden="true"><use href="#sb"/></svg>';$('dau').innerHTML=seal;
function tags(){$('tags').innerHTML=WISHES.map((w,i)=>`<button aria-label="Mở điều ước ${i+1}"><span class="lat2"><span class="f">${seal}</span><span class="b">${w}</span></span></button>`).join('');const go=goBtn('s-tags');go.hidden=true;
 [...$('tags').children].forEach((b,i)=>b.onclick=()=>{if(b.classList.contains('open'))return;b.setAttribute('aria-label',WISHES[i]);b.classList.add('open');gl?.wish(i);chuong(72+i*2,76+i*2,79+i*2);rung(20);go.hidden=false})}
tags();
let k=0;$('heart').innerHTML='011011011111111111111011111000111000001000'.split('').map((c,i)=>{if(c=='0')return'<i class="x"></i>';const n=k++*7%20;return`<i style="background-position:${n%5*25}% ${Math.floor(n/5)*100/3}%;transition-delay:${i*45}ms"></i>`}).join('');

/* băng ảnh cong 3D */
const reel=$('reel');reel.innerHTML=REEL.map(([f,c])=>`<figure><button class="cf" data-anh="${f}" aria-label="Xem to: ${c}"><img src="${f}.jpg" alt="${c}" loading="lazy"><span>${c}</span></button></figure>`).join('');
let rq=0;const cong=()=>{rq=0;const w=reel.children[0].offsetWidth+16,x=reel.scrollLeft/w;[...reel.children].forEach((f,i)=>{const d=Math.max(-3,Math.min(3,i-x)),a=Math.min(1,Math.abs(d));f.style.zIndex=20-Math.round(Math.abs(d)*4);f.firstElementChild.style.transform=calm?'':`perspective(900px) translateX(${-d*27}%) translateZ(${-a*120-Math.abs(d)*30}px) rotateY(${-Math.sign(d)*a*42}deg)`;f.firstElementChild.style.filter=`brightness(${1-a*.42})`})};
reel.addEventListener('scroll',()=>{rq||=requestAnimationFrame(cong)},{passive:true});addEventListener('resize',cong);cong();
const slide=d=>{const w=reel.children[0].offsetWidth+16;reel.scrollTo({left:(Math.round(reel.scrollLeft/w)+d)*w,behavior:calm?'auto':'smooth'})};
$('prev').onclick=()=>slide(-1);$('next').onclick=()=>slide(1);reel.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();slide(d)}};

/* mở phong thư rồi viết từng chữ */
$('env').onclick=()=>{$('env').disabled=true;$('s-letter').classList.add('mo');chuong(67,71,74,79);const t=$('txt');let i=calm?LETTER.length:0;const rest=document.createElement('span');
 const step=()=>{rest.textContent=LETTER.slice(i);t.replaceChildren(LETTER.slice(0,i),rest);if(i<LETTER.length){i++;timers.push(setTimeout(step,30))}};
 rest.textContent=LETTER;t.replaceChildren(rest);t.onclick=()=>i=LETTER.length;later(step,1500)};

/* sao băng, pháo hoa */
$('petals').innerHTML=calm?'':[...Array(12)].map((_,i)=>`<i style="left:${i*8.7-4}%;animation-duration:${9+i*5%8}s;animation-delay:-${i*2.3}s;opacity:${.35+i%3*.2}"></i>`).join('');
$('s-star').insertAdjacentHTML('afterbegin',[...Array(46)].map((_,i)=>`<i class="dot" style="left:${i*37.7%100}%;top:${i*23.3%88}%;opacity:${.3+i%4*.2}"></i>`).join(''));
$('star').onclick=()=>{$('star').hidden=true;$('st').textContent='Vút!';$('sp').textContent='';const s=gl?NO-LEN:2.3;tua(LEN,true);
 if(gl)gl.launch(s).then(()=>{if(dang()=='s-star')rung([80,60,160])});else for(let i=0;i<4&&!calm;i++){const m=document.createElement('i');m.className='meteor';m.style.animationDelay=i*.28+'s';m.style.marginTop=i*52-60+'px';m.style.marginLeft=-i*70+'px';m.onanimationend=()=>m.remove();$('s-star').append(m)}
 later(()=>{$('st').textContent='Bầu trời giữ hộ em rồi nhé';$('sp').textContent='Còn anh thì giữ em.';goBtn('s-star').hidden=false},s*1000+(gl?1500:0))};

/* ---------- vào album, xem lại ---------- */
function album(){timers.forEach(clearTimeout);timers=[];tatMic();$('show').hidden=true;$('main').inert=false;document.body.classList.remove('night');scrollTo(0,0);xoay()}
document.querySelectorAll('.go').forEach(b=>b.onclick=async()=>{const i=at();if(i==scs.length-1){album();pop();return}
 if(i==0){b.disabled=true;chuong(72,76,79,84);rung(30);if(gl){$('s-date').classList.add('bay');await gl.openGift();if(dang()!='s-date')return}}to(i+1)});
$('skip').onclick=album;
$('replay').onclick=()=>{tags();$('show').hidden=false;$('main').inert=true;document.body.classList.add('night');tua(0);if(gl){gl.pause();$('show').prepend(cv3);gl.size();gl.play()}to(0)};

/* ---------- 3D ---------- */
const cv3=$('c3');let thay=false;
const co3d=()=>{try{return!!document.createElement('canvas').getContext('webgl2')}catch{return false}};
const bo3d=()=>{gl=null;root.classList.remove('gl','gl-ok');$('choi').hidden=true;if(!$('show').hidden)ENTER[dang()]?.()};
// trong album, cùng khung 3D đó chuyển sang mục "Xoay thử đi em" và chỉ chạy khi đang thấy
function xoay(){if(!gl)return;gl.pause();$('choi').hidden=false;$('mount').append(cv3);gl.size();gl.go('choi',true);if(thay)gl.play()}
if('IntersectionObserver'in window)new IntersectionObserver(e=>{thay=e.at(-1).isIntersecting;if(gl&&$('show').hidden)thay?gl.play():gl.pause()},{rootMargin:'80px'}).observe($('mount'));
$('kieu').innerHTML=[['heart','Trái tim'],['sphere','Quả cầu'],['helix','Xoắn ốc']].map(([a,b],i)=>`<button class="alt" data-k="${a}" aria-pressed="${!i}">${b}</button>`).join('');
$('kieu').onclick=e=>{const b=e.target.closest('button');if(!b||!gl)return;gl.arrange(b.dataset.k);chuong(76,83);[...$('kieu').children].forEach(x=>x.setAttribute('aria-pressed',x==b))};
const oDau=id=>{if(id=='choi')return{x:0,y:0,w:$('mount').clientWidth,h:$('mount').clientHeight};const s=$(id),e=s?.querySelector('.v3')||(id=='s-heart'?$('heart'):null);if(!e)return null;const a=e.getBoundingClientRect(),b=$('show').getBoundingClientRect();return{x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}};
if(co3d()){root.classList.add('gl');import('./canh-3d.js').then(m=>m.start({canvas:cv3,calm,atlas:'trai-tim.jpg',names:TRONG_TIM,rectOf:oDau,beat,onGift:()=>goBtn('s-date').click(),onCandle:i=>blow(cs[i]),onPhoto:n=>Album.open(n),onLost:bo3d})).then(a=>{gl=a;a.listen($('show'));a.listen($('mount'));root.classList.add('gl-ok');if($('show').hidden)xoay();else{const i=dang();a.go(i,true);cs.forEach((c,k)=>c.classList.contains('off')&&a.blow(k));a.play()}window.__gl=a}).catch(e=>{console.warn('Không chạy được 3D, dùng bản 2D',e);bo3d()})}

/* ---------- pháo giấy 2D ---------- */
const cv=$('conf'),cx=cv.getContext('2d');let bits=[],raf=0;
function pop(){if(calm)return;const q=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*q;cv.height=H*q;cx.scale(q,q);for(let i=0;i<190;i++){const l=i%2;bits.push({x:l?0:W,y:H*.75,vx:(l?1:-1)*(2+Math.random()*W/75),vy:-8-Math.random()*13,r:Math.random()*6,s:6+Math.random()*8,h:i%7==0,c:['#d41c46','#fff8ee','#ffd75e','#8f0f33','#ff7a9a'][i%5]})}if(!raf)raf=requestAnimationFrame(tick)}
function tick(){cx.clearRect(0,0,innerWidth,innerHeight);bits=bits.filter(b=>b.y<innerHeight+20);for(const b of bits){b.vx*=.985;b.vy=Math.min(b.vy+.28,4);b.x+=b.vx;b.y+=b.vy;b.r+=.12;cx.save();cx.translate(b.x,b.y);cx.rotate(b.h?Math.sin(b.r)*.4:b.r);cx.fillStyle=b.c;if(b.h){const s=b.s*.8;cx.beginPath();cx.moveTo(0,s);cx.bezierCurveTo(-s*1.6,-s*.2,-s*.8,-s*1.3,0,-s*.4);cx.bezierCurveTo(s*.8,-s*1.3,s*1.6,-s*.2,0,s);cx.fill()}else{cx.scale(1,Math.cos(b.r*2));cx.fillRect(-b.s/2,-b.s/2,b.s,b.s*.6)}cx.restore()}raf=bits.length?requestAnimationFrame(tick):0}
$('again').onclick=()=>{pop();chuong(72,76,79,84)};
ve();to(0);
}
