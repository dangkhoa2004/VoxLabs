/* Phần dùng chung cho trang chủ, trang đăng nhập và dashboard. Nạp trước mã riêng của từng trang. */

/* ---------- Giọng mẫu ---------- */
const VOICES=[
 {id:'theanh28-nu',name:'Thế Anh 28 Nữ',g:'Nữ',use:'Tin tức',desc:'Giọng nữ bản tin truyền thông rõ nét, hiện đại',viz:'ring'},
 {id:'adam-11labs-vi',name:'Adam Trầm Ấm',g:'Nam',use:'TikTok',desc:'Giọng nam trầm ấm, cuốn hút cho review và video ngắn',viz:'bars'},
 {id:'vf_3ccd84271188',name:'Tùng Đặng',g:'Nam',use:'Kể chuyện',desc:'Giọng nam truyền cảm, phù hợp kể chuyện và giáo dục',viz:'waves'},
 {id:'vf_0f0d6731f4f7',name:'Như Hà Nội',g:'Nữ',use:'Tin tức',desc:'Giọng nữ Hà Nội trong trẻo, chuẩn xác cho thuyết minh',viz:'tones'},
 {id:'vf_cb7086cb6f3e',name:'Mai',g:'Nữ',use:'Kể chuyện',desc:'Giọng nữ tự nhiên cho podcast, bài giảng và quảng cáo',viz:'dots'},
 {id:'vf_79a2ee0d8f2a',name:'Ninh Đôn',g:'Nam',use:'Hội thoại',desc:'Giọng nam trẻ trung, tự nhiên cho hội thoại và trợ lý',viz:'pair'},
 {id:'vf_5d654bb14423',name:'Triều Dương',g:'Nam',use:'Kể chuyện',desc:'Giọng nam miền Nam nhẹ nhàng, sâu lắng cho kể chuyện',viz:'ripple'},
 {id:'vf_a06b5289c7cc',name:'Trung Caha',g:'Nam',use:'Hội thoại',desc:'Giọng nam miền Bắc đĩnh đạc, rõ ràng cho bản tin',viz:'ticks'}
];
const HUE={ring:'#2f7bff',bars:'#f5803a',waves:'#2fb8a0',tones:'#ff7ab6',dots:'#e5a51e',pair:'#a98bff',ripple:'#4aa3e8',ticks:'#5cc46a'};
const eq=v=>{const s=[...v.id].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7);return`<span class="eq" style="color:${HUE[v.viz]}" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i style="height:${35+(s*(i+3)*7)%60}%"></i>`).join('')}</span>`};

/* ---------- Tiện ích ---------- */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const vn=n=>Math.round(n).toLocaleString('vi-VN');
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const icon=(n,c='size-5')=>`<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const still=matchMedia('(prefers-reduced-motion:reduce)');
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.remove('opacity-0','translate-y-6');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.add('opacity-0','translate-y-6'),4200)}
const DEMO='Bản xem trước giao diện: hiệu ứng chạy thử, chưa nối âm thanh.';

/* Điểm nối backend: nghe sự kiện này để phát mẫu giọng hoặc gọi API tạo giọng.
   document.addEventListener('vox:play', e => e.detail)  // {type:'preview'|'generate', voice, text, speed} */
function emit(detail){return document.dispatchEvent(new CustomEvent('vox:play',{detail,cancelable:true}))}

