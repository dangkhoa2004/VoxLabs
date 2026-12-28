/* Trang quản trị VoxLabs: thống kê và quản lý user.
   Số liệu là mẫu, sinh cố định từ một hạt giống; chỉnh sửa của quản trị viên lưu trong localStorage (vox_admin).
   Nối backend: thay phần "Dữ liệu mẫu", và nghe sự kiện vox:admin {action, ids, data} (gọi preventDefault() để tự xử lý).
   Kiểm tra quyền ở đây chỉ để hiện đúng giao diện. Quyền thật phải do máy chủ kiểm tra ở từng yêu cầu. */
const me=store.get('vox_user',null),isAdmin=me?.role==='admin';
$('#gate').hidden=isAdmin;$('#app').hidden=!isAdmin;if(me)$('#who').textContent=me.email;

/* ---------- Dữ liệu mẫu ---------- */
const DAY=864e5,T0=new Date().setHours(0,0,0,0),SPAN=180;
let seed=20261228;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},any=a=>a[Math.floor(rnd()*a.length)],
 pickBy=l=>{let r=rnd()*l.reduce((a,x)=>a+x[1],0);for(const[v,w]of l)if((r-=w)<0)return v;return l[0][0]};
/* giá và Credit theo bảng giá tháng */
const PLAN={free:['Miễn phí',0,10000],starter:['Starter',49000,200000],basic:['Basic',99000,500000],creator:['Creator',169000,1000000],pro:['Pro',289000,2000000],business:['Business',649000,5000000]};
const STATUS={ok:['Đang hoạt động','bg-ok'],wait:['Chưa xác minh','bg-ink3'],lock:['Đã khóa','bg-err']};
const TOOLS=[['Text to Speech',40],['Audiobooks',18],['Studio',11],['Ads Engine',8],['Dubbing',7],['Voice Changer',5],['Music',4],['Audio Native',4],['Flows',3]];
const HO=['Nguyễn','Trần','Lê','Phạm','Hoàng','Huỳnh','Phan','Vũ','Võ','Đặng','Bùi','Đỗ','Hồ','Ngô','Dương'],DEM=['Minh','Thanh','Ngọc','Quốc','Thùy','Gia','Hải','Bảo','Phương','Đức','Khánh','Mai','Tuấn','Hồng'],TEN=['An','Bình','Châu','Dũng','Giang','Hà','Hiếu','Hương','Khang','Lan','Linh','Long','Nam','Nga','Nhi','Phúc','Quân','Sơn','Thảo','Trang','Trung','Tú','Uyên','Vy','Yến'];
const BASE=[],USE=[],ORDERS=[];
for(let i=0;i<240;i++){const name=`${any(HO)} ${any(DEM)} ${any(TEN)}`,d=Math.floor(SPAN*rnd()**1.25),plan=pickBy([['free',60],['starter',14],['basic',11],['creator',9],['pro',4],['business',2]]),P=PLAN[plan],u={id:'u'+(1001+i),name,email:plain(name).replace(/ /g,'.')+(i+1)+'@vidu.example',plan,join:d,role:'user',status:rnd()<.035?'lock':'ok'};
 const act=.05+rnd()**2*.5,fav=any(VOICES).id;let used=0,left=P[2],seen=null;
 if(rnd()<.07&&plan==='free')u.status='wait';
 for(let k=d;k>=0&&u.status!=='wait';k--){if(P[1]&&(d-k)%30===0&&(d===k||rnd()<.86)){ORDERS.push({d:k,u:u.id,plan,v:P[1]});left=P[2]}
  const wd=new Date(T0-k*DAY).getDay();if(rnd()<act*(wd===0||wd===6?.6:1)){const c=Math.min(left,Math.round((P[1]?P[2]*.012:900)*(.3+rnd()*1.6)));if(c<50)continue;left-=c;used+=c;seen=k;USE.push({d:k,u:u.id,c,t:pickBy(TOOLS),v:rnd()<.65?fav:any(VOICES).id})}}
 u.credit=left;u.last=seen;BASE.push(u)}
if(isAdmin)BASE.unshift({id:'u1000',name:me.name,email:me.email,plan:'free',join:SPAN-1,role:'admin',status:'ok',credit:10000,last:0,me:true});

