/* Dashboard VoxLabs. Dữ liệu nằm trong trình duyệt (localStorage) cho tới khi nối máy chủ.
   Điểm nối backend: mọi thao tác phát sự kiện trên document, gọi preventDefault() để tự xử lý.
   vox:play   {type:'preview'|'generate', id, voice, text, speed}
   vox:order  {service, file, from, to, note} */

/* ---------- Dữ liệu ---------- */
const now=Date.now(),HOUR=36e5;
/* [đường dẫn, biểu tượng, tên, việc nó làm]. 7 mục đầu luôn hiện, các mục sau ghim được */
const NAV=[['home','home','Home',''],['voices','voices','Voices','Nghe thử và chọn giọng'],['studio','studio','Studio','Ghép nhiều giọng thành một bản thu'],['flows','flows','Flows','Nối nhiều bước chạy một lần'],['producer','producer','Producer','Kể ý tưởng, nhận kế hoạch làm'],['apps','apps','Apps','Tất cả công cụ'],['assets','assets','Assets','Mọi tệp bạn đã tạo'],
 ['text-to-speech','tts','Text to Speech','Biến văn bản thành giọng đọc'],['voice-creation','mic','Voice Creation','Tạo giọng riêng từ lời tả hoặc bản thu'],['sound-effects','sfx','Sound Effects','Tả một âm thanh để tạo hiệu ứng'],['image-video','imgvid','Image & Video','Tạo hình và cảnh quay cho bản đọc'],['voice-isolator','isolator','Voice Isolator','Lọc tiếng ồn, giữ lại giọng nói'],['voice-changer','changer','Voice Changer','Giữ cách nói, đổi sang giọng khác'],['music','music','Music','Soạn nhạc nền hoặc bài hát'],['speech-to-text','stt','Speech to Text','Chép lời từ ghi âm và video'],['dubbing','dub','Dubbing','Lồng tiếng video sang ngôn ngữ khác'],['audiobooks','book','Audiobooks','Chia bản thảo thành chương và đọc'],
 ['templates','templates','Templates','Kịch bản viết sẵn để điền'],['audio-native','native','Audio Native','Gắn trình phát vào bài viết'],['productions','prod','Productions','Đặt người làm bản hoàn thiện'],['ads-engine','ads','Ads Engine','Viết lời quảng cáo cho từng kênh']];
const navOf=id=>NAV.find(n=>n[0]===id);
const SAMPLE=()=>({credits:10000,
 jobs:[
  {id:'s1',sample:1,title:'Xin chào bạn, đây là bản tin sáng thứ hai',text:'Xin chào bạn, đây là bản tin sáng thứ hai. Hà Nội hôm nay trời se lạnh, có sương mù nhẹ vào sáng sớm.',voice:'vf_0f0d6731f4f7',from:'Text to Speech',at:now-2*HOUR},
  {id:'s2',sample:1,title:'Đêm nay trời lặng gió',text:'Đêm nay trời lặng gió. Trong căn nhà cuối xóm, bà cụ vẫn ngồi bên bếp lửa, chờ một tiếng gõ cửa quen thuộc.',voice:'vf_5d654bb14423',from:'Templates',at:now-26*HOUR},
  {id:'s3',sample:1,title:'Trà sen Tây Hồ, bản 15 giây',text:'Bạn có biết trà sen ngon được ướp mấy lần? Ba lần, bằng sen tươi. Bấm vào giỏ hàng để đặt thử.',voice:'adam-11labs-vi',from:'Ads Engine',at:now-50*HOUR},
  {id:'s4',sample:1,title:'Mưa rào trên mái tôn',text:'Mưa rào trên mái tôn, xa xa có tiếng sấm',dur:8,from:'Sound Effects',at:now-53*HOUR},
  {id:'s5',sample:1,title:'Đàn tranh và trống nhẹ, nhịp chậm',text:'Đàn tranh và trống nhẹ, nhịp chậm, hợp cảnh sông nước',dur:45,from:'Music',at:now-75*HOUR},
  {id:'s6',sample:1,kind:'image',title:'Phố cổ sau cơn mưa',text:'Phố cổ Hà Nội sau cơn mưa, đèn vàng',ratio:'16/9',from:'Image & Video',at:now-98*HOUR}],
 /* phần thêm cho đủ bộ công cụ */
 pins:NAV.slice(7).map(n=>n[0]),voices:[],favs:[],chat:[],
 articles:[
  {id:'a1',sample:1,on:true,title:'Vì sao phở Hà Nội ăn vào sáng sớm?',site:'bepnha.example',voice:'vf_cb7086cb6f3e',color:0,size:'full',body:'Phở Hà Nội ngon nhất lúc trời còn tờ mờ. Nồi nước dùng được ninh qua đêm, đến khoảng năm giờ sáng là vừa độ trong và ngọt.\n\nNgười bán mở hàng sớm vì xương chỉ ninh một mẻ. Khi khách trưa ghé tới, nồi nước đã châm thêm nhiều lần, vị không còn đậm như bát đầu tiên.\n\nMuốn thử đúng vị, hãy đến trước bảy giờ. Gọi một bát tái chín, thêm quẩy giòn, và ăn ngay khi khói còn bốc lên.'},
  {id:'a2',sample:1,on:false,title:'Ba cách giữ giọng khi nói cả ngày',site:'giangvien.example',voice:'vf_3ccd84271188',color:2,size:'mini',body:'Giọng khàn thường không đến từ việc nói nhiều, mà từ việc nói gắng sức.\n\nUống nước ấm từng ngụm nhỏ. Nghỉ giọng năm phút sau mỗi tiết. Và đừng thì thầm, vì thì thầm khiến dây thanh căng hơn cả nói thường.'}],
 orders:[
  {id:'o1',sample:1,svc:'dub',file:'gioi-thieu-san-pham.mp4',from:'vi',to:['en','ja'],step:2,note:'Giữ nguyên tên thương hiệu.',at:now-72*HOUR},
  {id:'o2',sample:1,svc:'sub',file:'phong-van-nghe-nhan.mov',from:'vi',to:['en'],step:4,note:'',at:now-240*HOUR}]});
