(()=>{
const D=document,lang=D.documentElement.lang.slice(0,2);
const T={
en:["Quick prices","What will one video cost?","Resolution","Length","s","Model","Direct","Deal","Direct: official channel, the steadier line. Deal: lowest price.","On this page","Copy link","Link copied","Close","Press {k} to bookmark","Official","Prices could not load. Try again later.","Updated","No model does this combination."],
zh:["快速查价","做一条视频要多少钱？","清晰度","时长","秒","模型","官方直连","特价","官方直连：官方渠道，更稳定。特价：价格最低。","本页内容","复制链接","链接已复制","关闭","按 {k} 收藏本页","官方价","价格加载失败，请稍后再试。","更新于","没有模型支持这个组合。"],
ja:["料金早見","動画1本の料金は？","解像度","長さ","秒","モデル","Direct","Deal","Direct：公式チャネルでより安定。Deal：最安値。","このページの内容","リンクをコピー","コピーしました","閉じる","{k} でブックマーク","公式","料金を読み込めませんでした。","更新日","この条件に対応するモデルはありません。"],
ko:["빠른 가격","영상 한 편 가격은?","해상도","길이","초","모델","Direct","Deal","Direct: 공식 채널, 더 안정적. Deal: 최저가.","이 페이지 내용","링크 복사","복사됨","닫기","{k} 로 북마크","공식가","가격을 불러오지 못했습니다.","업데이트","이 조합을 지원하는 모델이 없습니다."],
ru:["Быстрые цены","Сколько стоит одно видео?","Разрешение","Длина","с","Модель","Direct","Deal","Direct: официальный канал, стабильнее. Deal: самая низкая цена.","На этой странице","Копировать ссылку","Скопировано","Закрыть","{k} — в закладки","Официально","Не удалось загрузить цены.","Обновлено","Нет моделей для этого сочетания."],
pt:["Preços rápidos","Quanto custa um vídeo?","Resolução","Duração","s","Modelo","Direct","Deal","Direct: canal oficial, mais estável. Deal: o menor preço.","Nesta página","Copiar link","Link copiado","Fechar","{k} para favoritar","Oficial","Não foi possível carregar os preços.","Atualizado","Nenhum modelo atende a essa combinação."],
vi:["Giá nhanh","Một video giá bao nhiêu?","Độ phân giải","Thời lượng","giây","Mẫu","Direct","Deal","Direct: kênh chính thức, ổn định hơn. Deal: giá thấp nhất.","Trong trang này","Sao chép liên kết","Đã sao chép","Đóng","Nhấn {k} để lưu trang","Chính thức","Không tải được giá.","Cập nhật","Không có mẫu nào hỗ trợ lựa chọn này."]};
const t=T[lang]||T.en;
const SLUG={"seedance-2.6":"seedance-2-6","seedance-2.6-flash":"seedance-2-6-flash","seedance-2.5":"seedance-2-5","seedance-2.5-flat":"seedance-2-5-deal","seedance-2.5-flash":"seedance-2-5-flash","seedance-2.0":"seedance-2-0","seedance-2.0-fast":"seedance-2-0-fast","seedance-2.0-mini":"seedance-2-0-mini","wan-4.0":"happywan-wan-4","wan-3.0":"wan-3","minimax-h3":"minimax-hailuo-h3"};
const RES=["480p","720p","1080p","4k"],SEC=[5,10,15,30];
const ls={get(k){try{return localStorage.getItem(k)}catch(e){}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const ev=(n,p)=>{try{window.gtag&&gtag("event",n,p||{})}catch(e){}};
const el=(n,c,x)=>{const e=D.createElement(n);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const m0=location.hash.match(/^#cost-(480p|720p|1080p|4k)-(5|10|15|30)s$/);
let res=m0?m0[1]:"720p",sec=m0?+m0[2]:10,data=null,loading=0;
const css=el("style");css.textContent=`
.pxq-btn{position:fixed;right:0;top:50%;z-index:40;transform:translateY(-50%);writing-mode:vertical-rl;padding:14px 9px;border:0;border-radius:10px 0 0 10px;background:#4f46e5;color:#fff;font-weight:700;font-size:14px;line-height:1.2;font-family:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(15,23,42,.18)}
.pxq{position:fixed;right:16px;top:84px;z-index:45;width:296px;max-height:calc(100vh - 104px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;padding:16px;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 8px 28px rgba(15,23,42,.12);font-size:14px;line-height:1.4}
.pxq[hidden],.pxq-btn[hidden]{display:none}
.pxq *{box-sizing:border-box}
.pxq-h{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;font-size:16px;font-weight:800;margin:0 0 10px}
.pxq-x{position:absolute;top:14px;right:16px;z-index:1;border:0;background:none;color:#475569;font-size:22px;line-height:1;width:32px;height:32px;margin:-6px -8px 0 0;cursor:pointer}
.pxq-g{display:flex;gap:4px;margin:0 0 8px;padding:0;border:0}
.pxq-g button{flex:1;min-height:34px;padding:4px 2px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#334155;font-weight:600;font-size:13px;line-height:1;font-family:inherit;cursor:pointer}
.pxq-g button[aria-pressed=true]{background:#0f172a;border-color:#0f172a;color:#fff}
.pxq table{width:100%;min-width:0;border-collapse:collapse;margin:4px 0 8px;font-size:13px;table-layout:auto}
.pxq th{padding:6px 2px;text-align:right;font-size:12px;font-weight:600;color:#475569;background:none;border:0;border-bottom:1px solid #e2e8f0;text-transform:none;letter-spacing:0;white-space:nowrap}
.pxq td{padding:7px 2px;text-align:right;border:0;border-bottom:1px solid #f1f5f9;white-space:nowrap;font-variant-numeric:tabular-nums;background:none}
.pxq th+th,.pxq td+td{padding-left:10px}.pxq th:first-child,.pxq td:first-child{text-align:left;white-space:normal}
.pxq td a{color:#4338ca;font-weight:600;text-decoration:none}.pxq td a:hover{text-decoration:underline}
.pxq td s{display:block;color:#64748b;font-size:11px;font-weight:400}
.pxq td b{color:#047857}
.pxq p{margin:6px 0;font-size:12px;color:#475569}
.pxq details{margin:0 0 12px;border-bottom:1px solid #e2e8f0;padding-bottom:10px}
.pxq summary{font-weight:700;cursor:pointer;padding-right:36px}.pxq-n{padding-right:36px}
.pxq details button{display:block;width:100%;padding:6px 0;border:0;background:none;text-align:left;color:#334155;font:inherit;font-size:13px;cursor:pointer}.pxq details button:hover{color:#4338ca}
.pxq-s{position:sticky;bottom:0;width:100%;box-shadow:0 10px 0 8px #fff;min-height:40px;border:0;border-radius:10px;background:#4f46e5;color:#fff;font-weight:700;font-size:14px;line-height:1;font-family:inherit;cursor:pointer}
.pxq button:focus-visible,.pxq a:focus-visible,.pxq-btn:focus-visible,.pxq summary:focus-visible{outline:3px solid #a5b4fc;outline-offset:2px}
@media(max-width:760px){.pxq-btn{top:auto;bottom:16px;right:14px;transform:none;writing-mode:horizontal-tb;border-radius:999px;padding:13px 18px}.pxq{left:0;right:0;top:auto;bottom:0;width:auto;max-height:78vh;border-radius:16px 16px 0 0;padding-bottom:calc(16px + env(safe-area-inset-bottom))}.pxq-g button{min-height:42px}.pxq-k{display:none}}
@media print{.pxq,.pxq-btn{display:none}}`;
D.head.append(css);
const btn=el("button","pxq-btn",t[0]);btn.type="button";btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls","pxq");
const box=el("aside","pxq");box.id="pxq";box.hidden=true;box.dataset.nofx="";box.setAttribute("aria-label",t[0]);
const h=el("div","pxq-h",t[1]),x=el("button","pxq-x","×");x.type="button";x.setAttribute("aria-label",t[12]);
const group=(label,list,cur,name,pick)=>{const g=el("div","pxq-g");g.setAttribute("role","group");g.setAttribute("aria-label",label);list.forEach(v=>{const b=el("button","",name(v));b.type="button";b.setAttribute("aria-pressed",v===cur);b.onclick=()=>{g.querySelectorAll("button").forEach(o=>o.setAttribute("aria-pressed",o===b));pick(v);draw();ev("quick_price",{resolution:res,seconds:sec})};g.append(b)});return g};
const out=el("div");out.setAttribute("aria-live","polite");
const toc=el("details");toc.append(el("summary","",t[9]));const list=el("div");toc.append(list);
const share=el("button","pxq-s",t[10]);share.type="button";
const key=el("p","pxq-k",t[13].replace("{k}",/Mac/.test(navigator.platform)?"⌘D":"Ctrl+D"));
box.append(x,toc,h,group(t[2],RES,res,v=>v==="4k"?"4K":v,v=>res=v),group(t[3],SEC,sec,v=>v+(lang==="vi"?" ":"")+t[4],v=>sec=v),out,share,key);
D.body.append(btn,box);
const fx=u=>window.PX&&PX.fx?PX.fx(u):"$"+(u<1?u.toFixed(3):u.toFixed(2));
function draw(){
 if(!data)return;
 const rows=[];
 for(const m of data.models){
  const k=m.tiers.find(a=>a.resolution===res);
  if(!k||!SLUG[m.id]||sec<(m.min_seconds||0)||sec>m.max_seconds)continue;
  const flat=m.billing==="volume_flat_per_clip",dl=k.volume_deal==null?null:flat?k.volume_deal:k.volume_deal*sec,di=k.enterprise_direct==null?null:k.enterprise_direct*sec;
  if(dl==null&&di==null)continue;
  rows.push([m,k.official==null?null:k.official*sec,di,dl,Math.min(dl??1/0,di??1/0)]);
 }
 rows.sort((a,b)=>a[4]-b[4]);
 out.textContent="";
 if(!rows.length){out.append(el("p","",t[17]));return}
 const tb=el("table"),hr=el("tr");[t[5],t[6],t[7]].forEach(v=>{const c=el("th","",v);c.scope="col";hr.append(c)});
 const th=el("thead");th.append(hr);const b=el("tbody");
 rows.forEach(([m,o,di,dl])=>{const r=el("tr"),c=el("td"),a=el("a","",m.name);a.href=(lang==="zh"?"/zh":"")+"/models/"+SLUG[m.id]+"/";c.append(a);if(o)c.append(el("s","",t[14]+" "+fx(o)));
  const d=el("td","",di==null?"–":fx(di)),e=el("td");e.append(dl==null?"–":el("b","",fx(dl)));r.append(c,d,e);b.append(r)});
 tb.append(th,b);out.append(tb,el("p","",t[8]),el("p","",t[16]+" "+data.updated_at));
}
async function load(){if(data||loading)return;loading=1;try{const r=await fetch("/pricing.json");if(!r.ok)throw 0;data=await r.json();draw()}catch(e){out.textContent="";out.append(el("p","",t[15]))}loading=0}
function index(){list.textContent="";const seen=new Set;D.querySelectorAll("main .model-card .model-name,main h2").forEach(e=>{const s=e.textContent.trim();if(!e.offsetParent||!s||seen.has(s))return;seen.add(s);const b=el("button","",s);b.type="button";b.onclick=()=>{if(innerWidth<1880)show(false);const y=(e.closest(".model-card")||e).getBoundingClientRect().top+scrollY-90;scrollTo({top:y,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})};list.append(b)});toc.hidden=!seen.size;h.classList.toggle("pxq-n",toc.hidden)}
toc.addEventListener("toggle",()=>{if(toc.open)index()});
function show(on,user){box.hidden=!on;btn.hidden=on;btn.setAttribute("aria-expanded",on);if(on){load();index()}if(user){ls.set("px-quick",on?"1":"0");if(on){ev("quick_open");x.focus({preventScroll:true})}else btn.focus({preventScroll:true})}}
btn.onclick=()=>show(true,1);x.onclick=()=>show(false,1);
D.addEventListener("keydown",e=>{if(e.key==="Escape"&&!box.hidden&&box.contains(D.activeElement))show(false,1)});
share.onclick=async()=>{const u=location.origin+location.pathname+"#cost-"+res+"-"+sec+"s";ev("quick_share",{resolution:res,seconds:sec});try{if(navigator.share&&matchMedia("(pointer:coarse)").matches)return await navigator.share({title:D.title,url:u});await navigator.clipboard.writeText(u);share.textContent=t[11];setTimeout(()=>share.textContent=t[10],1600)}catch(e){if(e.name!=="AbortError"){location.hash=u.split("#")[1]}}};
addEventListener("px:cur",draw);
if(m0)show(true);else if(innerWidth>=1880&&ls.get("px-quick")!=="0")(window.requestIdleCallback||setTimeout)(()=>show(true));
})();