/* ---------- Chỉnh sửa của quản trị viên ---------- */
const E=Object.assign({edit:{},gone:[],add:[],log:[]},store.get('vox_admin',{}));let USERS=[];
function build(){USERS=[...E.add.map(u=>({...u,join:Math.max(0,Math.round((T0-new Date(u.at).setHours(0,0,0,0))/DAY))})),...BASE].filter(u=>!E.gone.includes(u.id)).map(u=>({...u,...E.edit[u.id]}))}
const byId=id=>USERS.find(u=>u.id===id),nameOf=id=>[...E.add,...BASE].find(u=>u.id===id)?.name||'User đã xóa';
/* mọi thao tác đi qua đây: ghi nhật ký, lưu, vẽ lại */
function act(action,ids,data,note){if(!document.dispatchEvent(new CustomEvent('vox:admin',{detail:{action,ids,data},cancelable:true})))return;
 if(action==='delete')E.gone.push(...ids);else if(action==='add')E.add.unshift(data);else if(action!=='reset')ids.forEach(id=>E.edit[id]={...E.edit[id],...(typeof data==='function'?data(byId(id)):data)});
 ids.forEach(id=>E.log.unshift({id,at:Date.now(),note}));E.log=E.log.slice(0,300);store.set('vox_admin',E);build();users()}
build();

/* ---------- Định dạng ---------- */
const one=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:1}),big=n=>n<10000?vn(n):n<999950?one(n/1e3)+'k':one(n/1e6)+' triệu',dong=n=>n<1e6?vn(n)+'đ':one(n/1e6)+' triệu đ',dateOf=(d,o={day:'numeric',month:'numeric'})=>new Date(T0-d*DAY).toLocaleDateString('vi-VN',o),FULL={day:'numeric',month:'numeric',year:'numeric'},since=d=>d==null?'Chưa dùng':d===0?'Hôm nay':d===1?'Hôm qua':d+' ngày trước';

/* ---------- Thống kê ---------- */
/* [tên, dạng biểu đồ, định dạng, giá trị theo ngày, tổng của kỳ] */
const sumBy=(l,k)=>l.reduce((a,x)=>a+x[k],0),within=(l,a,b)=>l.filter(x=>x.d>=a&&x.d<b),joins=()=>USERS.filter(u=>u.id!=='u1000').map(u=>({d:u.join,n:1}));
const M={credit:['Credit đã dùng','line',big,l=>sumBy(l,'c'),()=>USE],active:['User hoạt động','line',vn,l=>new Set(l.map(x=>x.u)).size,()=>USE],fresh:['User mới','col',vn,l=>l.length,joins],money:['Doanh thu','col',dong,l=>sumBy(l,'v'),()=>ORDERS]};
let days=30,metric='credit',table=false;
const daily=(k,a)=>{const[,,,f,src]=M[k],b=Array.from({length:days},()=>[]);src().forEach(x=>{const i=a+days-1-x.d;if(i>=0&&i<days)b[i].push(x)});return b.map(f)};
function delta(now,old){if(!old)return'<span class="text-ink2">Chưa có kỳ trước để so</span>';const p=Math.round((now-old)/old*100);return p===0?'<span class="text-ink2">Bằng kỳ trước</span>':`<span class="${p>0?'text-ok':'text-err'}">${p>0?'Tăng':'Giảm'} ${Math.abs(p)}%</span> <span class="text-ink2">so với kỳ trước</span>`}
function bars(box,l,f,seenAll){const m=Math.max(...l.map(x=>x[1]),1),s=l.reduce((a,x)=>a+x[1],0)||1;box.innerHTML=l.length?`<ul class="grid gap-3">${l.map(([n,v])=>`<li class="grid grid-cols-[minmax(0,130px)_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[minmax(0,160px)_minmax(0,1fr)]" title="${esc(n)}: ${vn(v)}, chiếm ${Math.round(v/s*100)}%"><span class="truncate">${esc(n)}</span><span class="flex min-w-0 items-center gap-2.5"><i class="h-4 min-w-0.5 rounded-r bg-tone" style="width:calc((100% - 82px)*${(v/m).toFixed(4)})"></i><span class="text-sm tabular-nums text-ink2">${f(v)}</span></span></li>`).join('')}</ul>`:'<p class="py-8 text-ink2">Chưa có dữ liệu trong khoảng này.</p>'}
const group=(l,k)=>{const o={};l.forEach(x=>o[x[k]]=(o[x[k]]||0)+x.c);return Object.entries(o).sort((a,b)=>b[1]-a[1])};
function stats(){$('#kpi').innerHTML=Object.entries(M).map(([k,[n,,f,g,src]])=>{const a=g(within(src(),0,days)),b=g(within(src(),days,days*2));return`<button data-m="${k}" aria-pressed="${k===metric}" class="rounded-tile border border-line p-4 text-left transition-colors hover:border-ink3 aria-pressed:border-transparent aria-pressed:bg-stage sm:p-5"><span class="block text-ink2">${n}</span><b class="heading mt-1 block text-[clamp(24px,2.6vw,34px)]">${f(a)}</b><span class="mt-1 block text-sm leading-snug">${delta(a,b)}</span></button>`}).join('');
 const L=within(USE,0,days);bars($('#btool'),group(L,'t'),big);bars($('#bvoice'),group(L,'v').map(([id,v])=>[VOICES.find(x=>x.id===id).name,v]),big);bars($('#bplan'),Object.entries(PLAN).map(([k,p])=>[p[0],USERS.filter(u=>u.plan===k).length]),vn);
 $('#btop').innerHTML=group(L,'u').filter(([id])=>byId(id)).slice(0,6).map(([id,v])=>{const u=byId(id);return`<li class="border-b border-line"><button data-u="${id}" class="flex w-full items-center gap-3 rounded-xl py-2.5 text-left hover:text-tone">${ava(u)}<span class="min-w-0 grow"><b class="block truncate font-medium">${esc(u.name)}</b><span class="block text-sm text-ink2">${PLAN[u.plan][0]}</span></span><span class="text-sm tabular-nums text-ink2">${big(v)}</span></button></li>`}).join('')||'<li class="py-8 text-ink2">Chưa có ai dùng Credit trong khoảng này.</li>';chart()}