const S=Object.assign(SAMPLE(),store.get('vox_app',{})),save=()=>store.set('vox_app',S);
const user=store.get('vox_user',null)||{name:'Khách',email:'Chưa đăng nhập'};
VOICES.push(...S.voices);
const voiceOf=id=>VOICES.find(v=>v.id===id)||VOICES[0];
const uid=()=>'x'+Math.random().toString(36).slice(2,9);
const secs=(t,sp=1)=>Math.max(1,t.length/15/sp),clock=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const ago=t=>{const h=(Date.now()-t)/HOUR;return h<.02?'Vừa xong':h<1?Math.round(h*60)+' phút trước':h<24?Math.round(h)+' giờ trước':h<48?'Hôm qua':Math.round(h/24)+' ngày trước'};
const cut=(s,n)=>s.length>n?s.slice(0,n).replace(/\s+\S*$/,'').replace(/[,;:]$/,'')+'…':s;
const err=(id,m)=>{const i=$('#'+id),p=$(`#${id}-e`);if(p)p.textContent=m;if(i)m?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid')};
const check=o=>{let bad;for(const k in o){err(k,o[k]);if(o[k])bad??=k}if(bad){const i=$('#'+bad);(i?.matches('input,textarea')?i:$('button',i))?.focus()}return!bad};
const FIRST='rounded-2xl border border-line bg-raise px-4 text-left transition-colors hover:border-ink3 aria-checked:border-ink aria-pressed:border-ink';

/* ---------- Hộp chọn ---------- */
const pickers={};
const lead=v=>`<span style="color:${HUE[v.viz]}" class="contents">${eq(v)}</span>`;
const voiceItem=v=>({v:v.id,label:v.name,sub:`${v.use}, giọng ${v.g.toLowerCase()}`,chip:v}),voiceItems=VOICES.map(voiceItem),voicePicks=new Set();
const option=(o,i=0)=>`<button type="button" role="option" data-item data-v="${o.v}" style="--i:${i}" class="group flex items-center gap-3 px-2.5 ${o.chip?'py-2':'py-2.5'} text-left">${o.chip?`<span class="chipeq" style="color:${HUE[o.chip.viz]}">${eq(o.chip)}</span>`:''}<span class="min-w-0 grow"><span class="block truncate font-medium">${esc(o.label)}</span>${o.sub?`<span class="block truncate text-sm text-ink2">${o.sub}</span>`:''}</span>${icon('check','size-5 shrink-0 text-tone opacity-0 group-aria-selected:opacity-100')}</button>`;
function picker(box,{items,value,onpick,multi,label=box.getAttribute('aria-label')}){const wide='wide'in box.dataset,p={value};
 box.className='relative';box.dataset.menu='';box.removeAttribute('aria-label');
 box.innerHTML=`<button type="button" class="${wide?'flex h-13 w-full rounded-2xl':'inline-flex h-11 rounded-full'} items-center gap-2.5 bg-raise px-4 text-left font-medium transition-colors hover:bg-hover" aria-haspopup="listbox" aria-expanded="false"><span class="sr-only">${label}: </span><span data-now class="flex min-w-0 grow items-center gap-2.5"></span><svg class="chev size-4 shrink-0 text-ink2"><use href="#i-chev"/></svg></button>
 <div data-panel hidden data-list data-auto role="listbox" aria-label="${label}" ${multi?'aria-multiselectable="true"':''} class="drop z-30 grid max-h-[340px] gap-0.5 overflow-y-auto overscroll-contain ${wide?'inset-x-0':items[0].chip?'left-0 w-72 max-w-[calc(100vw-56px)]':'left-0 min-w-36'}">${items.map(option).join('')}</div>`;
 p.set=v=>{p.value=v;const on=multi?items.filter(o=>v.includes(o.v)):[items.find(o=>o.v===v)||items[0]];
  $('[data-now]',box).innerHTML=(on[0]?.chip?lead(on[0].chip):'')+`<span class="truncate ${on.length?'':'text-ink3'}">${esc(on.map(o=>o.label).join(', '))||'Chọn ngôn ngữ'}</span>`;
  $$('[role=option]',box).forEach(b=>b.setAttribute('aria-selected',on.some(o=>o.v===b.dataset.v)))};
 $('[data-panel]',box).onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;
  if(multi)p.set(p.value.includes(v)?p.value.filter(x=>x!==v):[...p.value,v]);else{p.set(v);closeMenus();$('button',box).focus({preventScroll:true})}onpick?.(p.value)};
 p.box=box;p.set(value);if(items===voiceItems)voicePicks.add(p);if(box.dataset.picker)pickers[box.dataset.picker]=p;return p}

/* ---------- Khung trang ---------- */
const VIEWS=Object.fromEntries(NAV.map(n=>[n[0],n[2]]));
let view='';const onView={};
function route(){let k=location.hash.slice(1);if(k==='main')return;if(!VIEWS[k])k='home';if(k===view)return;const first=!view;view=k;stopPlay();closeMenus();$('#d-all').close();
 $$('[data-view]').forEach(s=>s.hidden=s.dataset.view!==k);$$('[data-nav]').forEach(a=>a.hash==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.title=VIEWS[k]+' | VoxLabs';scrollTo(0,0);mark();
 if(!first){const s=$(`[data-view="${k}"]`);if(!still.matches)s.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,easing:EASE});$('h1',s).focus({preventScroll:true})}
 jobs();if(k==='text-to-speech')drawDraft();if(k==='audio-native')nview();onView[k]?.()}
addEventListener('hashchange',route);
/* nền sáng của mục đang mở trượt theo trong thanh bên */
const side=$('#side'),hl=document.createElement('i');hl.className='hl';hl.setAttribute('aria-hidden','true');hl.style.background='var(--c-stage)';
const link=([id,ic,l],c)=>`<a href="#${id}" data-nav ${c}>${icon(ic,'size-5 shrink-0')}<span class="truncate">${l}</span></a>`,SIDE='data-item class="flex h-9 min-w-0 grow items-center gap-3 px-3 font-medium text-ink2 transition-colors hover:text-ink aria-[current=page]:text-ink"';
function navs(){const plus=`<a href="#voice-creation" aria-label="Tạo giọng mới" class="relative z-[2] -ml-9 grid size-9 shrink-0 place-items-center rounded-full text-ink2 hover:text-ink">${icon('plus','size-4')}</a>`;
 const pins=NAV.slice(7).filter(n=>S.pins.includes(n[0]));
 side.innerHTML=NAV.slice(0,7).map(n=>n[0]==='voices'?`<div class="flex">${link(n,SIDE)}${plus}</div>`:link(n,SIDE)).join('')+(pins.length?`<p class="px-3 pt-4 pb-1 text-sm text-ink2">Đã ghim</p>`+pins.map(n=>link(n,SIDE)).join(''):'');side.prepend(hl);
 $('#all').innerHTML=NAV.map(n=>link(n,'class="flex h-12 min-w-0 items-center gap-2.5 rounded-2xl px-3 font-medium text-ink2 aria-[current=page]:bg-stage aria-[current=page]:text-ink"')).join('');
 const T='class="flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] leading-4 font-medium text-ink2 aria-[current=page]:text-ink"',tab=(i,l)=>link([navOf(i)[0],navOf(i)[1],l],T);
 $('#tabs').innerHTML=tab('home','Home')+tab('voices','Voices')+tab('text-to-speech','Đọc')+tab('assets','Assets')+`<button data-open="d-all" ${T}>${icon('all','size-5')}<span>Tất cả</span></button>`;
 $$('[data-nav]').forEach(a=>a.hash==='#'+view&&a.setAttribute('aria-current','page'))}