/* ---------- Thanh điệu tiếng Việt ---------- */
const TONE={ngang:[[0,.5],[1,.5]],huyen:[[0,.42],[1,.12]],sac:[[0,.48],[.4,.55],[1,.95]],hoi:[[0,.45],[.5,.1],[1,.42]],nga:[[0,.5],[.42,.3],[.56,.52],[1,.98]],nang:[[0,.42],[.62,.05]]};
/* nội suy trơn giữa các mốc cao độ */
function pitch(p,u){let i=0;while(i<p.length-2&&u>p[i+1][0])i++;const k=j=>{const a=p[Math.max(0,j-1)],b=p[Math.min(p.length-1,j+1)],e=p[j];return j===0||j===p.length-1?(b[1]-a[1])/(b[0]-a[0])*.6:(e[1]-a[1])*(b[1]-e[1])<=0?0:(b[1]-a[1])/(b[0]-a[0])},[x0,y0]=p[i],[x1,y1]=p[i+1],h=x1-x0,s=Math.min(1,(u-x0)/h),s2=s*s,s3=s2*s;return(2*s3-3*s2+1)*y0+(s3-2*s2+s)*h*k(i)+(3*s2-2*s3)*y1+(s3-s2)*h*k(i+1)}
function toneOf(w){const d=w.normalize('NFD');return d.includes('\u0301')?'sac':d.includes('\u0300')?'huyen':d.includes('\u0309')?'hoi':d.includes('\u0303')?'nga':d.includes('\u0323')?'nang':'ngang'}
const words=t=>t.replace(/\[[^\]]*\]|\(\(=\d+\)\)/g,' ').match(/[\p{L}\p{M}\d]+/gu)||[];
function fit(c){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,r.width,r.height);return[x,r.width,r.height]}
function drawTones(c,list,cell,prog,size=13){
 const[x,w,h]=fit(c);if(!w)return;const n=Math.max(1,Math.floor(w/cell)),head=Math.min(list.length,Math.max(1,Math.ceil(prog*list.length)));
 const from=prog<1?Math.max(0,Math.min(head-Math.ceil(n*.6),list.length-n)):Math.max(0,list.length-n);
 const show=list.slice(from,from+n),x0=list.length<n&&c.id==='heroTone'?(w-show.length*cell)/2:0,top=8,H=h-size-20;
 x.textAlign='center';x.font=`500 ${size}px "Be Vietnam Pro",sans-serif`;x.lineCap=x.lineJoin='round';
 show.forEach((s,i)=>{const X=x0+i*cell,p=Math.max(0,Math.min(1,prog*list.length-(i+from)));
  const pts=TONE[toneOf(s)],pad=cell*.16,W=cell-pad*2;
  const path=lim=>{x.beginPath();const end=Math.min(lim,pts.at(-1)[0]);for(let k=0;k<=18;k++){const u=end*k/18;x.lineTo(X+pad+u*W,top+(1-pitch(pts,u))*H)}x.stroke()};
  x.lineWidth=cell>70?5:3;x.strokeStyle=css('--c-line');path(1);
  if(p>0){x.strokeStyle=css('--c-tone');path(p)}
  x.fillStyle=p>0?css('--c-ink2'):css('--c-ink3');x.fillText(s.length>9?s.slice(0,8)+'…':s,X+cell/2,h-6,cell-2)})}
function sweep(ms,draw,end){if(still.matches){draw(1);end&&end();return()=>{}}let t0,on=true;const f=t=>{if(!on)return;t0??=t;const p=Math.min(1,(t-t0)/ms);draw(p);p<1?requestAnimationFrame(f):end&&end()};requestAnimationFrame(f);return()=>{on=false}}

/* câu chữ lớn, mỗi chữ có đường ngữ điệu bên dưới */
const toneTag=w=>{const p=TONE[toneOf(w)],e=p.at(-1)[0];let d='';for(let k=0;k<=16;k++){const u=e*k/16;d+=(k?'L':'M')+(u*100).toFixed(1)+' '+((1-pitch(p,u))*36+2).toFixed(1)}return`<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`};
function say(el,text,draw=true){el.classList.add('say');el.classList.remove('draw');el.innerHTML=text.trim().split(/\s+/).map((w,i)=>`<span style="--i:${i}">${esc(w)}${toneTag(w)}</span>`).join(' ');if(draw){el.offsetWidth;el.classList.add('draw')}}

