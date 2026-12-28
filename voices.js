/* Chọn giọng theo từng người: hộp danh sách, dòng giọng và menu ba chấm. Nạp sau kit.js, trước dashboard.js. */
const TRAIT={'theanh28-nu':'Rõ nét, hiện đại','adam-11labs-vi':'Trầm ấm, cuốn hút','vf_3ccd84271188':'Truyền cảm, kể chuyện','vf_0f0d6731f4f7':'Trong trẻo, chuẩn Hà Nội','vf_cb7086cb6f3e':'Tự nhiên, gần gũi','vf_79a2ee0d8f2a':'Trẻ trung, tự nhiên','vf_5d654bb14423':'Nhẹ nhàng, chất miền Nam','vf_a06b5289c7cc':'Đĩnh đạc, chất miền Bắc'};
const VC1=[['all','Tất cả'],['Nữ','Giọng nữ'],['Nam','Giọng nam'],['fav','Đã thích'],['mine','Của tôi']];
/* ảnh đại diện vân đá, cố định theo mã giọng */
function orb(v,c='size-11'){const s=[...v.id].reduce((a,x)=>(a*33+x.charCodeAt(0))%99991,5);return`<span class="orb ${c}" style="--a:${HUE[v.viz]};--turn:${s%360}deg;--x:${20+s%45}%;--y:${15+s%38}%" aria-hidden="true"></span>`}
const face=v=>`<span class="relative grid shrink-0">${orb(v)}${v.mine?`<span class="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-ink text-bg" title="Giọng riêng của bạn">${icon('lock','size-3')}<span class="sr-only">Giọng riêng của bạn. </span></span>`:`<span class="absolute -top-1 -right-1 text-ink" title="Giọng của thư viện VoxLabs">${icon('verify','size-[18px]')}<span class="sr-only">Giọng của thư viện VoxLabs. </span></span>`}</span>`;
function voiceRow(v,{on,use,c=''}={}){const n=esc(v.name);return`<li data-id="${v.id}" class="flex items-center gap-1 ${c}"><button type="button" data-use ${on==null?'':`aria-pressed="${on}"`} class="flex min-w-0 grow items-center gap-3.5 rounded-[18px] p-2 sm:p-2.5 text-left transition-colors hover:bg-hover aria-pressed:bg-stage">${face(v)}<span class="min-w-0 grow"><b class="block font-medium max-sm:leading-snug sm:truncate">${n}${TRAIT[v.id]?' - '+TRAIT[v.id]:''}</b><span class="block truncate text-sm text-ink2">${esc(v.desc)}</span></span>${S.favs.includes(v.id)?`<span class="shrink-0 text-err [--fill:currentColor]">${icon('heart','size-4')}<span class="sr-only">Đã thích</span></span>`:''}${on?icon('check','size-5 shrink-0 text-tone'):''}</button><button type="button" data-play class="round-btn bg-transparent max-sm:w-9" aria-label="Nghe ${n}">${icon('play')}</button><button type="button" data-more class="round-btn bg-transparent max-sm:w-9" aria-haspopup="menu" aria-label="Tùy chọn cho ${n}">${icon('dots')}</button></li>`}
const voiceFind=(c,q)=>VOICES.filter(v=>(c==='all'||(c==='fav'?S.favs.includes(v.id):c==='mine'?v.mine:v.g===c))&&plain(`${v.name} ${v.use} ${TRAIT[v.id]||''} ${v.desc} ${v.g}`).includes(plain(q.trim())));
const voiceNone=c=>`<li class="col-span-full px-6 py-14 text-center text-ink2">${c==='mine'?'Bạn chưa tạo giọng nào.':c==='fav'?'Mở menu ba chấm của một giọng rồi chọn “Thích” để giữ ở đây.':'Không có giọng phù hợp. Thử “tin tức” hoặc “miền Nam”.'}</li>`;
function voiceList(ul,pick,redraw){ul.addEventListener('click',e=>{const li=e.target.closest('[data-id]');if(!li)return;const v=voiceOf(li.dataset.id);
 if(e.target.closest('[data-use]'))pick(v);
 const p=e.target.closest('[data-play]');if(p){const o=$('.orb',li);if(startPlay('v'+v.id,{voice:v.id,text:`Xin chào, tôi là ${v.name}. Rất vui được đọc cho bạn nghe hôm nay.`},()=>{},()=>{setBtn(p,false);o.classList.remove('on')})){setBtn(p,true);o.classList.add('on')}}
 const m=e.target.closest('[data-more]');if(m)voiceMenu(m,v,()=>pick(v),redraw)})}