function mark(){const a=$('[aria-current]',side);if(!a||!a.offsetWidth)return;const still1=hl.style.opacity!=='1';if(still1)hl.style.transition='none';hl.style.translate=`${a.offsetLeft}px ${a.offsetTop}px`;hl.style.width=a.offsetWidth+'px';hl.style.height=a.offsetHeight+'px';hl.style.opacity=1;a.scrollIntoView({block:'nearest'});if(still1){hl.offsetWidth;hl.style.transition=''}}
function credit(){$$('[data-credit]').forEach(e=>e.textContent=vn(S.credits))}
function spend(n){if(n>S.credits){toast(`Cần ${vn(n)} Credit, bạn còn ${vn(S.credits)}. Nạp thêm để tiếp tục.`);return false}S.credits-=n;save();credit();return true}
$$('[data-name]').forEach(e=>e.textContent=user.name);$$('[data-email]').forEach(e=>e.textContent=user.email);$$('[data-face]').forEach(e=>e.textContent=(user.name.trim().split(/\s+/).at(-1)[0]||'K').toUpperCase());
$$('.account').forEach(p=>{const it=(a,ic,s,i)=>`<${a} data-item style="--i:${i}" class="flex items-center gap-3 px-3.5 py-2.5 text-left">${icon(ic,'size-5 text-ink2')}${s}</${a.split(' ')[0]}>`;
 p.innerHTML=`<div class="px-3.5 pt-2 pb-3 lg:hidden"><b class="block truncate font-medium">${esc(user.name)}</b><span class="block truncate text-sm text-ink2">${esc(user.email)}</span></div>`+it('button type="button" data-theme-btn','theme','Đổi sáng, tối',0)+it('a href="index.html#gia"','coin','Nạp Credit',1)+it('a href="index.html"','home','Trang giới thiệu',2)+it('button type="button" data-out','out',store.get('vox_user',null)?'Đăng xuất':'Đăng nhập',3)});

/* ---------- Phát thử ---------- */
let play=null,told=false;
function stopPlay(){window.stopMedia?.();if(!play)return;cancelAnimationFrame(play.raf);play.end?.();play=null}
/* tick(0..1) chạy theo thời lượng ước tính; nối âm thanh thật thì thay đồng hồ này bằng currentTime */
function startPlay(id,o,tick,end){const same=play?.id===id;stopPlay();if(same)return false;
 const ok=document.dispatchEvent(new CustomEvent('vox:play',{detail:{type:'preview',id,...o},cancelable:true}));if(ok&&!told){told=true;toast(DEMO)}
 const ms=(o.dur||secs(o.text,o.speed))*1000,t0=performance.now(),p=play={id,end};(function f(t){if(play!==p)return;const u=Math.min(1,Math.max(0,(t-t0)/ms));tick(u);if(u<1)p.raf=requestAnimationFrame(f);else stopPlay()})(t0);return true}
const playBtn=(name,c='')=>`<button type="button" data-play class="round-btn bg-btn text-btnink hover:bg-btn hover:opacity-85 ${c}" aria-label="Nghe ${esc(name)}">${icon('play')}</button>`;
const setBtn=(b,on)=>{if(!b)return;const u=$('use',b);u.setAttribute('href',on?'#i-pause':'#i-play');b.setAttribute('aria-label',b.getAttribute('aria-label').replace(on?'Nghe':'Dừng',on?'Dừng':'Nghe'))};
/* hình sóng dựng từ chính câu chữ: cao theo thanh điệu, thấp ở dấu cách */
function wavebar(text,n=48){let s='';const w=words(text),L=w.length||1;for(let i=0;i<n;i++){const u=i/n*L,k=TONE[toneOf(w[Math.floor(u)]||'a')],h=18+pitch(k,Math.min(u%1,k.at(-1)[0]))*62+((i*37)%17);s+=`<i style="height:${Math.min(100,h).toFixed(0)}%"></i>`}return`<span class="wb" aria-hidden="true">${s}</span>`}
const fillbar=(el,u)=>el.style.setProperty('--p',u*100+'%');

/* ---------- Trang chủ ---------- */
const draft=$('#draft'),hr=new Date().getHours();
$('#hello').textContent=`${hr<4?'Chào buổi tối':hr<11?'Chào buổi sáng':hr<14?'Chào buổi trưa':hr<18?'Chào buổi chiều':'Chào buổi tối'}${user.name==='Khách'?'':', '+user.name.trim().split(/\s+/).at(-1)}`;
draft.value=store.get('vox_draft','');let draftFrom='Text to Speech';
picker($('[data-picker=voice]'),{items:voiceItems,value:'theanh28-nu'});
picker($('[data-picker=speed]'),{items:['0.75','1','1.25','1.5'].map(v=>({v,label:v.replace('.',',')+'x'})),value:'1',onpick:()=>drawDraft()});
function drawDraft(){const n=draft.value.trim().length,over=n>4500;drawTones($('#tone'),words(draft.value),52,1,12);
 $('#cost').textContent=over?`${vn(n)} ký tự, tối đa 4.500 mỗi lần`:n?`${vn(n)} Credit, khoảng ${clock(secs(draft.value.trim(),+pickers.speed.value))}`:'';$('#cost').classList.toggle('text-err',over);
 $('#make').disabled=!n||over;$('#make').style.opacity=!n||over?.45:''}
draft.oninput=()=>{store.set('vox_draft',draft.value);if(!draft.value)draftFrom='Text to Speech';drawDraft()};
draft.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('#composer').requestSubmit()}};
$('#composer').onsubmit=e=>{e.preventDefault();const t=draft.value.trim();if(!t||$('#make').disabled)return;
 if(addJobs([{text:t,voice:pickers.voice.value,speed:+pickers.speed.value,from:draftFrom}])){draft.value='';draft.oninput()}};
/* cost để trống: 1 Credit mỗi ký tự; 0: công cụ chưa có giá */
function addJobs(list,cost=list.reduce((a,j)=>a+j.text.length,0)){if(cost&&!spend(cost))return false;
 list.forEach(j=>{const o={id:uid(),title:cut(j.text.split(/[.!?\n]/)[0]||j.text,60),at:Date.now(),busy:true,...j};S.jobs.unshift(o);
  document.dispatchEvent(new CustomEvent('vox:play',{detail:{type:'generate',...o},cancelable:true}));setTimeout(()=>{delete o.busy;save();jobs()},still.matches?300:1600)});
 save();jobs();return true}
S.jobs.forEach(j=>delete j.busy);
const jobSecs=j=>j.dur||secs(j.text,j.speed);
const hue=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7);
/* hình giữ chỗ: đường ngữ điệu của chính lời tả */
function picArt(j){const h=hue(j.text),w=words(j.text).slice(0,7);return`<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="size-full" aria-hidden="true"><rect width="100" height="100" fill="hsl(${h} 45% 16%)"/>${w.map((s,i)=>{const p=TONE[toneOf(s)];let d='';for(let k=0;k<=20;k++){const u=k/20;d+=(k?'L':'M')+(u*110-5).toFixed(1)+' '+((i+1.2)*100/(w.length+1)-(pitch(p,Math.min(u,p.at(-1)[0]))-.5)*34).toFixed(1)}return`<path d="${d}" fill="none" stroke="hsl(${h+i*24} 75% ${48+i*4}%)" stroke-width="7" stroke-linecap="round" opacity=".85"/>`}).join('')}</svg>`}
const BUSY='<span class="eq busy"><i style="height:50%"></i><i style="height:90%"></i><i style="height:65%"></i><i style="height:100%"></i><i style="height:45%"></i></span>',isPic=j=>j.kind==='image'||j.kind==='video';
const delBtn=(j,c='')=>`<button data-del class="round-btn bg-transparent text-ink2 ${c}" aria-label="Xóa ${esc(j.title)}">${icon('trash')}</button>`;
function row(j){const lead=j.busy?`<span class="grid size-10 shrink-0 place-items-center text-tone">${BUSY}</span>`:isPic(j)?`<span class="size-10 shrink-0 overflow-hidden rounded-xl">${picArt(j)}</span>`:j.kind==='text'?`<button data-read class="round-btn bg-stage" aria-label="Mở ${esc(j.title)}">${icon('stt')}</button>`:playBtn(j.title);
 return`<li data-id="${j.id}" class="flex items-center gap-3 border-b border-line py-3.5 sm:gap-4">${lead}
  <div class="min-w-0 grow"><b class="block truncate font-medium">${esc(j.title)}</b><p class="truncate text-sm text-ink2">${j.busy?'Đang tạo':[j.voice&&esc(voiceOf(j.voice).name),j.from,ago(j.at).toLowerCase()].filter(Boolean).join(', ')}</p></div>
  <div class="hidden w-44 shrink-0 md:block">${j.busy||isPic(j)||j.kind==='text'?'':wavebar(j.text)}</div><span class="w-10 shrink-0 text-right text-sm tabular-nums text-ink2">${j.kind==='image'?'':clock(jobSecs(j))}</span>
  <button data-down class="round-btn bg-transparent text-ink2 max-sm:hidden" aria-label="Tải ${esc(j.title)}" ${j.busy?'disabled':''}>${icon('down')}</button>${delBtn(j)}</li>`}