const nice=m=>{const p=10**Math.floor(Math.log10(m||1)),s=[1,2,2.5,5,10].map(x=>x*p/4).find(s=>s*4>=m&&(m>8||Number.isInteger(s)))||Math.max(1,Math.ceil(m/4));return s};
let C=null;
function chart(){const[n,type,f]=M[metric],now=daily(metric,0),old=type==='line'?daily(metric,days):null,box=$('#plot'),W=box.clientWidth,H=innerWidth<640?230:300;if(!W)return;$('#tip').hidden=true;
 $('#ctitle').textContent=`${n} mỗi ngày`;$('#legend').innerHTML=old?`<span class="inline-flex items-center gap-2"><i class="h-0.5 w-4 rounded bg-tone"></i>${days} ngày qua</span><span class="inline-flex items-center gap-2"><i class="h-0.5 w-4 rounded bg-ink3"></i>${days} ngày trước đó</span>`:'';
 const step=nice(Math.max(...now,...(old||[0]),1)),top=step*4,l=metric==='money'?86:64,r=10,t=10,b=28,iw=W-l-r,ih=H-t-b,band=iw/days,x=i=>type==='col'?l+band*(i+.5):l+iw*i/(days-1),y=v=>t+ih*(1-v/top),path=a=>a.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('');
 const every=Math.ceil(days/Math.max(2,Math.floor(iw/72))),bw=Math.max(1,Math.min(24,band-2)),rr=Math.min(4,bw/2);
 box.innerHTML=`<svg class="plot" height="${H}" viewBox="0 0 ${W} ${H}" tabindex="0" role="img" aria-label="${n} trong ${days} ngày qua, tổng ${f(M[metric][3](within(M[metric][4](),0,days)))}. Dùng phím trái, phải để xem từng ngày.">${[0,1,2,3,4].map(k=>`<line class="grid" x1="${l}" x2="${W-r}" y1="${y(k*step)}" y2="${y(k*step)}"/><text x="${l-10}" y="${y(k*step)+4}" text-anchor="end">${f(k*step)}</text>`).join('')}${now.map((_,i)=>(days-1-i)%every===0&&x(i)>l+14?`<text x="${Math.min(x(i),W-r-14)}" y="${H-6}" text-anchor="middle">${dateOf(days-1-i)}</text>`:'').join('')}
 ${old?`<path class="wash" d="${path(now)}L${x(days-1)} ${y(0)}L${x(0)} ${y(0)}Z"/><path class="prev" d="${path(old)}"/><path class="now" d="${path(now)}"/>`:now.map((v,i)=>{if(!v)return'';const X=x(i)-bw/2,Y=y(v),q=Math.min(rr,y(0)-Y);return`<path class="col" data-i="${i}" d="M${X} ${y(0)}V${Y+q}Q${X} ${Y} ${X+q} ${Y}H${X+bw-q}Q${X+bw} ${Y} ${X+bw} ${Y+q}V${y(0)}Z"/>`}).join('')}<g data-hover hidden><line class="hair" y1="${t}" y2="${y(0)}"/>${old?'<circle class="dot" r="5"/>':''}</g></svg>`;
 C={now,old,f,x,y,l,iw,W,n,i:null};
 if(!still.matches&&old){const p=$('.now',box),L=p.getTotalLength();p.animate([{strokeDasharray:L,strokeDashoffset:L},{strokeDasharray:L,strokeDashoffset:0}],{duration:900,easing:EASE})}
 $('#ptable').innerHTML=table?`<table class="w-full text-left tabular-nums"><thead class="sticky top-0 bg-stage text-sm text-ink2"><tr><th class="py-2 font-medium">Ngày</th><th class="py-2 text-right font-medium">${n}</th>${old?'<th class="py-2 text-right font-medium">Kỳ trước</th>':''}</tr></thead><tbody>${now.map((v,i)=>`<tr class="border-t border-line"><td class="py-2">${dateOf(days-1-i,FULL)}</td><td class="py-2 text-right">${vn(v)}</td>${old?`<td class="py-2 text-right text-ink2">${vn(old[i])}</td>`:''}</tr>`).reverse().join('')}</tbody></table>`:''}