/* ---------- Hình ảnh cho từng giọng ---------- */
const TAU=Math.PI*2,n1=(a,t)=>Math.sin(a*1.7+t*2.1)*.5+Math.sin(a*3.1-t*1.3)*.3+Math.sin(a*.7+t*3.7)*.2;
const VIZ={
 ring(x,w,h,t,a){const r=Math.min(w,h)*.22,g=x.createConicGradient(t*.8,w/2,h/2);['#7c5cff','#2f7bff','#29c5f6','#7c5cff'].forEach((c,i)=>g.addColorStop(i/3,c));x.strokeStyle=g;[[34,.18],[22,.4],[12,1]].forEach(([l,o])=>{x.globalAlpha=o;x.lineWidth=l*(1+a*.5);x.beginPath();for(let i=0;i<=120;i++){const k=i/120*TAU,R=r+n1(Math.cos(k)*2+Math.sin(k),t)*a*16;x.lineTo(w/2+Math.cos(k)*R,h/2+Math.sin(k)*R)}x.closePath();x.stroke()});x.globalAlpha=1},
 bars(x,w,h,t,a){const n=23,W=Math.min(w*.72,340),s=W/n;for(let i=0;i<n;i++){const e=Math.sin(i/(n-1)*Math.PI),H=10+e*h*(.1+.3*a)*(.45+Math.abs(n1(i*.8,t*1.6)));x.fillStyle=`hsl(${14+i*1.4} 90% ${56+e*8}%)`;x.beginPath();x.roundRect((w-W)/2+i*s+s*.2,h/2-H/2,s*.6,H,s*.3);x.fill()}},
 waves(x,w,h,t,a){for(let l=0;l<9;l++){x.strokeStyle=`hsl(${168+l*7} 65% 55% / ${.25+l*.08})`;x.lineWidth=2;x.beginPath();for(let i=0;i<=80;i++){const u=i/80,e=Math.sin(u*Math.PI)**2;x.lineTo(w*(.1+.8*u),h*.5+(l-4)*7+Math.sin(u*9+t*1.4+l*.35)*e*h*(.05+.15*a))}x.stroke()}},
 tones(x,w,h,t,a,ink){const k=Object.keys(TONE),W=Math.min(w*.8,390),c=W/6,H=h*.24,p=(t*.9)%7;x.lineCap=x.lineJoin='round';k.forEach((n,i)=>{const X=(w-W)/2+i*c+c*.18,on=a>.6?Math.max(0,1-Math.abs(p-i-.5)):.55;x.lineWidth=6;x.strokeStyle=ink;x.globalAlpha=.14;const d=()=>{x.beginPath();const e=TONE[n].at(-1)[0];for(let q=0;q<=18;q++){const u=e*q/18;x.lineTo(X+u*c*.64,h/2+H/2-pitch(TONE[n],u)*H)}x.stroke()};d();x.strokeStyle='#ff7ab6';x.globalAlpha=.25+on*.75;d()});x.globalAlpha=1;x.fillStyle=ink;x.globalAlpha=.65;x.textAlign='center';x.font='500 13px "Be Vietnam Pro",sans-serif';['ngang','huyền','sắc','hỏi','ngã','nặng'].forEach((s,i)=>x.fillText(s,(w-W)/2+i*c+c/2,h/2+H/2+34));x.globalAlpha=1},
 dots(x,w,h,t,a){const n=19,m=13,s=Math.min(w*.7/n,17);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const dx=i-(n-1)/2,dy=j-(m-1)/2,d=Math.hypot(dx,dy*1.3),v=Math.max(0,Math.sin(d*.75-t*3)*(.35+a*.65)+.25)*Math.max(0,1-d/11);x.fillStyle=`hsl(${42-d*2} 95% 60% / ${.14+v})`;x.beginPath();x.arc(w/2+dx*s,h/2+dy*s,1.6+v*s*.34,0,TAU);x.fill()}},
 pair(x,w,h,t,a){const r=Math.min(w,h)*.14;x.globalCompositeOperation='source-over';[['#5aa8ff',-1],['#c58bff',1]].forEach(([c,s])=>{const X=w/2+s*r*(.95-a*.2*Math.sin(t*2)),R=r*(1+a*.25*Math.max(0,Math.sin(t*3+(s>0?Math.PI:0)))),Y=h/2+Math.sin(t*1.5+s)*6;const g=x.createRadialGradient(X-R*.3,Y-R*.35,R*.1,X,Y,R*1.35);g.addColorStop(0,'#fff');g.addColorStop(.35,c);g.addColorStop(.72,c+'aa');g.addColorStop(1,c+'00');x.fillStyle=g;x.beginPath();x.arc(X,Y,R*1.35,0,TAU);x.fill()})},
 ripple(x,w,h,t,a){const M=Math.min(w,h)*.4;for(let i=0;i<8;i++){const p=((i/8+t*(.05+a*.13))%1);x.strokeStyle=`hsl(${205+p*50} 85% 62% / ${(1-p)*.9})`;x.lineWidth=1.5+(1-p)*3;x.beginPath();x.ellipse(w/2,h/2,M*p*1.25,M*p*.8,0,0,TAU);x.stroke()}},
 ticks(x,w,h,t,a){const n=72,r=Math.min(w,h)*.17;x.lineCap='round';x.lineWidth=3;for(let i=0;i<n;i++){const k=i/n*TAU-Math.PI/2,l=8+Math.abs(n1(Math.cos(k)*3+Math.sin(k)*2,t*1.4))*(18+a*52);x.strokeStyle=`hsl(${130+Math.sin(k)*25} 55% 58%)`;x.beginPath();x.moveTo(w/2+Math.cos(k)*r,h/2+Math.sin(k)*r);x.lineTo(w/2+Math.cos(k)*(r+l),h/2+Math.sin(k)*(r+l));x.stroke()}},
 curtain(x,w,h,t){const s=11,n=Math.ceil(w/s),col=['#7c5cff','#29c5f6','#f56138','#ff7ab6','#4cc38a'];for(let i=0;i<n;i++){const u=i/n,e=.12+.88*Math.abs(u-.5)*2,H=h*(.25+.75*Math.abs(n1(i*.16,t*.35)))*e,c=col[Math.floor((u*5+Math.sin(i*.5)*.5+5)%5)],g=x.createLinearGradient(0,h/2-H/2,0,h/2+H/2);g.addColorStop(0,c+'00');g.addColorStop(.5,c);g.addColorStop(1,c+'00');x.globalAlpha=.75*e;x.fillStyle=g;x.fillRect(i*s,h/2-H/2,s-3,H)}x.globalAlpha=1}
};
const live=new Map(),seen=new IntersectionObserver(es=>es.forEach(e=>{const o=live.get(e.target);if(o){o.on=e.isIntersecting;if(o.on)paint(e.target,o,o.t)}}));
function paint(c,o,t){const[x,w,h]=fit(c);if(w)VIZ[o.name](x,w,h,t,o.a,css('--c-ink'))}
function watch(c){live.set(c,{name:c.dataset.viz,on:false,a:.3,goal:.3,t:live.size*2+1});seen.observe(c)}
let last=0;(function loop(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!still.matches&&!document.documentElement.dataset.vt)live.forEach((o,c)=>{if(!o.on)return;o.a+=(o.goal-o.a)*.08;o.t+=dt*(.5+o.a);paint(c,o,o.t)});requestAnimationFrame(loop)})(0);