const tile=j=>`<li data-id="${j.id}" class="min-w-0"><div class="grid h-48 place-items-center rounded-[20px] bg-stage p-3 text-tone">${j.busy?BUSY:`<div class="relative max-h-full max-w-full overflow-hidden rounded-xl" style="aspect-ratio:${j.ratio};${j.ratio.split("/").reduce((a,b)=>a/b)>=1?'width:100%':'height:100%'}">${picArt(j)}${j.kind==='video'?`<span class="absolute right-2 bottom-2 rounded-full bg-black/70 px-2 text-sm text-white tabular-nums">${clock(j.dur)}</span>`:''}</div>`}</div><div class="mt-1 flex items-center gap-1"><b class="min-w-0 grow truncate font-medium">${esc(j.title)}</b>${delBtn(j,'-mr-2')}</div></li>`;
const lists=[];
function jobList(ul,o){lists.push({ul,...o});ul.addEventListener('click',e=>{const li=e.target.closest('[data-id]'),j=li&&S.jobs.find(x=>x.id===li.dataset.id);if(!j)return;
 if(e.target.closest('[data-play]')){const b=$('[data-play]',li),w=$('.wb',li);if(startPlay(j.id,{voice:j.voice,text:j.text,speed:j.speed||1,dur:j.dur},u=>fillbar(w,u),()=>{setBtn(b,false);fillbar(w,0)}))setBtn(b,true)}
 if(e.target.closest('[data-read]'))readText(j);
 if(e.target.closest('[data-down]'))j.kind==='text'?readText(j):toast('Chưa nối máy chủ nên chưa có tệp để tải.');
 if(e.target.closest('[data-del]')){const n=$$('[data-id]',ul).indexOf(li);S.jobs=S.jobs.filter(x=>x!==j);save();jobs();const d=$$('[data-del]',ul);(d[Math.min(n,d.length-1)]||$(`[data-view="${view}"] h1`)).focus({preventScroll:true});toast('Đã xóa tệp.')}})}
function jobs(){if(play&&S.jobs.some(j=>j.id===play.id))stopPlay();
 lists.forEach(l=>{if(l.ul.closest('[data-view]').dataset.view!==view)return;const a=S.jobs.filter(l.f||(()=>true)).slice(0,l.max||999);l.ul.innerHTML=a.map(l.gal?tile:row).join('')||`<li class="col-span-full py-12 text-center text-ink2">${l.empty}</li>`});
 $('#wipe').hidden=!['jobs','articles','orders','projects'].some(k=>S[k].some(x=>x.sample))}
jobList($('#jobs'),{f:j=>['Text to Speech','Templates'].includes(j.from),empty:'Chưa có tệp nào. Dán văn bản vào ô phía trên để tạo tệp đầu tiên.'});
jobList($('#recent'),{max:6,empty:'Chưa có tệp nào. Gõ một câu ở trên để bắt đầu.'});
$('#wipe').onclick=()=>{for(const k of['jobs','articles','orders','projects'])S[k]=S[k].filter(x=>!x.sample);save();cur=S.articles[0]?.id;sp=S.projects[0]?.id;jobs();arts();nview();orders();toast('Đã xóa dữ liệu mẫu.')};

/* ---------- Templates ---------- */
/* {{nhãn|giá trị gợi ý}} là chỗ trống để điền */
const TPL=[
 ['Video ngắn','Mở bán có hạn','adam-11labs-vi','Còn đúng {{Số lượng|50 suất}}. {{Sản phẩm|Bánh trung thu nhân sen}} mở bán lúc {{Giờ mở bán|8 giờ tối nay}}, hết là đóng đơn, không nhận thêm. Bạn nào hỏi hôm trước thì vào giỏ hàng luôn nhé.'],
 ['Video ngắn','Dùng thử rồi kể thật','adam-11labs-vi','Mình dùng {{Sản phẩm|chiếc nồi này}} được {{Thời gian|ba tuần}} rồi. Điểm thích nhất là {{Điểm thích|nấu cơm không dính đáy}}. Điểm chưa ưng là {{Điểm chưa ưng|nắp hơi nặng}}. Ai đang phân vân thì nghe hết video này.'],
 ['Video ngắn','Mẹo trong mười giây','vf_79a2ee0d8f2a','Đừng {{Việc hay làm sai|rửa nấm bằng cách ngâm nước}} nữa. Hãy {{Cách đúng|lau nhẹ bằng khăn ẩm}}, vì {{Lý do|nấm hút nước rất nhanh và sẽ mất vị}}. Lưu lại kẻo quên.'],
 ['YouTube','Mở đầu video','vf_3ccd84271188','Trong {{Độ dài|mười phút}} tới, bạn sẽ hiểu {{Chủ đề|vì sao Hội An hay ngập}}. Mình là {{Tên kênh|Khoa}}, và mình đã {{Đã làm gì|hỏi chuyện năm gia đình sống ven sông Hoài}} để làm video này.'],
 ['YouTube','Lời kết, mời đăng ký','vf_cb7086cb6f3e','Nếu video này giúp bạn {{Lợi ích|hiểu thêm một điều}}, hãy đăng ký kênh để không bỏ lỡ tập sau. Tập tới mình sẽ kể về {{Tập tới|chợ nổi Cái Răng}}. Hẹn gặp lại bạn.'],
 ['Kể chuyện','Mở chương sách nói','vf_3ccd84271188','Chương {{Số chương|một}}. {{Tên chương|Chuyến tàu cuối năm}}. Tác giả {{Tác giả|Nguyễn An}}. Người đọc xin mời bạn tìm một chỗ ngồi thoải mái, và chúng ta bắt đầu.'],
 ['Kể chuyện','Truyện đêm khuya','vf_5d654bb14423','Đêm ấy, {{Nơi chốn|xóm nhỏ ven sông}} mất điện từ sớm. {{Nhân vật|Ông Tư}} đang khép cửa thì nghe {{Âm thanh lạ|ba tiếng gõ rất khẽ}}. Ngoài kia không có ai, chỉ có một đôi dép ướt đặt ngay ngắn trước thềm.'],
 ['Kinh doanh','Lời chào tổng đài','vf_0f0d6731f4f7','Cảm ơn bạn đã gọi đến {{Tên công ty|Nha khoa An Bình}}. Để đặt lịch, bấm phím một. Để gặp nhân viên, bấm phím hai. Giờ làm việc của chúng tôi là từ {{Giờ mở cửa|8 giờ}} đến {{Giờ đóng cửa|18 giờ}}.'],
 ['Kinh doanh','Thông báo tại cửa hàng','vf_0f0d6731f4f7','Quý khách thân mến, {{Tên cửa hàng|siêu thị Hoa Sen}} sẽ đóng cửa sau {{Số phút|mười lăm phút}} nữa. Mời quý khách mang hàng đã chọn tới quầy thanh toán. Xin cảm ơn và hẹn gặp lại.'],
 ['Kinh doanh','Mời dự sự kiện','theanh28-nu','{{Tên sự kiện|Hội sách mùa xuân}} diễn ra vào {{Ngày|thứ bảy tuần này}} tại {{Địa điểm|phố sách Hà Nội}}. Vào cửa tự do. {{Điểm nhấn|Một trăm khách đầu tiên được tặng sổ tay}}.'],
 ['Giảng dạy','Vào bài giảng','vf_cb7086cb6f3e','Chào các em. Hôm nay chúng ta học {{Tên bài|về sáu thanh điệu của tiếng Việt}}. Cuối bài, các em sẽ {{Mục tiêu|phân biệt được thanh hỏi và thanh ngã}}. Trước hết, hãy nhắc lại {{Bài trước|bài hôm trước}}.'],
 ['Giảng dạy','Luyện nghe chép','vf_a06b5289c7cc','Bài nghe số {{Số bài|năm}}. Các em sẽ nghe {{Số lần|ba lần}}. Lần đầu chỉ nghe, lần hai chép lại, lần ba soát lỗi. Chuẩn bị giấy bút. Bắt đầu.']];
