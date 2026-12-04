<script>
// ===== 工具函式 =====
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
function store(k,v){k="ai-robot-learning:"+k;try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));}catch(e){return null}}
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove("show"),1600)}
function table(tb){return `<div class="tablewrap"><table><thead><tr>${tb.h.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${tb.r.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}
function body(items){return items.map(it=>{
  if(it.p)return `<p>${it.p}</p>`; if(it.q)return `<div class="quote">${it.q}</div>`; if(it.note)return `<div class="note">${it.note}</div>`;
  if(it.table)return table(it.table); if(it.ul)return `<ul class="tight">${it.ul.map(l=>`<li>${l}</li>`).join("")}</ul>`;
  if(it.flow)return `<div class="flow">${esc(it.flow)}</div>`; return ""}).join("")}

// ===== 導覽 =====
const VIEWS=[["overview","總覽"],["topics","七大主題"],["threads","六條主線"],["cards","名詞閃卡"],["quiz","自我檢核"],["tool","決策小工具"],["script","講稿骨架"]];
const main=$("#main"), nav=$("#nav");
VIEWS.forEach(([id,label])=>{const b=document.createElement("button");b.role="tab";b.textContent=label;b.dataset.view=id;b.onclick=()=>{location.hash=id};nav.appendChild(b);
  const s=document.createElement("section");s.className="view";s.id="v-"+id;main.appendChild(s)});
function show(id){if(!VIEWS.some(v=>v[0]===id))id="overview";
  nav.querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected",b.dataset.view===id));
  main.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="v-"+id));
  if(RENDER[id]&&!RENDER[id].done){RENDER[id]();RENDER[id].done=true}
  window.scrollTo({top:0})}
window.addEventListener("hashchange",()=>show(location.hash.slice(1)));

// ===== 進度 =====
let done=store("done")||{};
function updProg(){const n=TOPICS.filter(t=>done[t.id]).length;$("#prog").style.width=(n/7*100)+"%";$("#progtxt").textContent=`${n} / 7`;
  document.querySelectorAll("#topictabs button").forEach(b=>b.classList.toggle("done",!!done[b.dataset.id]))}

const RENDER={};
// ---- 總覽 ----
RENDER.overview=()=>{$("#v-overview").innerHTML=`
<h2>從文字預測到可靠流程</h2>
<p class="lead">給已有開發與除錯經驗、正在導入 AI Agent 的工程師。從模型輸出一路看到系統驗收，每個主題都有完整解說，並可展開「工程深入」閱讀算式、介面契約或量測案例。</p>
<p>主題一、二說明模型怎麼讀資料。主題三、四把模型的提案接進可追查的流程。主題五、六處理時間與資源限制，最後用主題七把各層的結果串起來。</p>
<p><a class="btn primary" href="#topics">閱讀七大主題</a></p>
${table(OVERVIEW)}
<div class="quote">模型提出判斷，程式驗證條件並記錄實際結果。</div>
<footer>學習進度、閃卡與檢核紀錄保存在這台瀏覽器。</footer>`};

// ---- 七大主題 ----
RENDER.topics=()=>{const v=$("#v-topics");
  v.innerHTML=`<p class="eyebrow">模型基礎與工具 · 流程、部署與評估</p><div class="subtabs" id="topictabs">${TOPICS.map(t=>`<button data-id="${t.id}"><span class="dot"></span>${t.name.split("｜")[0]}</button>`).join("")}</div>
  <div class="toolbar"><input type="search" id="tsearch" placeholder="在目前主題內搜尋關鍵字，例如 LoRA、TTFT、Schema"><button class="btn small" id="openall">全部展開</button><button class="btn small" id="closeall">全部收合</button></div><div id="topicbody"></div>`;
  let cur=TOPICS.find(t=>t.id===store("topic"))?.id||"t1";
  const paint=()=>{const t=TOPICS.find(x=>x.id===cur);
    v.querySelectorAll("#topictabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.id===cur));
    $("#topicbody").innerHTML=`<div class="topic-head"><div><h2 style="margin-top:.4rem">${t.name}</h2><p class="lead"><b>一句話：</b>${t.one}</p></div>
      <button class="btn ${done[t.id]?"ok":""}" id="markdone">${done[t.id]?"✓ 已複習（點擊取消）":"標記為已複習"}</button></div>
      ${t.secs.map(s=>`<details class="sec" ${s.advanced?"":"open"}><summary><span>${s.t}</span></summary><div class="body">${body(s.body)}</div></details>`).join("")}
      <h3>易混淆點</h3><ul class="tight confuse">${t.confuse.map(c=>`<li>${c}</li>`).join("")}</ul>
      <div class="toolbar" style="justify-content:space-between;margin-top:1.2rem"><button class="btn" id="prevT" ${t.id==="t1"?"disabled":""}>← 上一主題</button><button class="btn primary" id="nextT" ${t.id==="t7"?"disabled":""}>下一主題 →</button></div>`;
    $("#markdone").onclick=()=>{done[t.id]=!done[t.id];store("done",done);updProg();paint();toast(done[t.id]?"已標記為已複習":"已取消標記")};
    $("#prevT").onclick=()=>{cur="t"+(parseInt(cur[1])-1);store("topic",cur);paint();window.scrollTo({top:0})};
    $("#nextT").onclick=()=>{cur="t"+(parseInt(cur[1])+1);store("topic",cur);paint();window.scrollTo({top:0})};
    $("#tsearch").value="";updProg()};
  v.querySelector("#topictabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;cur=b.dataset.id;store("topic",cur);paint()};
  $("#openall").onclick=()=>v.querySelectorAll("details.sec").forEach(d=>d.open=true);
  $("#closeall").onclick=()=>v.querySelectorAll("details.sec").forEach(d=>d.open=false);
  $("#tsearch").oninput=e=>{const q=e.target.value.trim().toLowerCase();let hit=0;v.querySelectorAll("details.sec").forEach(d=>{const m=!q||d.textContent.toLowerCase().includes(q);d.hidden=!m;if(m&&q){d.open=true;hit++}});
    if(q)toast(hit?`${hit} 個段落符合`:"沒有符合的段落")};
  paint()};

// ---- 六條主線 ----
RENDER.threads=()=>{$("#v-threads").innerHTML=`<p class="eyebrow">如果只能記住六件事</p><p class="lead">每條主線都在多個主題反覆出現。講給別人聽時，用這六條當骨架，再從各主題挑例子。</p>
 ${THREADS.map((t,i)=>`<div class="thread"><div class="n">${i+1}</div><div><h3>${t.t}</h3><p>${t.d}</p><div class="where">出現位置：${t.w}</div></div></div>`).join("")}`};

// ---- 名詞閃卡 ----
RENDER.cards=()=>{const v=$("#v-cards");let order=[...CARDS.keys()],i=0,known=store("known")||{},flipped=false;
  const paint=()=>{const idx=order[i],c=CARDS[idx];const left=order.length;
    v.innerHTML=`<p class="eyebrow">名詞閃卡 · 共 ${CARDS.length} 張</p><p class="lead">點卡片翻面。「會了」的卡片會從本輪移除；「再看」會留在本輪最後。紀錄只存在這台瀏覽器。</p>
    <div class="fc-stage">
      <div class="fc-stat">本輪剩 ${left} 張 · 第 ${i+1} 張 · 已標記會了 ${Object.keys(known).length} 個</div>
      <div class="fc ${flipped?"flipped":""}" id="fc" tabindex="0" role="button" aria-label="翻面"><div class="inner">
        <div class="face front"><div class="hint">名詞</div><div class="term">${c[0]}</div><div class="hint">點擊翻面看解釋</div></div>
        <div class="face back"><div class="hint">解釋</div><div>${c[1]}</div></div></div></div>
      <div class="fc-ctl"><button class="btn bad" id="again">再看</button><button class="btn ok" id="got">會了</button><button class="btn" id="shuffle">洗牌</button><button class="btn" id="reset">重置紀錄</button></div>
    </div>
    <h3 style="margin-top:2rem">全部名詞一覽</h3><div class="toolbar"><input type="search" id="csearch" placeholder="搜尋名詞或解釋"></div><div id="clist"></div>`;
    const list=q=>{$("#clist").innerHTML=`<div class="tablewrap"><table><thead><tr><th>名詞</th><th>一句話解釋</th><th>狀態</th></tr></thead><tbody>${CARDS.map((c,k)=>({c,k})).filter(({c})=>!q||(c[0]+c[1]).toLowerCase().includes(q)).map(({c,k})=>`<tr><td>${c[0]}</td><td>${c[1]}</td><td>${known[k]?'<span class="chip ok">會了</span>':'<span class="chip">未標記</span>'}</td></tr>`).join("")}</tbody></table></div>`};
    list("");$("#csearch").oninput=e=>list(e.target.value.trim().toLowerCase());
    const flip=()=>{flipped=!flipped;$("#fc").classList.toggle("flipped",flipped)};
    $("#fc").onclick=flip;$("#fc").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();flip()}};
    $("#got").onclick=()=>{known[idx]=true;store("known",known);order.splice(i,1);if(!order.length){order=[...CARDS.keys()];toast("本輪全部完成，重新開始一輪")}if(i>=order.length)i=0;flipped=false;paint()};
    $("#again").onclick=()=>{order.push(order.splice(i,1)[0]);if(i>=order.length)i=0;flipped=false;paint()};
    $("#shuffle").onclick=()=>{for(let k=order.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[order[k],order[j]]=[order[j],order[k]]}i=0;flipped=false;paint();toast("已洗牌")};
    $("#reset").onclick=()=>{known={};store("known",known);order=[...CARDS.keys()];i=0;flipped=false;paint();toast("已重置閃卡紀錄")}};
  paint()};

// ---- 自我檢核 ----
RENDER.quiz=()=>{const v=$("#v-quiz");let marks=store("marks")||{},onlyWrong=false;
  const applyFilter=()=>{v.querySelectorAll(".q").forEach(q=>{q.hidden=onlyWrong&&marks[q.dataset.k]!=="w"});const b=$("#qwrong");if(b)b.textContent=onlyWrong?"顯示全部":"只看答錯"};
  const paint=()=>{const r=Object.values(marks).filter(x=>x==="r").length,w=Object.values(marks).filter(x=>x==="w").length;
    v.innerHTML=`<p class="eyebrow">自我檢核 · ${QUIZ.length} 題</p><p class="lead">先在心裡作答，再按「看答案」比對，然後誠實標記。答錯後可在下方篩選，再回到相關主題複習。</p>
    <div class="score"><div><b>${r}</b><span>答對</span></div><div><b>${w}</b><span>答錯</span></div><div><b>${QUIZ.length-r-w}</b><span>未作答</span></div><div><b>${QUIZ.length?Math.round(r/QUIZ.length*100):0}%</b><span>掌握率</span></div><button class="btn small" id="qreset" style="align-self:center">重置</button><button class="btn small" id="qwrong" style="align-self:center">只看答錯</button></div>
    <div id="qlist">${QUIZ.map((q,k)=>`<div class="q ${marks[k]==="r"?"right":marks[k]==="w"?"wrong":""}" data-k="${k}"><div class="qt"><span class="no">Q${k+1}</span><span>${q[0]}</span></div>
      <div class="mark"><button class="btn small" data-act="show">看答案</button></div>
      <div class="ans" hidden><b>參考答案：</b>${q[1]}<div class="mark"><span>你答對了嗎？</span><button class="btn small ok" data-act="r">答對</button><button class="btn small bad" data-act="w">答錯</button></div></div></div>`).join("")}</div>`;
    $("#qlist").onclick=e=>{const b=e.target.closest("button");if(!b)return;const box=b.closest(".q"),k=box.dataset.k;
      if(b.dataset.act==="show"){const a=box.querySelector(".ans");a.hidden=!a.hidden;b.textContent=a.hidden?"看答案":"收起答案";return}
      marks[k]=b.dataset.act;store("marks",marks);const y=window.scrollY;paint();window.scrollTo({top:y});
      if(b.dataset.act==="r")toast("答對 ✓");else toast("已標記答錯")};
    $("#qreset").onclick=()=>{marks={};onlyWrong=false;store("marks",marks);paint();toast("已重置檢核紀錄")};
    $("#qwrong").onclick=()=>{const n=Object.values(marks).filter(x=>x==="w").length;if(!onlyWrong&&!n){toast("目前沒有答錯的題目");return}onlyWrong=!onlyWrong;applyFilter();toast(onlyWrong?`只顯示 ${n} 題答錯`:"顯示全部題目")};
    applyFilter()};
  paint()};

// ---- 決策小工具 ----
RENDER.tool=()=>{const v=$("#v-tool");let a={};
  const paint=()=>{v.innerHTML=`<p class="eyebrow">決策小工具</p>
    <p class="lead">先想一個你想改善的模型任務，再依序回答三個問題。</p>
    ${TOOL_Q.map(s=>`<div class="step"><b>${s.q}</b><div class="opts">${s.opts.map(([val,lab])=>`<button class="btn" data-k="${s.k}" data-v="${val}" aria-pressed="${a[s.k]===val}">${lab}</button>`).join("")}</div></div>`).join("")}
    <div id="dres"></div>
    <h3>三種常見的起點</h3>${table(TOOL_EXAMPLES)}`;
    v.querySelectorAll(".opts button").forEach(b=>b.onclick=()=>{a[b.dataset.k]=b.dataset.v;paint()});
    const answered=TOOL_Q.every(s=>a[s.k]);
    $("#dres").innerHTML=answered?`<div class="result"><h3>建議做法</h3>${decide(a).map(r=>`<p><span class="chip ${r.cls}">${r.tag}</span><b>${r.t}</b><br><span style="color:var(--muted)">${r.why}</span></p>`).join("")}<div class="quote">知識缺口用 RAG／API；行為缺口考慮微調；安全與權限由執行程式把關。</div><button class="btn" id="dreset">重新開始</button></div>`:`<p style="color:var(--muted)">回答完三題後會顯示建議。</p>`;
    const rb=$("#dreset");if(rb)rb.onclick=()=>{a={};paint()}};
  paint()};

// ---- 講稿 ----
RENDER.script=()=>{$("#v-script").innerHTML=`<p class="eyebrow">反芻分享用</p>
  <h2>三分鐘電梯版</h2>${SCRIPT3.map(p=>`<p>${p}</p>`).join("")}
  <h2>十五分鐘分享</h2><ul class="timeline">${SCRIPT15.map(s=>`<li><div class="t">${s[0]}</div><div><b>${s[1]}</b><br>${s[2]}</div></li>`).join("")}</ul>
  <h2>講解用的生活例子</h2>${table({h:["概念","自製例子","怎麼說"],r:ANALOGY})}
  <h2>從閱讀整理成分享</h2><ol><li>先讀「總覽」，再依序閱讀七個主題。</li><li>挑一個和工作相近的情境，從原始資料說到驗證結果。</li><li>用「三分鐘版」確認故事主線，再用十五分鐘版補上算例與工程取捨。</li></ol><p>名詞閃卡和自我檢核可按需要使用。</p>`};

show(location.hash.slice(1)||"overview");updProg();
</script>
