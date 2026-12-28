/* Mảnh ghép dùng chung cho dashboard và trang quản trị: hộp chọn, nhóm nút, báo lỗi, định dạng số. Nạp sau ui.js. */
const HOUR=36e5;
const uid=()=>'x'+Math.random().toString(36).slice(2,9);
const secs=(t,sp=1)=>Math.max(1,t.length/15/sp),clock=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const ago=t=>{const h=(Date.now()-t)/HOUR;return h<.02?'Vừa xong':h<1?Math.round(h*60)+' phút trước':h<24?Math.round(h)+' giờ trước':h<48?'Hôm qua':Math.round(h/24)+' ngày trước'};
const cut=(s,n)=>s.length>n?s.slice(0,n).replace(/\s+\S*$/,'').replace(/[,;:]$/,'')+'…':s;
const err=(id,m)=>{const i=$('#'+id),p=$(`#${id}-e`);if(p)p.textContent=m;if(i)m?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid')};
const check=o=>{let bad;for(const k in o){err(k,o[k]);if(o[k])bad??=k}if(bad){const i=$('#'+bad);(i?.matches('input,textarea')?i:$('button',i))?.focus()}return!bad};
const H1='heading text-[clamp(30px,3.6vw,44px)]',INP='h-13 w-full rounded-2xl border border-line bg-raise px-4 text-base outline-none transition-colors placeholder:text-ink3 hover:border-ink3 focus:border-tone aria-invalid:border-err',AREA='w-full resize-none rounded-2xl border border-line bg-raise px-4 py-3 text-base outline-none transition-colors [field-sizing:content] max-h-72 placeholder:text-ink3 hover:border-ink3 focus:border-tone aria-invalid:border-err';
/* nhóm nút chọn một, nền trượt theo */
function seg(box,opts,value,on){box.className='relative flex rounded-2xl bg-raise p-1';box.setAttribute('role','group');box.innerHTML=opts.map(([v,l])=>`<button type="button" data-s="${v}" aria-pressed="${v===value}" class="h-10 min-w-0 grow rounded-xl px-2 font-medium text-ink2 aria-pressed:text-ink">${l}</button>`).join('');glide(box,'rounded-xl bg-stage');
 const o={value,set(v){o.value=v;$$('button',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===v))}};box.onclick=e=>{const b=e.target.closest('[data-s]');if(b){o.set(b.dataset.s);on?.(o.value)}};return o}
const chips=(box,l,cur)=>box.innerHTML=l.map(([v,n])=>`<button data-c="${v}" aria-pressed="${v===cur}" class="pill pill-soft shrink-0 aria-pressed:bg-btn aria-pressed:text-btnink">${n}</button>`).join('');
function saveFile(name,text){const a=document.createElement('a'),u=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}

/* ---------- Hộp chọn ---------- */
const pickers={};
const option=(o,i=0)=>`<button type="button" role="option" data-item data-v="${o.v}" style="--i:${i}" class="group flex items-center gap-3 px-2.5 py-2.5 text-left"><span class="min-w-0 grow"><span class="block truncate font-medium">${esc(o.label)}</span>${o.sub?`<span class="block truncate text-sm text-ink2">${o.sub}</span>`:''}</span>${icon('check','size-5 shrink-0 text-tone opacity-0 group-aria-selected:opacity-100')}</button>`;
function picker(box,o){if(o.items[0]?.chip)return voicePicker(box,o);
 const{items,value,onpick,multi,label=box.getAttribute('aria-label')}=o,wide='wide'in box.dataset,p={value};
 box.className='relative';box.dataset.menu='';box.removeAttribute('aria-label');
 box.innerHTML=`<button type="button" class="${wide?'flex h-13 w-full rounded-2xl':'inline-flex h-11 rounded-full'} items-center gap-2.5 bg-raise px-4 text-left font-medium transition-colors hover:bg-hover" aria-haspopup="listbox" aria-expanded="false"><span class="sr-only">${label}: </span><span data-now class="flex min-w-0 grow items-center gap-2.5"></span><svg class="chev size-4 shrink-0 text-ink2"><use href="#i-chev"/></svg></button>
 <div data-panel hidden data-list data-auto role="listbox" aria-label="${label}" ${multi?'aria-multiselectable="true"':''} class="drop z-30 grid max-h-[340px] gap-0.5 overflow-y-auto overscroll-contain ${wide?'inset-x-0':'left-0 min-w-36'}">${items.map(option).join('')}</div>`;
 p.set=v=>{p.value=v;const on=multi?items.filter(o=>v.includes(o.v)):[items.find(o=>o.v===v)||items[0]];
  $('[data-now]',box).innerHTML=`<span class="truncate ${on.length?'':'text-ink3'}">${esc(on.map(o=>o.label).join(', '))||'Chọn ngôn ngữ'}</span>`;
  $$('[role=option]',box).forEach(b=>b.setAttribute('aria-selected',on.some(o=>o.v===b.dataset.v)))};
 $('[data-panel]',box).onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;
  if(multi)p.set(p.value.includes(v)?p.value.filter(x=>x!==v):[...p.value,v]);else{p.set(v);closeMenus();$('button',box).focus({preventScroll:true})}onpick?.(p.value)};
 p.box=box;p.set(value);if(box.dataset.picker)pickers[box.dataset.picker]=p;return p}
