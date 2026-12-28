/* ---------- Bóng đèn kéo dây ---------- */
const lamp=$('#lamp'),pull=$('#pull');
function lampState(){const on=root.dataset.theme!=='dark';lamp.classList.toggle('on',on);pull.setAttribute('aria-label',on?'Kéo dây tắt đèn, chuyển sang giao diện tối':'Kéo dây bật đèn, chuyển sang giao diện sáng')}
const L={ax:0,t:0,b:{x:9,y:-14,vx:0,vy:0},p:{x:28,y:4,vx:0,vy:0},drag:null,peek:0,run:false,last:0};
const wide=()=>innerWidth>=1280,goalT=()=>performance.now()<L.peek||L.drag?(wide()&&scrollY<160?1:innerWidth<768?.2:.5):wide()&&scrollY<160?1:0;
const dims=()=>({len:16+104*L.t,s:1+.9*L.t,c:62+24*L.t});
function hang(s){const l=Math.hypot(L.b.x,L.b.y)||1,ux=L.b.x/l,uy=L.b.y/l;return{x:L.b.x+(uy*15+ux*4)*s,y:L.b.y+(-ux*15+uy*4)*s}}
function pullOn(o,a,len,k,c,dt){const dx=o.x-a.x,dy=o.y-a.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;if(d<=len)return 0;const v=o.vx*ux+o.vy*uy,f=k*(d-len)+c*v;o.vx-=f*ux*dt;o.vy-=f*uy*dt;return d-len}
function lampStep(dt){const g=goalT();L.t+=(g-L.t)*(1-Math.exp(-dt*5));const{len,s,c}=dims(),n=6,h=dt/n;
 for(let i=0;i<n;i++){const{b,p}=L;b.vy+=1900*h;pullOn(b,{x:0,y:0},len,900,16,h);const q=hang(s);
  if(L.drag){const dx=L.drag.x-q.x,dy=L.drag.y-q.y,d=Math.hypot(dx,dy)||1,m=d>c?c+90*(1-Math.exp(-(d-c)/90)):d;p.x=q.x+dx/d*m;p.y=q.y+dy/d*m;p.vx=p.vy=0;L.over=m-c;if(m>c){b.vx+=dx/d*(m-c)*260*h;b.vy+=dy/d*(m-c)*260*h}}
  else{p.vy+=1900*h;pullOn(p,q,c,700,12,h);const f=Math.exp(-2.4*h);p.vx*=f;p.vy*=f;p.x+=p.vx*h;p.y+=p.vy*h}
  const f=Math.exp(-1.9*h);b.vx*=f;b.vy*=f;b.x+=b.vx*h;b.y+=b.vy*h}}
function lampDraw(){const{s,c}=dims(),{b,p}=L,q=hang(s),X=60,d=Math.hypot(p.x-q.x,p.y-q.y),sag=Math.max(0,c-d)*.6;
 $('#cord').setAttribute('d',`M${X} -40L${X} 0L${X+b.x} ${b.y}`);
 $('#bulb').setAttribute('transform',`translate(${X+b.x} ${b.y}) rotate(${-Math.atan2(b.x,b.y)*57.3}) scale(${s})`);
 $('#chain').setAttribute('d',`M${X+q.x} ${q.y}Q${X+(q.x+p.x)/2} ${(q.y+p.y)/2+sag} ${X+p.x} ${p.y}`);
 $('#knob').setAttribute('cx',X+p.x);$('#knob').setAttribute('cy',p.y);
 const top=Math.min(b.y,p.y)-4;pull.style.transform=`translate(${X+(b.x+p.x)/2-24}px,${top}px)`;pull.style.height=Math.max(44,Math.max(p.y,b.y)+16-top)+'px';
 lamp.classList.toggle('ready',!!L.drag&&L.over>30)}
function lampRest(){L.t=goalT();const{len,s,c}=dims();L.b={x:0,y:len+2,vx:0,vy:0};const q=hang(s);L.p={x:q.x,y:q.y+c+2,vx:0,vy:0};lampDraw()}
function wake(){if(still.matches)return lampRest();if(L.run)return;L.run=true;L.last=performance.now();requestAnimationFrame(function f(now){const dt=Math.min(.033,Math.max(.001,(now-L.last)/1000));L.last=now;lampStep(dt);lampDraw();
 const e=Math.abs(L.b.vx)+Math.abs(L.b.vy)+Math.abs(L.p.vx)+Math.abs(L.p.vy);L.calm=e<3&&Math.abs(goalT()-L.t)<.004?(L.calm||0)+1:0;
 if(!L.drag&&performance.now()>L.peek&&L.calm>20){L.run=false;return}requestAnimationFrame(f)})}
function placeLamp(){const r=$('#lampSlot').getBoundingClientRect();L.ax=r.left+r.width/2;lamp.style.translate=`${L.ax-60}px 0`;wake()}
function flip(){const{s}=dims();lamp.classList.remove('pop');flipTheme(L.ax+L.b.x,L.b.y+22*s,lampState,lamp)}
let pulled=false;
pull.onpointerdown=e=>{if(e.button)return;pulled=false;L.from={x:e.clientX,y:e.clientY,px:L.p.x,py:L.p.y};pull.setPointerCapture(e.pointerId)};
pull.onpointermove=e=>{const f=L.from;if(!f)return;const dx=e.clientX-f.x,dy=e.clientY-f.y;if(!L.drag&&Math.hypot(dx,dy)<5)return;pulled=true;L.over??=0;L.drag={x:f.px+dx,y:f.py+dy};if(still.matches)L.over=dy;else wake()};
const letGo=ok=>{if(L.drag){const hit=ok&&L.over>30;L.drag=null;L.over=0;L.peek=performance.now()+1500;wake();if(hit)setTimeout(flip,70)}L.from=null};
pull.onpointerup=()=>letGo(true);pull.onpointercancel=()=>letGo(false);
/* bấm hoặc nhấn Enter: đèn tự giật dây rồi đổi */
pull.onclick=()=>{if(pulled){pulled=false;return}L.peek=performance.now()+1700;L.p.vy+=900;L.b.vx+=60;wake();setTimeout(flip,still.matches?0:170)};
let sy=scrollY;addEventListener('scroll',()=>{const d=scrollY-sy;sy=scrollY;const m=30+90*L.t;L.b.vx=Math.max(-m,Math.min(m,L.b.vx+d*.5));wake()},{passive:true});
addEventListener('resize',placeLamp);