function hover(i){const g=$('#plot [data-hover]'),tip=$('#tip');if(!g)return;if(i==null){g.setAttribute('hidden','');g.style.display='none';tip.hidden=true;C.i=null;$$('#plot .col').forEach(c=>c.style.opacity='');return}
 C.i=i=Math.max(0,Math.min(days-1,i));const X=C.x(i);g.style.display='';g.removeAttribute('hidden');const h=$('line',g);h.setAttribute('x1',X);h.setAttribute('x2',X);h.style.display=C.old?'':'none';const c=$('circle',g);if(c){c.setAttribute('cx',X);c.setAttribute('cy',C.y(C.now[i]))}
 $$('#plot .col').forEach(c=>c.style.opacity=+c.dataset.i===i?1:.45);
 tip.hidden=false;tip.innerHTML=`<span class="block text-ink2">${dateOf(days-1-i,{weekday:'long',day:'numeric',month:'numeric'})}</span><b class="block text-base font-medium tabular-nums">${C.f(C.now[i])}</b>${C.old?`<span class="block tabular-nums text-ink2">${C.f(C.old[i])} vào ngày ${dateOf(days*2-1-i)}</span>`:''}`;
 const w=tip.offsetWidth;tip.style.translate=`${X+14+w>C.W?Math.max(0,X-14-w):X+14}px 12px`}