const HOLE=/\{\{([^|]+)\|([^}]+)\}\}/g,plainTpl=t=>t.replace(HOLE,'$2');let tcat='Tất cả',tpl=0;
$('#tcats').innerHTML=['Tất cả',...new Set(TPL.map(t=>t[0]))].map(c=>`<button data-c="${c}" aria-pressed="${c===tcat}" class="pill pill-soft shrink-0 aria-pressed:bg-btn aria-pressed:text-btnink">${c}</button>`).join('');
function tlist(){const q=plain($('#tq').value.trim()),l=TPL.map((t,i)=>[t,i]).filter(([t])=>(tcat==='Tất cả'||t[0]===tcat)&&plain(t.join(' ')).includes(q));
 $('#tlist').innerHTML=l.map(([t,i])=>`<button data-t="${i}" class="flex min-h-64 flex-col justify-between gap-8 rounded-tile bg-stage p-6 text-left transition-colors hover:bg-hover"><span class="heading text-[25px] [--sw:3]" data-say="${esc(cut(plainTpl(t[3]).split(/(?<=[.!?])\s/)[0],46))}"></span><span><b class="block font-medium">${t[1]}</b><span class="text-sm text-ink2">${t[0]}, ${voiceOf(t[2]).name}</span></span></button>`).join('')||'<p class="col-span-full rounded-tile bg-stage p-12 text-center text-ink2">Không có mẫu phù hợp. Thử từ khác như “chào” hoặc “sách”.</p>';
 $$('#tlist [data-say]').forEach(e=>{say(e,e.dataset.say,false);if(!still.matches)onSee(e,()=>e.classList.add('draw'))})}
$('#tcats').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;tcat=b.dataset.c;$$('#tcats button').forEach(x=>x.setAttribute('aria-pressed',x===b));tlist()};$('#tq').oninput=tlist;
$('#tlist').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tpl=+b.dataset.t;const t=TPL[tpl];$('#dt-h').textContent=t[1];
 $('#tfields').innerHTML=[...t[3].matchAll(HOLE)].map((m,i)=>`<div><label for="h${i}" class="mb-1 block text-sm text-ink2">${m[1]}</label><input id="h${i}" data-h="${i}" value="${esc(m[2])}" maxlength="90" class="h-11 w-full rounded-xl border border-line bg-raise px-3.5 outline-none transition-colors hover:border-ink3 focus:border-tone"></div>`).join('');tprev();$('#d-template').showModal()};
const filled=f=>{let i=0;return TPL[tpl][3].replace(HOLE,(_,k,d)=>f($(`#h${i}`)?.value.trim()||d,i++))};
function tprev(at){$('#tprev').innerHTML=filled((v,i)=>`<mark class="rounded-md px-1 text-ink transition-colors ${i===at?'bg-tone/45':'bg-tone/20'}">${esc(v)}</mark>`);const t=filled(v=>v);$('#tmeta').textContent=`${voiceOf(TPL[tpl][2]).name}, khoảng ${clock(secs(t))}, ${vn(t.length)} Credit`}
$('#tfields').addEventListener('input',e=>tprev(+e.target.dataset.h));$('#tfields').addEventListener('focusin',e=>tprev(+e.target.dataset.h));
$('#tform').onsubmit=e=>{e.preventDefault();draft.value=filled(v=>v);draftFrom='Templates';store.set('vox_draft',draft.value);pickers.voice.set(TPL[tpl][2]);$('#d-template').close();location.hash='text-to-speech';toast('Đã đưa kịch bản vào ô đọc.')};