/* ---------- Chuyển động ---------- */
/* phông chữ sẵn sàng, chờ tối đa 1 giây */
const fontsIn=Promise.race([document.fonts?.ready,new Promise(r=>setTimeout(r,1000))]);
const EASE='cubic-bezier(.16,1,.3,1)',seenOnce=new WeakMap();
const io=new IntersectionObserver(es=>{let k=0;es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);seenOnce.get(e.target)?.(k++)})},{threshold:.12});
/* chờ phần tử vào khung nhìn rồi chạy fn(thứ tự trong lượt) */
function onSee(el,fn){seenOnce.set(el,fn);io.observe(el)}
function enter(list,gap=70,fn){if(still.matches)return;list.forEach(el=>{el.style.opacity=0;onSee(el,k=>{el.style.opacity='';el.animate([{opacity:0,transform:'translateY(56px) scale(.95)'},{opacity:1,transform:'none'}],{duration:900,delay:k*gap,easing:EASE,fill:'backwards'});fn&&fn(el)})})}
/* mỗi chữ trong tiêu đề đi vào theo đúng hướng thanh điệu của nó */
const MOVE={ngang:['-.45em 0'],huyen:['-.2em -.4em'],sac:['-.2em .6em'],hoi:['0 -.35em','0 .16em'],nga:['-.1em .5em','0 -.12em'],nang:['0 -.6em','0 .07em']};
function split(h){if($('.tw',h))return;[...h.childNodes].forEach(n=>{if(n.nodeType!==3)return;const f=document.createDocumentFragment();n.data.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w))return f.append(' ');const s=document.createElement('span');s.className='tw';s.textContent=w;f.append(s)});n.replaceWith(f)})}
function speak(h,gap=70){h.style.opacity='';if(still.matches)return;split(h);$$('.tw',h).forEach((s,i)=>{const m=MOVE[toneOf(s.textContent)].map(v=>`translate(${v.split(' ').join(',')})`);
 s.animate([{opacity:0,transform:m[0]},...(m[1]?[{opacity:1,transform:m[1],offset:.45}]:[]),{opacity:1,transform:'none'}],{duration:m[1]?1000:850,delay:i*gap,easing:m[1]?'ease-out':EASE,fill:'backwards'})})}
