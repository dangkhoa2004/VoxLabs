/* PWA: đăng ký service worker, nút cài ứng dụng, báo mất mạng, màu thanh trạng thái theo giao diện. Nạp sau cùng. */
(()=>{
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

const bar=$('meta[name=theme-color]'),paint=()=>bar.content=root.dataset.theme==='light'?'#fafafa':'#0a0a0a';paint();new MutationObserver(paint).observe(root,{attributes:true,attributeFilter:['data-theme']});

addEventListener('offline',()=>toast('Mất mạng. Bạn vẫn xem được các trang đã lưu.'));
addEventListener('online',()=>toast('Đã có mạng trở lại.'));

/* nút [data-install] chỉ hiện khi cài được */
const show=on=>$$('[data-install]').forEach(b=>b.hidden=!on),app=matchMedia('(display-mode: standalone)').matches||navigator.standalone,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);let ask=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;show(true)});
addEventListener('appinstalled',()=>{ask=null;show(false);toast('Đã cài VoxLabs.')});
if(ios&&!app)show(true);
/* iPhone, iPad không cho trang tự mở hộp cài nên chỉ cách làm */
function guide(){let d=$('#d-ios');if(!d){document.body.insertAdjacentHTML('beforeend',`<dialog id="d-ios" class="w-[min(400px,calc(100vw-32px))] rounded-tile bg-raise p-6 text-ink" aria-labelledby="di-h"><h2 id="di-h" class="heading text-2xl">Cài VoxLabs</h2><ol class="mt-4 grid list-decimal gap-2 pl-5"><li>Bấm nút Chia sẻ của trình duyệt.</li><li>Chọn “Thêm vào MH chính”.</li><li>Bấm “Thêm”.</li></ol><button type="button" class="pill pill-main mt-6 w-full">Đã hiểu</button></dialog>`);d=$('#d-ios');$('button',d).onclick=()=>d.close()}d.showModal()}
document.addEventListener('click',async e=>{if(!e.target.closest('[data-install]'))return;if(ask){const p=ask;ask=null;show(false);await p.prompt()}else if(ios)guide()});
})();