$('#plot').addEventListener('pointermove',e=>{if(!C)return;const X=e.clientX-$('#plot').getBoundingClientRect().left-C.l;hover(C.old?Math.round(X/C.iw*(days-1)):Math.floor(X/C.iw*days))});
$('#plot').addEventListener('pointerleave',()=>C&&hover(null));$('#plot').addEventListener('focusout',()=>C&&hover(null));
$('#plot').addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){e.preventDefault();hover((C.i??(k>0?-1:days))+k)}if(e.key==='Escape')hover(null)});
seg($('#range'),[['7','7 ngày'],['30','30 ngày'],['90','90 ngày']],'30',v=>{days=+v;stats()});$('#range').style.background='var(--c-stage)';$('#range .thumb').classList.replace('bg-stage','bg-raise');
$('#kpi').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;metric=b.dataset.m;$$('#kpi button').forEach(x=>x.setAttribute('aria-pressed',x===b));chart()};
$('#tbl').onclick=()=>{table=!table;$('#tbl').textContent=table?'Ẩn bảng số':'Xem bảng số';$('#tbl').setAttribute('aria-pressed',table);$('#ptable').hidden=!table;chart()};
$('#btop').onclick=e=>{const b=e.target.closest('[data-u]');if(b)openUser(b.dataset.u)};
/* ô bắt đầu bằng = + - @ có thể bị Excel hiểu là công thức */
const cell=v=>{let s=String(v??'');if(/^[=+\-@\t]/.test(s))s="'"+s;return/[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s},csv=l=>l.map(r=>r.map(cell).join(',')).join('\r\n');
$('#scsv').onclick=()=>{const a=Object.keys(M).map(k=>daily(k,0));saveFile(`thong-ke-${days}-ngay.csv`,csv([['Ngày',...Object.values(M).map(m=>m[0])],...a[0].map((_,i)=>[dateOf(days-1-i,FULL),...a.map(x=>x[i])])]))};

/* ---------- Danh sách user ---------- */
const PER=15;let ust='all',uplan='all',sort=['join',1],page=0;const sel=new Set();
function ava(u,c='size-9'){const h=[...u.id].reduce((a,x)=>(a*31+x.charCodeAt(0))%360,40);return`<span class="grid ${c} shrink-0 place-items-center rounded-full font-medium text-white" style="background:hsl(${h} 38% 38%)" aria-hidden="true">${esc(u.name.trim().split(/\s+/).at(-1)[0].toUpperCase())}</span>`}
const dotOf=s=>`<span class="inline-flex items-center gap-2 whitespace-nowrap"><i class="size-2 shrink-0 rounded-full ${STATUS[s][1]}"></i>${STATUS[s][0]}</span>`;
const COL=[['name','User','',u=>plain(u.name.split(' ').at(-1)+u.name)],['plan','Gói','max-md:hidden w-[120px]',u=>Object.keys(PLAN).indexOf(u.plan)],['credit','Credit còn','max-sm:hidden w-[140px] !pr-8 text-right',u=>u.credit],['last','Dùng lần cuối','max-xl:hidden w-[150px]',u=>u.last??999],['join','Tham gia','max-lg:hidden w-[130px]',u=>u.join],['status','Trạng thái','w-[44px] sm:w-[170px]',u=>u.status]];
function found(){const q=plain($('#uq').value.trim()),g=COL.find(c=>c[0]===sort[0])[3];return USERS.filter(u=>(ust==='all'||(ust==='admin'?u.role==='admin':u.status===ust))&&(uplan==='all'||u.plan===uplan)&&plain(u.name+' '+u.email).includes(q)).sort((a,b)=>{const x=g(a),y=g(b);return(x<y?-1:x>y?1:0)*sort[1]})}
function users(){if(!isAdmin)return;const n=s=>USERS.filter(u=>u.status===s).length;chips($('#ust'),[['all',`Tất cả ${USERS.length}`],['ok',`Hoạt động ${n('ok')}`],['wait',`Chưa xác minh ${n('wait')}`],['lock',`Đã khóa ${n('lock')}`],['admin','Quản trị']],ust);
 const l=found(),P=Math.max(1,Math.ceil(l.length/PER));page=Math.min(page,P-1);const v=l.slice(page*PER,page*PER+PER);[...sel].forEach(id=>byId(id)||sel.delete(id));
 $('#uhead').innerHTML=`<th class="w-10 py-3"><input type="checkbox" id="uall" aria-label="Chọn cả trang" class="ck" ${v.length&&v.every(u=>sel.has(u.id))?'checked':''}></th>`+COL.map(([k,t,c])=>`<th class="py-3 pr-3 font-medium ${c}" ${sort[0]===k?`aria-sort="${sort[1]>0?'ascending':'descending'}"`:''}><button data-s="${k}" class="inline-flex max-w-full items-center gap-1 rounded hover:text-ink ${sort[0]===k?'text-ink':''} ${k==='status'?'max-sm:sr-only':''}">${t}${sort[0]===k?icon(sort[1]>0?'uparrow':'downarrow','size-4'):''}</button></th>`).join('');
 $('#ubody').innerHTML=v.map(u=>`<tr data-id="${u.id}" class="cursor-pointer border-b border-line transition-colors hover:bg-stage"><td class="py-3"><input type="checkbox" data-ck aria-label="Chọn ${esc(u.name)}" class="ck" ${sel.has(u.id)?'checked':''}></td><td class="py-3 pr-3"><button data-openu class="flex w-full min-w-0 items-center gap-3 rounded-xl text-left">${ava(u)}<span class="min-w-0"><b class="block truncate font-medium">${esc(u.name)}${u.me?' (bạn)':''}</b><span class="block truncate text-sm text-ink2">${esc(u.email)}</span></span></button></td><td class="pr-3 max-md:hidden">${PLAN[u.plan][0]}${u.role==='admin'?'<span class="block text-sm text-tone">Quản trị</span>':''}</td><td class="pr-8 text-right tabular-nums max-sm:hidden">${vn(u.credit)}</td><td class="pr-3 text-ink2 max-xl:hidden">${since(u.last)}</td><td class="pr-3 tabular-nums text-ink2 max-lg:hidden">${dateOf(u.join,FULL)}</td><td class="text-sm"><span class="max-sm:hidden">${dotOf(u.status)}</span><i class="mx-auto block size-2.5 rounded-full sm:hidden ${STATUS[u.status][1]}" title="${STATUS[u.status][0]}"></i></td></tr>`).join('')||`<tr><td colspan="7" class="py-16 text-center text-ink2">Không có user nào khớp. Thử bỏ bớt bộ lọc.</td></tr>`;
 $('#ucount').textContent=l.length===USERS.length?`${l.length} user`:`${l.length} trong ${USERS.length} user`;$('#upage').textContent=l.length?`${page*PER+1} đến ${page*PER+v.length} trong ${l.length}`:'';$('#uprev').disabled=!page;$('#unext').disabled=page>=P-1;ubar()}
function ubar(){$('#ubar').hidden=!sel.size;$('#usum').innerHTML=`<span class="max-sm:sr-only">Đã chọn </span>${sel.size}`}
const again=()=>{page=0;users()};
$('#uq').oninput=again;$('#ust').onclick=e=>{const b=e.target.closest('[data-c]');if(b){ust=b.dataset.c;again();$(`#ust [data-c="${ust}"]`).focus({preventScroll:true})}};
const plans=Object.entries(PLAN).map(([v,[label]])=>({v,label}));picker($('[data-picker=uplan]'),{items:[{v:'all',label:'Mọi gói'},...plans],value:'all',onpick:v=>{uplan=v;again()}});picker($('[data-picker=nplan]'),{items:plans,value:'free'});
$('#uhead').onclick=e=>{const b=e.target.closest('[data-s]');if(b){const k=b.dataset.s;sort=[k,sort[0]===k?-sort[1]:1];again();$(`#uhead [data-s="${k}"]`).focus()}if(e.target.id==='uall'){const on=e.target.checked;$$('#ubody [data-id]').forEach(r=>on?sel.add(r.dataset.id):sel.delete(r.dataset.id));users()}};
$('#ubody').onclick=e=>{const r=e.target.closest('[data-id]');if(!r)return;const c=e.target.closest('td:first-child');if(c){const i=$('[data-ck]',r);if(e.target!==i)i.checked=!i.checked;i.checked?sel.add(r.dataset.id):sel.delete(r.dataset.id);$('#uall').checked=$$('#ubody [data-ck]').every(x=>x.checked);return ubar()}openUser(r.dataset.id)};
$('#uprev').onclick=()=>{page--;users();$('#uhead').scrollIntoView({block:'center'})};$('#unext').onclick=()=>{page++;users();$('#uhead').scrollIntoView({block:'center'})};
$('#ucsv').onclick=()=>{const l=sel.size?USERS.filter(u=>sel.has(u.id)):found();saveFile('user-voxlabs.csv',csv([['Mã','Tên','Email','Gói','Credit còn','Vai trò','Trạng thái','Tham gia'],...l.map(u=>[u.id,u.name,u.email,PLAN[u.plan][0],u.credit,u.role==='admin'?'Quản trị':'User',STATUS[u.status][0],dateOf(u.join,FULL)])]));toast(`Đã xuất ${l.length} user.`)};

/* hộp hỏi lại trước thao tác khó lùi */
function ask({title,text,ok,number}){const d=$('#d-ask');$('#dq-h').textContent=title;$('#dq-p').textContent=text;$('#dq-ok').textContent=ok;$('#dq-in').hidden=!number;$('#dq-n').value='';err('dq-n','');d.returnValue='';d.showModal();
 return new Promise(res=>{let val=null;$('#qform').onsubmit=e=>{if(number){const n=credits($('#dq-n').value);if(!(n>0)){e.preventDefault();err('dq-n','Nhập số lớn hơn 0.');return}val=n}else val=true};d.onclose=()=>res(val)})}
const credits=s=>{const t=s.replace(/[.\s]/g,'');return/^\d{1,9}$/.test(t)?+t:NaN};
const self=u=>u.me;
async function lock(ids){const l=ids.map(byId).filter(u=>!self(u)&&u.status!=='lock');if(!l.length)return toast('Không có tài khoản nào để khóa. Bạn không thể tự khóa mình.');
 if(!await ask({title:l.length>1?`Khóa ${l.length} user?`:`Khóa ${l[0].name}?`,text:'Họ sẽ không đăng nhập được cho tới khi bạn mở khóa. Credit và dữ liệu vẫn giữ nguyên.',ok:'Khóa'}))return;act('lock',l.map(u=>u.id),u=>({status:'lock',was:u.status}),'Khóa tài khoản');toast(`Đã khóa ${l.length>1?l.length+' user':l[0].name}.`);return true}
function unlock(ids){const l=ids.map(byId).filter(u=>u.status==='lock');if(!l.length)return toast('Các user đã chọn đều đang mở.');act('unlock',l.map(u=>u.id),u=>({status:u.was||'ok'}),'Mở khóa tài khoản');toast(`Đã mở khóa ${l.length>1?l.length+' user':l[0].name}.`)}
$('#ubar').onclick=async e=>{const k=e.target.closest('[data-bulk]')?.dataset.bulk,ids=[...sel];if(!k)return;
 if(k==='credit'){const n=await ask({title:'Cộng Credit',text:`Áp dụng cho ${ids.length} user đã chọn.`,ok:'Cộng Credit',number:true});if(!n)return;act('credit',ids,u=>({credit:u.credit+n}),`Cộng ${vn(n)} Credit`);toast(`Đã cộng ${vn(n)} Credit cho ${ids.length} user.`)}
 if(k==='lock'&&!await lock(ids))return;if(k==='open')unlock(ids);sel.clear();users()};

/* ---------- Hồ sơ một user ---------- */
let cu=null;
function openUser(id){cu=id;profile();const d=$('#d-user');if(!d.open){d.showModal();d.scrollTop=0}}
function profile(){const u=byId(cu);if(!u)return $('#d-user').close();const U=USE.filter(x=>x.u===cu),m=Array.from({length:30},(_,i)=>sumBy(U.filter(x=>x.d===29-i),'c')),top=Math.max(...m,1),O=ORDERS.filter(o=>o.u===cu).sort((a,b)=>a.d-b.d),L=E.log.filter(x=>x.id===cu).slice(0,8),fact=(k,v)=>`<div><dt class="text-sm text-ink2">${k}</dt><dd class="font-medium">${v}</dd></div>`,H='<h3 class="heading mt-8 text-lg">';
 $('#du-top').innerHTML=`${ava(u,'size-14 text-xl')}<div class="min-w-0"><h2 id="du-h" class="heading truncate text-2xl">${esc(u.name)}</h2><p class="truncate text-ink2">${esc(u.email)}</p></div>`;
 $('#du').innerHTML=`<dl class="mt-6 grid grid-cols-2 gap-4 rounded-tile bg-stage p-5">${fact('Trạng thái',dotOf(u.status))}${fact('Credit còn',vn(u.credit))}${fact('Tham gia',dateOf(u.join,FULL))}${fact('Dùng lần cuối',since(u.last))}</dl>
 ${H}Credit dùng trong 30 ngày</h3><p class="text-sm text-ink2">${sumBy(m.map(c=>({c})),'c')?`Tổng ${vn(m.reduce((a,b)=>a+b,0))} Credit, cao nhất ${vn(top)} trong một ngày`:'Chưa dùng Credit trong 30 ngày qua'}</p><div class="mt-3 flex h-16 items-end gap-0.5" aria-hidden="true">${m.map((v,i)=>`<i class="min-w-0 grow rounded-t ${v?'bg-tone':'bg-line'}" style="height:${v?Math.max(4,v/top*100)+'%':'2px'}" title="${dateOf(29-i)}: ${vn(v)}"></i>`).join('')}</div>
 ${H}Chỉnh Credit</h3><form id="cform" novalidate class="mt-3 grid gap-2"><div class="flex gap-2"><label for="camt" class="sr-only">Số Credit</label><input id="camt" inputmode="numeric" placeholder="Số Credit" aria-describedby="camt-e" class="${INP} !h-11 min-w-0"><button data-sign="1" class="pill pill-main shrink-0">Cộng</button><button data-sign="-1" class="pill pill-soft shrink-0">Trừ</button></div>${'<p id="camt-e" class="text-sm text-err empty:hidden"></p>'}<label for="cwhy" class="sr-only">Lý do</label><input id="cwhy" maxlength="80" placeholder="Lý do, ví dụ: hoàn Credit do lỗi" class="${INP} !h-11"></form>
 ${H}Gói và quyền</h3><div class="mt-3 grid gap-3 [&_[data-picker]>button]:bg-stage"><div data-picker="cplan" data-wide aria-label="Gói"></div><div id="crole" aria-label="Vai trò"></div></div>
 ${O.length?`${H}Đơn nạp</h3><ul class="mt-2 border-t border-line">${O.slice(0,5).map(o=>`<li class="flex justify-between gap-4 border-b border-line py-2.5"><span>Gói ${PLAN[o.plan][0]}</span><span class="text-ink2 tabular-nums">${dateOf(o.d,FULL)}</span><span class="tabular-nums">${vn(o.v)}đ</span></li>`).join('')}</ul>`:''}
 ${H}Nhật ký quản trị</h3><ul class="mt-2 border-t border-line">${L.map(x=>`<li class="flex justify-between gap-4 border-b border-line py-2.5"><span class="min-w-0 break-words">${esc(x.note)}</span><span class="shrink-0 text-sm text-ink2">${ago(x.at)}</span></li>`).join('')||'<li class="py-4 text-ink2">Chưa có thao tác nào.</li>'}</ul>
 <div class="mt-8 flex flex-wrap gap-2"><button data-a="reset" class="pill pill-soft">${icon('key','size-4')}Gửi email đặt lại mật khẩu</button>${self(u)?'':`<button data-a="${u.status==='lock'?'open':'lock'}" class="pill pill-soft">${icon('lock','size-4')}${u.status==='lock'?'Mở khóa':'Khóa'}</button><button data-a="del" class="pill pill-soft text-err">${icon('trash','size-4')}Xóa user</button>`}</div>`;
 const pb=$('[data-picker=cplan]');picker(pb,{items:plans,value:u.plan,onpick:v=>{if(v===byId(cu).plan)return;act('plan',[cu],{plan:v},`Đổi gói từ ${PLAN[u.plan][0]} sang ${PLAN[v][0]}`);profile();toast(`Đã đổi sang gói ${PLAN[v][0]}.`)}});initMenus(pb.parentElement);
 const r=$('#crole'),s=seg(r,[['user','User'],['admin','Quản trị']],u.role,async v=>{if(v===u.role)return;if(self(u)){s.set(u.role);return toast('Bạn không thể tự đổi quyền của mình.')}
  if(v==='admin'&&!await ask({title:`Cấp quyền quản trị cho ${u.name}?`,text:'Người này sẽ xem được mọi user, chỉnh Credit và khóa tài khoản.',ok:'Cấp quyền'}))return s.set(u.role);act('role',[cu],{role:v},v==='admin'?'Cấp quyền quản trị':'Bỏ quyền quản trị');profile()});r.style.background='var(--c-stage)';$('.thumb',r).classList.replace('bg-stage','bg-raise');
 $('#cform').onsubmit=e=>{e.preventDefault();const g=+(e.submitter?.dataset.sign||1),n=credits($('#camt').value),now=byId(cu).credit;if(!check({camt:!(n>0)?'Nhập số Credit lớn hơn 0.':g<0&&n>now?`User chỉ còn ${vn(now)} Credit.`:''}))return;const w=$('#cwhy').value.trim();act('credit',[cu],{credit:now+g*n},`${g>0?'Cộng':'Trừ'} ${vn(n)} Credit${w?': '+w:''}`);profile();$('#camt').focus({preventScroll:true});toast(`Đã ${g>0?'cộng':'trừ'} ${vn(n)} Credit.`)}}
$('#du').addEventListener('click',async e=>{const a=e.target.closest('[data-a]')?.dataset.a,u=byId(cu);if(!a)return;
 if(a==='reset'){act('reset',[cu],{},'Yêu cầu gửi email đặt lại mật khẩu');profile();toast('Đã ghi nhận. Bản xem trước chưa gửi email.')}
 if(a==='lock'){await lock([cu]);profile()}if(a==='open'){unlock([cu]);profile()}
 if(a==='del'&&await ask({title:`Xóa ${u.name}?`,text:'Tài khoản, tệp và Credit còn lại sẽ mất và không lấy lại được. Nếu chỉ muốn chặn đăng nhập, hãy dùng Khóa.',ok:'Xóa user'})){act('delete',[cu],{},'Xóa user');$('#d-user').close();toast(`Đã xóa ${u.name}.`)}});
$('#uadd').onclick=()=>{$('#nform').reset();err('nname','');err('nmail','');$('#d-add').showModal()};
$('#nform').onsubmit=e=>{e.preventDefault();const n=$('#nname').value.trim(),m=$('#nmail').value.trim().toLowerCase(),p=pickers.nplan.value;if(!check({nname:n?'':'Nhập tên user.',nmail:!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)?'Nhập đúng email, ví dụ ten@gmail.com.':USERS.some(u=>u.email===m)?'Email này đã có tài khoản.':''}))return;
 const id=uid();act('add',[id],{id,name:n,email:m,plan:p,role:'user',status:'wait',credit:PLAN[p][2],last:null,at:Date.now()},'Tạo tài khoản');$('#d-add').close();$('#uq').value='';ust=uplan='all';pickers.uplan.set('all');sort=['join',1];again();toast(`Đã thêm ${n}.`)};