/* nền tab trượt theo mục đang chọn */
function glide(box,cls){box.classList.add('glide');const i=document.createElement('i');i.className='thumb '+cls;i.setAttribute('aria-hidden','true');box.prepend(i);
 const move=()=>{const b=$('[aria-selected=true],[aria-pressed=true]',box);if(b){i.style.width=b.offsetWidth+'px';i.style.height=b.offsetHeight+'px';i.style.translate=`${b.offsetLeft}px ${b.offsetTop}px`}};
 new MutationObserver(move).observe(box,{subtree:true,attributes:true,attributeFilter:['aria-selected','aria-pressed']});const ro=new ResizeObserver(move);ro.observe(box);$$('button',box).forEach(b=>ro.observe(b));move()}

/* ---------- Đổi giao diện sáng, tối ---------- */
/* ánh sáng lan ra từ điểm (x,y); el là vật nằm trên lớp sáng, ví dụ bóng đèn */
const root=document.documentElement;
function flipTheme(x,y,after,el){if(root.dataset.vt)return;const n=root.dataset.theme==='dark'?'light':'dark';
 const set=()=>{root.classList.add('no-fade');root.dataset.theme=n;after?.();window.redraw?.();setTimeout(()=>root.classList.remove('no-fade'),80)};
 try{localStorage.setItem('vox_theme',n)}catch{}
 if(still.matches||!document.startViewTransition)return set();
 root.style.setProperty('--lx',x+'px');root.style.setProperty('--ly',y+'px');root.style.setProperty('--rmax',Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+180+'px');
 root.dataset.vt=n;if(el){el.style.viewTransitionName='lamp';el.classList.add('pop')}
 const vt=document.startViewTransition(set);vt.ready.catch(()=>{});vt.finished.finally(()=>{delete root.dataset.vt;if(el)el.style.viewTransitionName=''})}

/* ---------- Menu thả xuống ---------- */
function closeMenus(x){$$('[data-menu]').forEach(m=>{if(m!==x){$('[data-panel]',m).hidden=true;$('button',m).setAttribute('aria-expanded','false')}})}
function openMenu(m,to){closeMenus(m);const p=$('[data-panel]',m);p.hidden=false;p.style.top=p.style.bottom='';
 /* không đủ chỗ phía trên thì mở xuống dưới */
 if(p.classList.contains('bottom-13')&&m.getBoundingClientRect().top-p.offsetHeight<84){p.style.bottom='auto';p.style.top='52px'}
 /* data-auto: mở lên trên khi phía dưới hết chỗ */
 if('auto'in p.dataset){const q=m.getBoundingClientRect(),h=p.offsetHeight+8,up=q.bottom+h>innerHeight-(innerWidth<1024?70:8)&&q.top>h;p.style.top=up?'auto':'calc(100% + 8px)';p.style.bottom=up?'calc(100% + 8px)':'auto'}
 $('button',m).setAttribute('aria-expanded','true');
 const it=$$('[data-item]:not([hidden])',p),cur=$('[aria-selected=true]',p);if(cur)p.scrollTop=cur.offsetTop-p.clientHeight/2+cur.offsetHeight/2;if(to!=null)(cur||it.at(to)).focus({preventScroll:true})}