/* ---------- Audio Native ---------- */
const COLORS=[['Tím','#7c5cff'],['Cam','#e8590c'],['Xanh lá','#2b8a3e'],['Xanh dương','#1971c2'],['Đen','#1f1f1f']];
let cur=S.articles[0]?.id;const art=()=>S.articles.find(a=>a.id===cur);
picker($('[data-picker=nvoice]'),{items:voiceItems,value:art()?.voice||VOICES[0].id,onpick:v=>{const a=art();if(a){a.voice=v;save();nview();arts()}}});
$('#ncolor').innerHTML=COLORS.map(([n,c],i)=>`<label class="grid size-10 cursor-pointer place-items-center rounded-full border-2 border-transparent has-checked:border-ink has-focus-visible:outline-2 has-focus-visible:outline-tone"><input type="radio" name="nc" value="${i}" class="sr-only" aria-label="${n}"><i class="size-7 rounded-full border border-line" style="background:${c}"></i></label>`).join('');
$('#nsize').innerHTML=[['full','Đầy đủ'],['mini','Gọn']].map(([v,l])=>`<button type="button" data-s="${v}" aria-pressed="false" class="h-10 grow rounded-xl font-medium text-ink2 aria-pressed:text-ink">${l}</button>`).join('');glide($('#nsize'),'rounded-xl bg-stage');
$('#ncolor').onchange=e=>{const a=art();if(a){a.color=+e.target.value;save();nview()}};$('#nsize').onclick=e=>{const b=e.target.closest('[data-s]'),a=art();if(b&&a){a.size=b.dataset.s;save();nview()}};
const code=a=>`<iframe src="https://voxlabs.top/native/${a.id}?voice=${a.voice}&color=${COLORS[a.color][1].slice(1)}&size=${a.size}" width="100%" height="${a.size==='full'?96:56}" title="Nghe bài viết"></iframe>`;
function nview(){stopPlay();const a=art();$('#nset').inert=!a;$('#nset').style.opacity=a?'':.4;
 if(!a){$('#ncode').textContent='';$('#nview').innerHTML='<div class="grid h-full min-h-80 place-items-center text-center text-ink2"><p>Chưa có bài viết nào.<br>Thêm bài đầu tiên để xem trình phát chạy trong bài.</p></div>';return}
 const c=COLORS[a.color][1],v=voiceOf(a.voice),full=a.size==='full',all=a.title+'. '+a.body;let k=0;
 const paras=a.body.split(/\n+/).filter(Boolean).map(p=>`<p class="mt-5">${p.split(/(?<=[.!?…])\s+/).map(s=>`<span data-k="${k++}" class="rounded transition-colors duration-300 box-decoration-clone">${esc(s)}</span>`).join(' ')}</p>`).join('');
 $('#nview').innerHTML=`<p class="text-sm text-ink2">${esc(a.site)}</p><h2 class="heading mt-2 text-[clamp(24px,3vw,34px)]">${esc(a.title)}</h2>
 <div id="np" class="mt-6 flex items-center gap-4 text-white ${full?'rounded-3xl p-4':'w-fit max-w-full rounded-full p-1.5 pr-5'}" style="background:${c}"><button type="button" data-play class="grid shrink-0 place-items-center rounded-full bg-white text-black ${full?'size-14':'size-10'}" aria-label="Nghe bài viết">${icon('play')}</button>
 ${full?`<div class="min-w-0 grow"><div class="flex justify-between gap-3 text-sm"><span class="truncate">Nghe bài viết, giọng ${v.name}</span><span data-t class="shrink-0 tabular-nums">0:00 / ${clock(secs(all))}</span></div><div class="mt-2 h-8">${wavebar(all,64)}</div></div>`:`<span class="font-medium">Nghe bài viết</span><span data-t class="text-sm tabular-nums opacity-85">${clock(secs(all))}</span>`}</div><div class="max-w-[62ch] text-[17px] leading-relaxed">${paras}</div>`;
 $('#ncode').textContent=code(a);pickers.nvoice.set(a.voice);$(`[name=nc][value="${a.color}"]`).checked=true;$$('#nsize button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===a.size));
 $('#np [data-play]').onclick=e=>{const b=e.currentTarget,w=$('#np .wb'),T=$('#np [data-t]'),sp=$$('#nview [data-k]'),len=sp.map(s=>s.textContent.length+1),sum=len.reduce((x,y)=>x+y,0),t0=T.textContent,d=secs(all);let on=-1;
  if(startPlay('n'+a.id,{voice:a.voice,text:all,speed:1},u=>{if(w)fillbar(w,u);T.textContent=full?`${clock(u*d)} / ${clock(d)}`:clock((1-u)*d);let q=(u*all.length-a.title.length-2),i=-1;while(q>=0&&i<len.length-1){i++;q-=len[i]}if(i!==on){if(sp[on])sp[on].style.background='';if(sp[i])sp[i].style.background=`color-mix(in srgb,${c} 32%,transparent)`;on=i}},()=>{setBtn(b,false);if(w)fillbar(w,0);T.textContent=t0;if(sp[on])sp[on].style.background=''}))setBtn(b,true)}}
function arts(){$('#nlist').innerHTML=S.articles.map(a=>`<li data-id="${a.id}" class="flex items-center gap-4 border-b border-line py-3.5"><button data-pick class="min-w-0 grow rounded-lg text-left" aria-pressed="${a.id===cur}"><b class="block truncate font-medium ${a.id===cur?'':'text-ink2'}">${esc(a.title)}</b><span class="block truncate text-sm text-ink2">${esc(a.site)}, ${voiceOf(a.voice).name}, ${clock(secs(a.body))}</span></button>
 <button data-on role="switch" aria-checked="${a.on}" class="switch" aria-label="Hiện trình phát trong bài ${esc(a.title)}"></button><button data-del class="round-btn bg-transparent text-ink2" aria-label="Xóa ${esc(a.title)}">${icon('trash')}</button></li>`).join('')||'<li class="py-12 text-center text-ink2">Chưa gắn bài nào.</li>'}
$('#nlist').onclick=e=>{const li=e.target.closest('[data-id]'),a=li&&S.articles.find(x=>x.id===li.dataset.id);if(!a)return;
 if(e.target.closest('[data-on]')){a.on=!a.on;save();e.target.closest('[data-on]').setAttribute('aria-checked',a.on);toast(a.on?'Đã bật trình phát trong bài.':'Đã tắt trình phát trong bài.')}
 else if(e.target.closest('[data-del]')){S.articles=S.articles.filter(x=>x!==a);if(cur===a.id)cur=S.articles[0]?.id;save();arts();nview();toast('Đã xóa bài viết.')}
 else if(e.target.closest('[data-pick]')){cur=a.id;arts();nview();$(`#nlist [data-id="${a.id}"] [data-pick]`).focus({preventScroll:true});$('#nview').scrollIntoView({block:'center',behavior:still.matches?'auto':'smooth'})}};
async function copy(text,b){let ok=true;try{await navigator.clipboard.writeText(text)}catch{ok=false}const s=$('span',b);s.textContent=ok?'Đã sao chép':'Chưa sao chép được';setTimeout(()=>s.textContent='Sao chép',1800)}
$('#ncopy').onclick=e=>copy($('#ncode').textContent,e.currentTarget);
$('#pbody').oninput=()=>{const n=$('#pbody').value.trim().length;$('#pcost').textContent=n?`${vn(n)} Credit, khoảng ${clock(secs($('#pbody').value.trim()))}`:'';err('pbody','')};
$('#aform').onsubmit=e=>{e.preventDefault();const t=$('#ptitle').value.trim(),s=$('#psite').value.trim().replace(/^https?:\/\//,'').replace(/\/.*$/,''),b=$('#pbody').value.trim();
 if(!check({ptitle:t?'':'Nhập tiêu đề bài viết.',psite:/^[^\s.]+(\.[^\s.]+)+$/.test(s)?'':'Nhập tên miền, ví dụ blog.cuaban.vn.',pbody:b.length>=40?'':'Dán nội dung bài, ít nhất 40 ký tự.'}))return;if(!spend(b.length))return;
 const a={id:uid(),on:true,title:t,site:s,voice:pickers.nvoice.value,color:0,size:'full',body:b};S.articles.unshift(a);cur=a.id;save();e.target.reset();$('#pcost').textContent='';$('#d-article').close();arts();nview();toast('Đã thêm bài viết.')};

/* ---------- Productions ---------- */
const SVC={dub:['Lồng tiếng','Dịch và thu giọng cho video','video/*'],sub:['Phụ đề','Tệp SRT khớp từng câu','video/*,audio/*'],text:['Chép lời','Văn bản có tên người nói','video/*,audio/*'],book:['Sách nói','Đạo diễn giọng cho cả cuốn','.txt,.docx,.pdf,.epub']};
const LANG={vi:'Tiếng Việt',en:'Tiếng Anh',ja:'Tiếng Nhật',ko:'Tiếng Hàn',zh:'Tiếng Trung',th:'Tiếng Thái',fr:'Tiếng Pháp'},langs=Object.entries(LANG).map(([v,label])=>({v,label}));
const STEPS=['Nhận tệp','Báo giá','Thực hiện','Bạn duyệt','Bàn giao'],WAIT=['Đang kiểm tra tệp','Chờ bạn duyệt báo giá','Đang thực hiện','Chờ bạn duyệt bản nháp','Đã bàn giao'];
let svc='dub',file=null;
picker($('[data-picker=olang]'),{items:langs,value:'vi',onpick:v=>pickers.oto.set(pickers.oto.value.filter(x=>x!==v))});picker($('[data-picker=oto]'),{items:langs,value:['en'],multi:true});
$('#osvc').innerHTML=Object.entries(SVC).map(([k,[n,d]])=>`<label class="cursor-pointer rounded-2xl border border-line bg-raise px-4 py-3 transition-colors hover:border-ink3 has-checked:border-ink has-focus-visible:outline-2 has-focus-visible:outline-tone"><input type="radio" name="svc" value="${k}" class="sr-only" ${k===svc?'checked':''}><b class="block font-medium">${n}</b><span class="block text-sm leading-snug text-ink2">${d}</span></label>`).join('');
function drop(){const kind={dub:'video',sub:'video hoặc âm thanh',text:'video hoặc âm thanh',book:'bản thảo TXT, DOCX, PDF hoặc EPUB'}[svc];$('#ofile').accept=SVC[svc][2];$('#otowrap').hidden=svc==='text'||svc==='book';
 $('#ofname').innerHTML=file?`<b class="max-w-full truncate font-medium">${esc(file.name)}</b><span class="text-sm text-ink2">${file.size<1048576?vn(file.size/1024)+' KB':(file.size/1048576).toFixed(1).replace('.',',')+' MB'}${file.len?', dài '+clock(file.len):''}. Bấm để đổi tệp</span>`:`${icon('up','size-6 text-ink2')}<b class="font-medium">Thả tệp vào đây hoặc bấm để chọn</b><span class="text-sm text-ink2">Nhận ${kind}</span>`}
$('#osvc').onchange=e=>{svc=e.target.value;file=null;$('#ofile').value='';drop()};
function take(f){if(!f)return;file={name:f.name,size:f.size};err('ofile','');drop();if(/^(video|audio)/.test(f.type)){const m=document.createElement('video'),u=URL.createObjectURL(f),me=file;m.preload='metadata';m.onloadedmetadata=()=>{if(isFinite(m.duration)&&file===me){me.len=m.duration;drop()}URL.revokeObjectURL(u)};m.onerror=()=>URL.revokeObjectURL(u);m.src=u}}
$('#ofile').onchange=e=>take(e.target.files[0]);const dz=$('#drop');
['dragover','dragleave','drop'].forEach(n=>dz.addEventListener(n,e=>{e.preventDefault();dz.classList.toggle('!border-tone',n==='dragover');if(n==='drop')take(e.dataTransfer.files[0])}));
$('#order').onsubmit=e=>{e.preventDefault();const two=svc==='dub'||svc==='sub';if(!check({ofile:file?'':'Chọn tệp cần xử lý.'}))return;if(two&&!pickers.oto.value.length){toast('Chọn ít nhất một ngôn ngữ cần dịch sang.');$('[data-picker=oto] button').focus();return}
 const o={id:uid(),svc,file:file.name,from:pickers.olang.value,to:two?pickers.oto.value:[],step:0,note:$('#onote').value.trim(),at:Date.now()};
 document.dispatchEvent(new CustomEvent('vox:order',{detail:{service:svc,file:$('#ofile').files[0]||null,...o},cancelable:true}));S.orders.unshift(o);save();file=null;e.target.reset();$(`[name=svc][value=${svc}]`).checked=true;drop();orders(o.id);toast('Đã lưu yêu cầu trong bản xem trước, chưa gửi đi.');$('#h-orders').scrollIntoView({block:'center',behavior:still.matches?'auto':'smooth'})};
function orders(open){$('#orders').innerHTML=S.orders.map((o,i)=>`<details class="faq border-b border-line" ${o.id===open||(!open&&i===0)?'open':''} data-id="${o.id}"><summary class="flex list-none items-center gap-4 py-4"><span class="min-w-0 grow"><b class="block truncate font-medium">${esc(o.file)}</b><span class="block truncate text-sm text-ink2">${SVC[o.svc][0]}${o.to.length?`, ${LANG[o.from]} sang ${o.to.map(l=>LANG[l].replace('Tiếng ','')).join(', ')}`:`, ${LANG[o.from]}`}</span></span><span class="shrink-0 text-right text-sm ${o.step===4?'text-ok':'text-ink2'}">${WAIT[o.step]}</span>${icon('plus','plus size-5 shrink-0 text-ink2')}</summary>
 <div class="pb-5"><ol class="grid grid-cols-5 gap-1.5">${STEPS.map((s,n)=>`<li class="text-[13px] leading-tight max-sm:text-xs ${n<=o.step?'':'text-ink2'}" ${n===o.step?'aria-current="step"':''}><i class="mb-2 block h-1.5 rounded-full ${n<o.step||o.step===4?'bg-ok':n===o.step?'bg-tone':'bg-line'}"></i>${s}</li>`).join('')}</ol>${o.note?`<p class="mt-4 text-sm text-ink2">Ghi chú: ${esc(o.note)}</p>`:''}<div class="mt-4 flex items-center justify-between text-sm text-ink2"><span>Gửi ${ago(o.at).toLowerCase()}</span><button data-del class="underline decoration-ink3 underline-offset-4 hover:text-ink">${o.step===4?'Xóa khỏi danh sách':'Hủy yêu cầu'}</button></div></div></details>`).join('')||'<p class="py-12 text-center text-ink2">Chưa có đơn nào. Gửi tệp đầu tiên để nhận báo giá.</p>'}
$('#orders').onclick=e=>{const b=e.target.closest('[data-del]');if(!b)return;const id=b.closest('[data-id]').dataset.id,done=S.orders.find(o=>o.id===id).step===4;S.orders=S.orders.filter(o=>o.id!==id);save();orders('');toast(done?'Đã xóa khỏi danh sách.':'Đã hủy yêu cầu.')};

/* ---------- Ads Engine ---------- */
const CHAN={tiktok:['TikTok',15],reels:['Facebook Reels',30],bumper:['YouTube Bumper',6],radio:['Radio',30]};let chans=['tiktok','reels'],vars=[];
$('#achan').innerHTML=Object.entries(CHAN).map(([k,[n,s]])=>`<button type="button" data-ch="${k}" aria-pressed="${chans.includes(k)}" class="${FIRST} py-2.5 aria-[pressed=false]:text-ink2"><b class="block font-medium">${n}</b><span class="text-sm text-ink2">${s} giây</span></button>`).join('');
$('#achan').onclick=e=>{const b=e.target.closest('[data-ch]');if(!b)return;const k=b.dataset.ch;chans=chans.includes(k)?chans.filter(x=>x!==k):[...chans,k];b.setAttribute('aria-pressed',chans.includes(k));err('achan','')};
const low=s=>s?s[0].toLowerCase()+s.slice(1):s,up=s=>s?s[0].toUpperCase()+s.slice(1):s,dot=s=>s.replace(/[.\s]+$/,'')+'.';
/* mỗi kiểu mở đầu: [câu ngắn, câu dẫn, câu thân] ghép tới khi gần đầy thời lượng của kênh */
const HOOK={
 'Đặt câu hỏi':d=>[`Bạn đã thử ${d.n} chưa?`,`${up(d.g)}.`,`Hợp nhất với ${d.w}, dùng một lần là hiểu vì sao nhiều người quay lại.`],
 'Gọi đúng người':d=>[`${up(d.w)} ơi, nghe này.`,`${up(d.n)}: ${low(d.g)}.`,'Không cần đổi thói quen, chỉ cần thử một lần trong hôm nay.'],
 'Nói thẳng':d=>[`${up(d.n)}. ${up(d.g)}.`,'Chỉ vậy thôi.',`Nếu bạn là ${d.w}, đây là thứ đáng để thử tuần này.`],
 'Kể chuyện':d=>[`Hôm đó tôi mới biết ${d.n}.`,`Thứ giữ tôi lại là ${low(d.g)}.`,`Từ đó, gặp ai là ${d.w} tôi cũng kể.`]};
const VC=['adam-11labs-vi','vf_cb7086cb6f3e','vf_79a2ee0d8f2a','theanh28-nu'];
$('#ad').onsubmit=e=>{e.preventDefault();const g=id=>$('#'+id).value.trim().replace(/[.\s]+$/,''),d={n:g('aname'),g:g('again'),w:low(g('awho')),c:g('acta')};
 if(!check({aname:d.n?'':'Nhập tên sản phẩm.',again:d.g?'':'Nhập một điểm khiến người ta muốn mua.',awho:d.w?'':'Nhập nhóm khách bạn muốn nhắm tới.',acta:d.c?'':'Nhập việc bạn muốn khách làm sau khi nghe.',achan:chans.length?'':'Chọn ít nhất một kênh.'}))return;
 vars=chans.flatMap(k=>Object.entries(HOOK).map(([h,f],i)=>{const [a,b,c]=f(d),lim=CHAN[k][1],end=dot(up(d.c));let t=a;for(const x of[b,c])if(secs(`${t} ${x} ${end}`)<=lim)t+=' '+x;if(secs(`${t} ${end}`)<=lim)t+=' '+end;return{id:uid(),k,h,text:t,voice:VC[i],on:i<1}}));
 avars();if(innerWidth<1280)$('#avars').scrollIntoView({behavior:still.matches?'auto':'smooth'});if(!still.matches)$$('#avars article').forEach((a,i)=>a.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:500,delay:Math.min(i,6)*50,easing:EASE,fill:'backwards'}))};