/* ---------- Khung trang ---------- */
let view='';function route(){if(!isAdmin)return;let k=location.hash.slice(1);if(k==='main')return;if(!$(`[data-view="${k}"]`))k='thong-ke';if(k===view)return;const first=!view;view=k;closeMenus();$$('[data-view]').forEach(s=>s.hidden=s.dataset.view!==k);$$('[data-nav]').forEach(a=>a.hash==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.title=(k==='user'?'User':'Thống kê')+' | Quản trị VoxLabs';scrollTo(0,0);k==='user'?users():stats();if(!first){const s=$(`[data-view="${k}"]`);if(!still.matches)s.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,easing:EASE});$('h1',s).focus({preventScroll:true})}}
addEventListener('hashchange',route);initMenus();
document.addEventListener('click',e=>{const t=e.target;if(t.isConnected&&!t.closest('[data-menu]'))closeMenus();if(t.closest('[data-close]'))t.closest('dialog').close();
 if(t.matches('dialog')){const q=t.getBoundingClientRect();if(e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom)t.close()}
 if(t.closest('[data-theme-btn]'))flipTheme(e.clientX||innerWidth/2,e.clientY||innerHeight/2);
 if(t.closest('[data-out]')){try{localStorage.removeItem('vox_user')}catch{}location.href='auth.html#dang-nhap'}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus()});$('#skip').onclick=e=>{e.preventDefault();$(`[data-view="${view}"] h1`).focus()};
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>view==='thong-ke'&&chart(),120)});route();
