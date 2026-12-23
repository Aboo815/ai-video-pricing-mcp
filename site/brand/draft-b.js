(()=>{
const D=document,zh=/^zh/.test(D.documentElement.lang),L=zh?"/zh":"";
const t=zh?{h:"花钱之前，先在这里算清楚",s:"拖一拖，看看一条成片到底要多少钱。",a:"镜头数",b:"每个镜头几秒",c:"每个镜头抽几次",r:"AI 视频小票",m:"Seedance 2.5，720p",k:"留下的秒数",w:"作废的秒数",o:"官方价",p:"PxRouter 特价",go:"打开完整计算器",of:"官方花费里",re:"都花在重抽上",
 g:["价格","算账工具","讲解","做视频"],here:"你在这里"}:null;
if(!t)return;
const R=[[["/zh/","比价雷达","所有模型的官方价和 PxRouter 价，放在一起对比。"],["/zh/models/seedance-2-6/","Seedance 2.6"],["/zh/models/seedance-2-6-flash/","Seedance 2.6 Flash"],["/zh/models/seedance-2-5/","Seedance 2.5"],["/zh/models/seedance-2-0/","Seedance 2.0"],["#px-models","全部 24 个模型"]],
[["/zh/tools/receipt/","AI 视频算账小票"],["/zh/tools/#mcp","算账机器人（MCP）"],["/zh/tools/#comfyui","ComfyUI 预算节点"],["/zh/tools/#skill","编程助手 Skill"]],
[["/zh/guides/seedance-2-5-cost-per-second/","2.5 每秒多少钱"],["/zh/guides/credits-vs-per-second/","买积分还是按秒付费？"]],
[["/zh/tools/#pxshow","不写代码做视频"]]];
const css=`
.pb,.pr{--ink:#0f172a;--mute:#52607a;--tint:#e9edf7;--in:#4f46e5;--red:#b91c1c;color:var(--ink)}
.pb *,.pr *{box-sizing:border-box}
.pb{margin:64px 0 72px;container-type:inline-size}
.pb h2{margin:0;font-size:34px;font-weight:800;line-height:1.15;letter-spacing:-.025em}
.pb .s{margin:8px 0 28px;font-size:17px;color:var(--mute)}
.pb .hero{display:grid;grid-template-columns:1fr 340px;gap:56px;padding:44px 52px 0 44px;border-radius:24px;background:var(--tint);overflow:hidden}
.pb .ctl{padding-bottom:44px}
.pb label{display:block;margin-bottom:26px;font-size:16px;font-weight:600}
.pb label span{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}
.pb output{font-size:26px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.pb input{-webkit-appearance:none;appearance:none;display:block;width:100%;height:28px;margin:0;background:none;cursor:pointer}
.pb input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(to right,var(--in) var(--v),#c5cde0 var(--v))}
.pb input::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-10px;border-radius:50%;background:#fff;border:0;box-shadow:0 1px 2px rgba(30,41,90,.25),0 4px 10px rgba(30,41,90,.22)}
.pb input::-moz-range-track{height:6px;border-radius:3px;background:linear-gradient(to right,var(--in) var(--v),#c5cde0 var(--v))}
.pb input::-moz-range-thumb{width:26px;height:26px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(30,41,90,.25),0 4px 10px rgba(30,41,90,.22)}
.pb input:focus-visible,.pb a:focus-visible,.pr a:focus-visible{outline:3px solid #a5b4fc;outline-offset:3px;border-radius:8px}
.pb .go{display:inline-block;margin-top:6px;padding:14px 22px;border-radius:12px;background:var(--in);color:#fff;font-size:16px;font-weight:700;text-decoration:none}.pb .go:hover{background:#4338ca}
.pb .rc{align-self:end;padding:30px 28px 34px;margin-bottom:-6px;background:#fff;font:500 15px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,"PingFang SC",monospace;font-variant-numeric:tabular-nums;box-shadow:0 1px 2px rgba(30,41,90,.08),0 18px 40px rgba(30,41,90,.16)}
.pb .rc{border-radius:4px 4px 0 0}
.pb .rc h3{margin:0;font:inherit;font-size:18px;font-weight:700;text-align:center}
.pb .rc p{margin:0;text-align:center;color:var(--mute);font-size:13px}
.pb .ln{margin:16px 0;border-top:1.5px dashed #a9b4c9}
.pb .r{display:flex;justify-content:space-between;gap:12px;padding:2px 0}.pb .r.x{color:var(--red)}
.pb .r.big{padding-top:6px;font-size:17px;font-weight:700;align-items:baseline}.pb .r.big b{font-size:28px;letter-spacing:-.04em}
.pb .no{font-size:14px!important;color:var(--ink)!important}.pb .no b{color:var(--red)}
.pb .row{display:grid;grid-template-columns:repeat(4,1fr);gap:32px;margin-top:40px}
.pb .it{display:block;color:var(--ink);text-decoration:none}
.pb .pic{display:flex;height:132px;margin-bottom:16px;padding:16px;border-radius:16px;background:var(--tint);overflow:hidden;transition:background .15s}.pb .it:hover .pic{background:#dde3f4}
.pb .it b{display:block;font-size:17px;font-weight:700;line-height:1.35;letter-spacing:-.01em}.pb .it:hover b{color:var(--in)}
.pb .it>span:last-child{display:block;margin-top:4px;font-size:14px;line-height:1.5;color:var(--mute)}
.pb .chat{flex-direction:column;justify-content:center;gap:8px;font-size:13px;line-height:1.4}.pb .chat i{font-style:normal;padding:8px 12px;border-radius:14px;max-width:92%}.pb .chat .q{align-self:flex-end;background:var(--in);color:#fff;border-bottom-right-radius:4px}.pb .chat .an{align-self:flex-start;background:#fff;border-bottom-left-radius:4px}
.pb .node{align-items:center;justify-content:center}.pb .node i{font-style:normal;flex:none;width:76px;padding:9px 10px 11px;border-radius:9px;background:#fff;font-size:12px;font-weight:700}.pb .node i::after{content:"";display:block;height:8px;margin-top:7px;border-radius:3px;background:#d5dcee}.pb .node i:last-child::after{height:20px;background:var(--in)}.pb .node svg{flex:0 1 40px;min-width:18px;height:36px}
.pb .bars{flex-direction:column;justify-content:center;gap:9px;font-size:12px;font-weight:600}.pb .bars i{font-style:normal;display:grid;grid-template-columns:42px 1fr;align-items:center;gap:8px}.pb .bars u{height:16px;border-radius:4px;background:#b9c3dc}.pb .bars i:nth-child(2) u{background:var(--in)}
.pb .eq{flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:800;line-height:1.2;letter-spacing:-.02em}.pb .eq i{font-style:normal;font-size:21px;color:#7a88a6;text-decoration:line-through;text-decoration-thickness:2px}.pb .eq em{font-style:normal;font-size:32px}
@container(max-width:840px){.pb .hero{grid-template-columns:1fr 300px;gap:32px;padding:32px 32px 0}.pb .row{grid-template-columns:1fr 1fr}}
@container(max-width:600px){.pb .hero{grid-template-columns:1fr;gap:0;padding:26px 22px 0;border-radius:20px}.pb .ctl{padding-bottom:28px}.pb .row{grid-template-columns:1fr;gap:26px}.pb h2{font-size:27px}.pb .it{display:grid;grid-template-columns:132px 1fr;gap:0 16px;align-items:center}.pb .pic{grid-row:1/3;height:104px;margin:0;padding:10px}.pb .it b{align-self:end}.pb .chat i{font-size:11px;padding:6px 9px;max-width:100%}.pb .node i{width:46px;padding:7px 7px 8px;font-size:11px}.pb .node svg{min-width:10px}.pb .eq i{font-size:17px}.pb .eq em{font-size:26px}.pb .it>span:last-child{align-self:start}}
.pr{position:fixed;top:92px;z-index:30;width:184px;max-height:calc(100vh - 116px);overflow:auto;scrollbar-width:none;font-size:14px;line-height:1.4}
.pr h3{margin:24px 0 4px;font-size:13px;font-weight:600;color:var(--mute)}.pr div:first-child h3{margin-top:0}
.pr ul{list-style:none;margin:0;padding:0}.pr li{margin:0}
.pr a{display:block;padding:6px 0 6px 14px;color:#334155;text-decoration:none;box-shadow:inset 2px 0 #dbe1ee}.pr a:hover{color:var(--ink);box-shadow:inset 2px 0 #94a3b8}
.pr a[aria-current]{color:var(--in);font-weight:700;box-shadow:inset 3px 0 var(--in)}.pr small{display:block;padding:0 0 8px 14px;color:var(--mute);font-size:12px;line-height:1.5;box-shadow:inset 3px 0 var(--in)}`;
const st=D.createElement("style");st.textContent=css;D.head.append(st);
const sl=(n,l,a,b,v)=>`<label><span>${l}<output id="pb-${n}o">${v}</output></span><input type="range" id="pb-${n}" min="${a}" max="${b}" value="${v}" aria-label="${l}"></label>`;
const it=(h,c,pic,b,s)=>`<a class="it" href="${L}${h}"><span class="pic ${c}" aria-hidden="true">${pic}</span><b>${b}</b><span>${s}</span></a>`;
const x=D.createElement("section");x.className="pb";x.id="px-map";x.dataset.nofx="";
x.innerHTML=`<h2>${t.h}</h2><p class="s">${t.s}</p><div class="hero"><div class="ctl">${sl("a",t.a,1,60,12)}${sl("b",t.b,4,30,5)}${sl("c",t.c,1,12,5)}<a class="go" href="${L}/tools/receipt/">${t.go}</a></div><div class="rc"><h3>${t.r}</h3><p>${t.m}</p><div class="ln"></div><div class="r"><span>${t.k}</span><span id="pb-k"></span></div><div class="r x"><span>${t.w}</span><span id="pb-w"></span></div><div class="ln"></div><div class="r"><span>${t.o}</span><span id="pb-of"></span></div><div class="r big"><span>${t.p}</span><b id="pb-p"></b></div><div class="ln"></div><p class="no">${t.of} <b id="pb-pc"></b> ${t.re}</p></div></div><div class="row">`
+it("/tools/#mcp","chat",'<i class="q">10 条多少钱？</i><i class="an">先算价，再生成。</i>',"算账机器人（MCP）","生成之前，先在 Claude 或 Cursor 里问一句。")
+it("/tools/#comfyui","node",'<i>算价</i><svg viewBox="0 0 40 36"><path d="M0 18h40" stroke="#4f46e5" stroke-width="2.5"/></svg><i>生成</i>',"ComfyUI 预算节点","先算价，再按预算上限生成。")
+it("/guides/seedance-2-5-cost-per-second/","bars",'<i>480p<u style="width:18%"></u></i><i>720p<u style="width:41%"></u></i><i>1080p<u style="width:100%"></u></i>',"2.5 每秒多少钱","清晰度越高，每秒贵多少。")
+it("/guides/credits-vs-per-second/","eq",'<i>1,000 积分</i><em>$ / 秒</em>',"买积分还是按秒付费？","把积分套餐换算成每秒价格再比。")+`</div>`;
(D.querySelector("section.calc-card")||D.querySelector("footer")).before(x);
const $=i=>D.getElementById("pb-"+i);let of=.231,de=.0435;
const fx=u=>window.PX&&PX.fx?PX.fx(u):"$"+u.toFixed(2);
function calc(){const a=+$("a").value,b=+$("b").value,c=+$("c").value,k=a*b,al=k*c;for(const i of"abc"){const e=$(i);$(i+"o").textContent=e.value;e.style.setProperty("--v",(e.value-e.min)/(e.max-e.min)*100+"%")}$("k").textContent=k;$("w").textContent=al-k;$("of").textContent=fx(al*of);$("p").textContent=fx(al*de);$("pc").textContent=Math.round((1-1/c)*100)+"%"}
x.addEventListener("input",calc);addEventListener("px:cur",calc);calc();
fetch("/pricing.json").then(r=>r.json()).then(j=>{const m=j.models.find(m=>m.id==="seedance-2.5").tiers.find(k=>k.resolution==="720p");of=m.official;de=m.volume_deal;calc()}).catch(()=>{});
const n=D.createElement("nav");n.className="pr";n.setAttribute("aria-label","站内目录");n.innerHTML=R.map((g,i)=>`<div><h3>${t.g[i]}</h3><ul>`+g.map(([h,b,s])=>{const c=h===location.pathname;return`<li><a href="${h}"${c?' aria-current="page"':""}>${b}</a>${c&&s?`<small>${s}</small>`:""}</li>`}).join("")+"</ul></div>").join("");
const place=()=>{const g=D.querySelector(".px-logo"),l=g?g.getBoundingClientRect().left:0;n.hidden=l<212;n.style.left=Math.max(14,l-232)+"px"};D.body.append(n);place();addEventListener("resize",place);
})();