$('#ad').oninput=e=>err(e.target.id,'');
function avars(){stopPlay();$('#avars').innerHTML=vars.length?chans.filter(k=>vars.some(v=>v.k===k)).map(k=>`<h2 class="heading mt-4 text-2xl first:mt-0">${CHAN[k][0]}</h2>`+vars.filter(v=>v.k===k).map(v=>`<article data-id="${v.id}" class="rounded-tile border border-line p-5 has-[[data-ck]:checked]:border-ink3 has-[[data-ck]:checked]:bg-stage"><div class="flex items-center gap-3"><label class="flex grow cursor-pointer items-center gap-3 font-medium"><input type="checkbox" data-ck ${v.on?'checked':''} class="size-5 accent-[var(--c-tone)]">${v.h}</label><span data-len class="text-sm tabular-nums"></span>${playBtn(v.h)}</div>
 <textarea rows="2" aria-label="Lời quảng cáo, ${v.h}" class="mt-3 block w-full resize-none rounded-xl bg-transparent text-[17px] leading-relaxed outline-none [field-sizing:content]">${esc(v.text)}</textarea>
 <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-line"><i data-bar class="block h-full origin-left rounded-full"></i></div><div class="mt-3"><div data-vp aria-label="Giọng đọc, ${v.h}"></div></div></article>`).join('')).join(''):`<div class="grid min-h-80 place-items-center rounded-frame border border-dashed border-line p-8 text-center text-ink2 xl:min-h-[560px]"><p class="max-w-[38ch]">Bốn cách mở đầu cho mỗi kênh sẽ hiện ở đây. Bạn sửa lời, chọn giọng rồi tạo tệp cho những bản ưng nhất.<button type="button" id="adex" class="pill pill-soft mx-auto mt-5 flex">Điền ví dụ</button></p></div>`;
 $$('#avars article').forEach(a=>{const v=vars.find(x=>x.id===a.dataset.id),b=$('[data-vp]',a);picker(b,{items:voiceItems,value:v.voice,onpick:x=>v.voice=x});initMenus(b.parentElement);alen(a,v)});asum()}