/* menu ba chấm: một tấm dùng chung, nằm trên cùng nên không bị khung cuộn cắt */
const vmenu=$('#vmenu');
function voiceMenu(b,v,pick,redraw){const fav=S.favs.includes(v.id),it=(k,ic,l)=>`<button type="button" role="menuitem" data-k="${k}" class="flex w-full items-center gap-3 rounded-[18px] px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--c-hl)] focus-visible:bg-[var(--c-hl)]">${icon(ic,'size-5 text-ink2')}<span>${l}</span></button>`;
 (b.closest('dialog')||document.body).append(vmenu);vmenu.innerHTML=`<div role="menu">${it('use','check','Dùng giọng này')}${it('fav','heart',fav?'Bỏ thích':'Thích')}${it('copy','copy','Sao chép mã giọng')}${v.mine?it('del','trash','Xóa giọng'):''}</div>`;
 vmenu.showPopover();const q=b.getBoundingClientRect(),box=b.closest('dialog')?.getBoundingClientRect(),h=vmenu.offsetHeight,up=q.bottom+h+8>innerHeight-(box?8:innerWidth<1024?70:8);
 vmenu.style.left=Math.max(8,q.right-vmenu.offsetWidth)+'px';vmenu.style.top=(up?q.top-h-4:q.bottom+4)+'px';const L=$$('[data-k]',vmenu);L[0].focus({preventScroll:true});
 const id=v.id,back=()=>{redraw();$(`[data-id="${id}"] [data-more]`,b.closest('dialog')||$(`[data-view="${view}"]`))?.focus({preventScroll:true})};
 vmenu.onkeydown=e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();L[(L.indexOf(document.activeElement)+d+L.length)%L.length].focus()}if(e.key==='Tab')vmenu.hidePopover()};
 vmenu.onclick=async e=>{const k=e.target.closest('[data-k]');if(!k)return;const a=k.dataset.k;
  if(a==='copy'){let ok=true;try{await navigator.clipboard.writeText(id)}catch{ok=false}$('span',k).textContent=ok?'Đã sao chép':'Chưa sao chép được';return setTimeout(()=>vmenu.matches(':popover-open')&&vmenu.hidePopover(),900)}
  vmenu.hidePopover();if(a==='use')pick();if(a==='fav'){S.favs=fav?S.favs.filter(x=>x!==id):[...S.favs,id];save();back()}if(a==='del'){dropVoice(id);back();toast('Đã xóa giọng.')}}}
document.addEventListener('scroll',()=>vmenu.matches(':popover-open')&&vmenu.hidePopover(),true);

/* hộp danh sách giọng, dùng chung cho mọi nút chọn giọng */
const dv=$('#d-voice');let dvcat='all',dvp=null;
function dvlist(){chips($('#dvc'),VC1,dvcat);$('#dvl').innerHTML=voiceFind(dvcat,$('#dvq').value).map(v=>voiceRow(v,{on:v.id===dvp.value})).join('')||voiceNone(dvcat)}
$('#dvq').oninput=dvlist;$('#dvc').onclick=e=>{const b=e.target.closest('[data-c]');if(b){dvcat=b.dataset.c;dvlist();$(`#dvc [data-c="${dvcat}"]`).focus()}};
voiceList($('#dvl'),v=>{const p=dvp;p.set(v.id);dv.close();p.onpick?.(v.id)},dvlist);
$('a',dv).onclick=()=>dv.close();
dv.addEventListener('close',()=>{if(play?.id[0]==='v')stopPlay()});
/* nút mở hộp; cùng cách dùng với picker(): .value và .set() */
function voicePicker(box,{value,onpick}){const wide='wide'in box.dataset,label=box.getAttribute('aria-label'),p={box,onpick};box.className='relative';box.removeAttribute('aria-label');
 box.innerHTML=`<button type="button" class="${wide?'flex h-15 w-full rounded-2xl px-3':'inline-flex h-11 max-w-full rounded-full pr-4 pl-1.5'} items-center gap-2.5 bg-raise text-left font-medium transition-colors hover:bg-hover" aria-haspopup="dialog"><span class="sr-only">${label}: </span><span data-now class="flex min-w-0 grow items-center gap-2.5"></span><svg class="size-4 shrink-0 text-ink2" aria-hidden="true"><use href="#i-chev"/></svg></button>`;
 p.set=id=>{const v=voiceOf(id);p.value=v.id;$('[data-now]',box).innerHTML=orb(v,wide?'size-10':'size-8')+(wide?`<span class="min-w-0"><span class="block truncate leading-5">${esc(v.name)}</span><span class="block truncate text-sm leading-5 font-normal text-ink2">${TRAIT[v.id]||esc(v.desc)}</span></span>`:`<span class="truncate">${esc(v.name)}</span>`)};
 $('button',box).onclick=()=>{dvp=p;dvcat='all';$('#dvq').value='';dvlist();dv.showModal();$('[aria-pressed=true]',$('#dvl'))?.scrollIntoView({block:'center'})};
 p.set(value);voicePicks.add(p);if(box.dataset.picker)pickers[box.dataset.picker]=p;return p}