const canHover=matchMedia('(hover:hover) and (pointer:fine)');
function initMenus(box=document){$$('[data-menu]',box).forEach(m=>{const b=$('button',m),p=$('[data-panel]',m);let t;
 b.onclick=e=>{const hov='hover'in m.dataset&&canHover.matches&&e.detail>0;p.hidden||hov?openMenu(m,e.detail===0?0:null):closeMenus()};
 if('hover'in m.dataset){m.onpointerenter=e=>{if(e.pointerType!=='mouse')return;clearTimeout(t);t=setTimeout(()=>p.hidden&&openMenu(m),60)};m.onpointerleave=e=>{if(e.pointerType!=='mouse')return;clearTimeout(t);t=setTimeout(()=>closeMenus(),220)}}
 m.onkeydown=e=>{const it=$$('[data-item]:not([hidden])',p);if(p.hidden){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();openMenu(m,e.key==='ArrowUp'?-1:0)}return}
  const cols=it.filter(x=>x.offsetTop===it[0].offsetTop).length,i=it.indexOf(document.activeElement),n=it.length,k={ArrowDown:i<0?0:i+cols,ArrowUp:i<0?n-1:i-cols,ArrowRight:cols>1?i+1:null,ArrowLeft:cols>1?i-1:null,Home:0,End:n-1}[e.key];
  if(k!=null){e.preventDefault();const el=it[(k+n)%n];el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}
  if(e.key==='Escape'){e.stopPropagation();closeMenus();b.focus()}if(e.key==='Tab')closeMenus()};
 /* nền sáng trượt theo mục đang trỏ */
 const l=p.matches('[data-list]')?p:$('[data-list]',p),h=document.createElement('i');h.className='hl';h.setAttribute('aria-hidden','true');l.prepend(h);
 const to=e=>{const a=e.target.closest('[data-item]');if(!a)return;if(h.style.opacity!=='1')h.style.transition='opacity .2s';h.style.translate=`${a.offsetLeft}px ${a.offsetTop}px`;h.style.width=a.offsetWidth+'px';h.style.height=a.offsetHeight+'px';h.offsetWidth;h.style.transition='';h.style.opacity=1;
};
 l.addEventListener('pointerover',to);l.addEventListener('focusin',to);l.addEventListener('pointerleave',()=>h.style.opacity=0)});}

/* ---------- Sóng trên nút ---------- */
const WAVY='button:not(#pull),a.pill,[data-item]',pools=new WeakMap();
function wave(b,x,y){if(still.matches||b.disabled)return;let w=pools.get(b);
 if(!w||!w.el.isConnected){const el=document.createElement('span');el.className='wave';el.setAttribute('aria-hidden','true');el.innerHTML='<i></i>';if(getComputedStyle(b).position==='static')b.style.position='relative';b.append(el);w={el};pools.set(b,w)}
 const q=w.el.getBoundingClientRect();x-=q.left;y-=q.top;
 const R=Math.max(44,Math.hypot(Math.max(x,q.width-x),Math.max(y,q.height-y))*1.25),ms=Math.min(1500,650+R*1.6);
 const i=w.el.firstChild;Object.assign(i.style,{width:2*R+'px',height:2*R+'px',left:x-R+'px',top:y-R+'px'});
  w.run?.cancel();w.run=i.animate([{transform:'scale(0)',opacity:.38},{transform:'scale(1)',opacity:0}],{duration:ms,easing:'cubic-bezier(.2,.6,.35,1)'})}
/* một lần rê vào = một sóng; phải rời nút rồi vào lại mới có sóng tiếp, cách nhau ít nhất 2 giây */
const WAVE_REST=2000,rested=new WeakMap();let over=null;
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const b=e.target.closest(WAVY);if(b===over)return;
 const redrawn=over&&!over.isConnected;over=b;if(!b||redrawn)return;
 const now=performance.now();if(now-(rested.get(b)??-1e9)<WAVE_REST)return;rested.set(b,now);wave(b,e.clientX,e.clientY)});
document.documentElement.addEventListener('pointerleave',()=>over=null);
/* cảm ứng không có hover nên sóng nổi lên khi chạm */
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;const b=e.target.closest(WAVY);if(b)wave(b,e.clientX,e.clientY)});
/* bỏ dấu để tìm kiếm */
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