function alen(a,v){const s=secs(v.text),lim=CHAN[v.k][1],over=Math.round(s)>lim,e=$('[data-len]',a),b=$('[data-bar]',a);e.textContent=over?`${Math.round(s)} giây, dài hơn ${Math.round(s)-lim} giây`:`${Math.round(s)} / ${lim} giây`;e.className='text-sm tabular-nums '+(over?'text-err':'text-ink2');b.style.width=Math.min(100,s/lim*100)+'%';b.style.background=over?'var(--c-err)':'var(--c-tone)'}
function asum(){const on=vars.filter(v=>v.on&&v.text.trim()),n=on.reduce((a,v)=>a+v.text.length,0);$('#abar').hidden=!vars.length;$('#asum').textContent=on.length?`Đã chọn ${on.length}, ${vn(n)} Credit`:'Chưa chọn bản nào';$('#amake').textContent=on.length?`Tạo ${on.length} tệp`:'Tạo tệp';$('#amake').disabled=!on.length;$('#amake').style.opacity=on.length?'':.45;$('#aall').textContent=on.length===vars.length?'Bỏ chọn hết':'Chọn hết'}
$('#avars').addEventListener('input',e=>{const a=e.target.closest('article'),v=a&&vars.find(x=>x.id===a.dataset.id);if(!v)return;if(e.target.matches('[data-ck]'))v.on=e.target.checked;else{v.text=e.target.value;alen(a,v)}asum()});
$('#avars').onclick=e=>{if(e.target.closest('#adex')){for(const i of['aname','again','awho','acta']){$('#'+i).value=$('#'+i).placeholder;err(i,'')}$('#ad').requestSubmit();return}
 const b=e.target.closest('[data-play]');if(!b)return;const a=b.closest('article'),v=vars.find(x=>x.id===a.dataset.id),bar=$('[data-bar]',a);if(startPlay(v.id,{voice:v.voice,text:v.text,speed:1},u=>bar.style.transform=`scaleX(${u})`,()=>{setBtn(b,false);bar.style.transform=''}))setBtn(b,true)};
$('#aall').onclick=()=>{const all=vars.every(v=>v.on);vars.forEach(v=>v.on=!all);$$('#avars [data-ck]').forEach(c=>c.checked=!all);asum()};
$('#amake').onclick=()=>{const on=vars.filter(v=>v.on&&v.text.trim()),name=$('#aname').value.trim();if(!addJobs(on.map(v=>({title:`${name}, ${CHAN[v.k][0]}, ${v.h.toLowerCase()}`,text:v.text.trim(),voice:v.voice,from:'Ads Engine'}))))return;location.hash='assets';toast(`Đang tạo ${on.length} tệp.`)};
