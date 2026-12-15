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
  if(it.lossChart)return lossChart();
  if(it.diagram)return diagramMarkup(it.diagram);
  if(it.flow)return `<div class="flow">${esc(it.flow)}</div>`; return ""}).join("")}

function lossChart(){
  const rows=[["第 2 輪",.72,.79],["第 6 輪",.41,.96]];
  return `<figure class="topic-visual loss-chart">
    <figcaption>訓練 Loss 下降，驗證 Loss 反而上升</figcaption>
    <div class="loss-key"><span>訓練 Loss</span><span>驗證 Loss</span></div>
    ${rows.map(([label,train,validation])=>`<div class="loss-row"><b>${label}</b><div>
      ${[train,validation].map((value,i)=>`<div class="loss-track" aria-label="${i?"驗證":"訓練"} Loss ${value}">
        <span style="--bar:${value/1.2*100}%"></span><strong>${value.toFixed(2)}</strong></div>`).join("")}
    </div></div>`).join("")}
    <p class="visual-caption">自製示意。每條橫條都使用相同刻度（0–1.2）。</p>
  </figure>`;
}

function diagramMarkup(diagram,id=""){
  const steps=diagram.frames.map(([label],i)=>`<li data-visual-node="${i}"><span aria-hidden="true">${i+1}</span><b>${esc(label)}</b></li>`).join("");
  const mask=`<table class="attention-mask"><caption class="sr-only">查詢位置可讀取哪些鍵位置</caption>
    <thead><tr><th scope="col">查詢</th>${[1,2,3,4].map(n=>`<th scope="col">鍵 ${n}</th>`).join("")}</tr></thead>
    <tbody>${[1,2,3,4].map(row=>`<tr data-visual-node="${row-1}"><th scope="row">位置 ${row}</th>
      ${[1,2,3,4].map(column=>column<=row?'<td class="visible-key"><span aria-hidden="true">✓</span><span class="sr-only">可見</span></td>':'<td><span aria-hidden="true">×</span><span class="sr-only">遮罩</span></td>').join("")}</tr>`).join("")}</tbody></table>
    <p class="visual-legend">✓ 可見　× 遮罩</p>`;
  const diagramBody=diagram.kind==="convolution"?`
    <div class="conv">
      <div class="conv-label">輸入像素</div>
      <div class="conv-grid conv-input">${[2,2,6,6].map(value=>`<b>${value}</b>`).join("")}<span class="conv-window" aria-hidden="true"></span></div>
      <div class="conv-label">卷積核 [−1, 1] ↓</div>
      <div class="conv-grid conv-output">${[0,4,0].map((value,i)=>`<b data-visual-node="${i}">${value}</b>`).join("")}</div>
    </div>`:diagram.kind==="causal"?mask:`${diagram.kind==="lora"?'<div class="visual-input">輸入 x ↓</div>':""}<ol class="visual-flow ${diagram.kind||""}" style="--steps:${diagram.frames.length}" aria-label="流程">${steps}</ol>`;
  return `<figure class="topic-visual" ${id?`id="${id}"`:""} data-frame="0">
    <figcaption>${esc(diagram.title)}</figcaption>
    <span class="visual-legend">自製教學示意</span>
    ${diagramBody}
    <p class="visual-caption" aria-live="polite"></p>
    <div class="visual-controls">
      <button type="button" class="btn small" data-visual-action="previous">上一步</button>
      <button type="button" class="btn small" data-visual-action="next">下一步</button>
      <button type="button" class="btn small" data-visual-action="play">播放示意</button>
      <span class="visual-count"></span>
    </div>
  </figure>`;
}

function connectTopicDiagram(figure,diagram){
  const nodes=[...figure.querySelectorAll("[data-visual-node]")];
  const previous=$('[data-visual-action="previous"]',figure);
  const next=$('[data-visual-action="next"]',figure);
  const play=$('[data-visual-action="play"]',figure);
  const caption=$(".visual-caption",figure);
  const last=diagram.frames.length-1;
  let frame=0;
  let timer=null;
  function paint(){
    figure.dataset.frame=frame;
    nodes.forEach((node,i)=>node.setAttribute("aria-current",i===frame?"step":"false"));
    caption.textContent=diagram.frames[frame][1];
    $(".visual-count",figure).textContent=`${frame+1} / ${diagram.frames.length}`;
    previous.disabled=frame===0;
    next.disabled=frame===last;
    play.textContent=timer===null?"播放示意":"暫停播放";
  }
  function pause(){
    if(timer===null)return;
    clearInterval(timer);
    timer=null;
    paint();
  }
  previous.onclick=()=>{pause();frame--;paint();if(previous.disabled)next.focus()};
  next.onclick=()=>{pause();frame++;paint();if(next.disabled)previous.focus()};
  play.onclick=()=>{
    if(timer!==null){pause();return}
    if(frame===last)frame=0;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer=setInterval(()=>{
      frame++;
      if(frame===last)pause();
      else paint();
    },reduced?4200:2600);
    paint();
  };
  paint();
  return pause;
}

// ===== 導覽 =====
const VIEWS=[["overview","總覽"],["topics","七大主題"],["threads","六條主線"],["cards","名詞閃卡"],["quiz","自我檢核"],["tool","決策小工具"],["script","講稿骨架"]];
const main=$("#main"), nav=$("#nav");
let pauseTopicDiagram=()=>{};
VIEWS.forEach(([id,label])=>{
  const b=document.createElement("button");
  b.type="button";b.role="tab";b.id="tab-"+id;b.textContent=label;b.dataset.view=id;
  b.setAttribute("aria-controls","v-"+id);b.onclick=()=>{location.hash=id};nav.appendChild(b);
  const s=document.createElement("section");
  s.className="view";s.id="v-"+id;s.setAttribute("role","tabpanel");
  s.setAttribute("aria-labelledby",b.id);s.tabIndex=0;main.appendChild(s)
});
const localEntrance=document.createElement("section");
localEntrance.className="view";
localEntrance.id="v-local";
localEntrance.setAttribute("aria-labelledby","local-title");
main.appendChild(localEntrance);
nav.addEventListener("keydown",e=>{
  const keys=["ArrowLeft","ArrowRight","Home","End"];
  if(!keys.includes(e.key))return;
  const buttons=[...nav.querySelectorAll("button")];
  const index=buttons.indexOf(e.target);
  if(index<0)return;
  e.preventDefault();
  const next=e.key==="Home"?0:e.key==="End"?buttons.length-1:
    (index+(e.key==="ArrowLeft"?-1:1)+buttons.length)%buttons.length;
  buttons[next].focus();buttons[next].click();
});
function show(id){if(id!=="local"&&!VIEWS.some(v=>v[0]===id))id="overview";
  if(id!=="topics")pauseTopicDiagram();
  nav.querySelectorAll("button").forEach(b=>{
    const selected=b.dataset.view===id;
    b.setAttribute("aria-selected",selected);
    b.tabIndex=selected||(id==="local"&&b.dataset.view==="overview")?0:-1;
  });
  main.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="v-"+id));
  if(RENDER[id]&&!RENDER[id].done){RENDER[id]();RENDER[id].done=true}
  window.scrollTo({top:0})}
window.addEventListener("hashchange",()=>show(location.hash.slice(1)));
$(".skip-link").onclick=e=>{e.preventDefault();main.focus()};

// ===== 進度 =====
let done=store("done")||{};
function updProg(){const n=TOPICS.filter(t=>done[t.id]).length;$("#prog").style.width=(n/7*100)+"%";$("#progtxt").textContent=`${n} / 7`;
  document.querySelectorAll("#topictabs button").forEach(b=>b.classList.toggle("done",!!done[b.dataset.id]))}

const RENDER={};
RENDER.local=()=>{localEntrance.innerHTML=`
<h2 id="local-title">開啟本機版</h2>
<p class="lead">在已啟動本機版的電腦上開啟。瀏覽器會在連線到本機之後詢問帳號和本次啟動的密碼。</p>
<p>帳號為 <code>local</code>。密碼顯示在啟動本機版的終端機。</p>
<div class="toolbar">
  <a class="btn primary" href="http://127.0.0.1:8766/" target="_blank" rel="noopener noreferrer">開啟本機版（新分頁）</a>
  <a class="btn" href="#overview">返回公開版</a>
</div>`};
// ---- 總覽 ----
RENDER.overview=()=>{$("#v-overview").innerHTML=`
<h2>從文字預測到可靠流程</h2>
<p class="lead">給已有開發與除錯經驗、正在導入 AI Agent 的工程師。每個主題可以先看圖、逐步播放，再閱讀機制與工程細節。</p>
<figure class="topic-visual">
  <figcaption>從問題到可驗收的結果</figcaption>
  <ol class="visual-flow" style="--steps:3">
    <li><b>理解與補資料</b><span>主題一、二</span></li>
    <li><b>提案與執行</b><span>主題三、四</span></li>
    <li><b>部署與驗收</b><span>主題五至七</span></li>
  </ol>
</figure>
<p><a class="btn primary" href="#topics">閱讀七大主題</a></p>
${table(OVERVIEW)}
<div class="quote">模型提出判斷，程式驗證條件並記錄實際結果。</div>
<footer>學習進度、閃卡與檢核紀錄保存在這台瀏覽器。</footer>`};

// ---- 七大主題 ----
RENDER.topics=()=>{const v=$("#v-topics");
  v.innerHTML=`<div class="subtabs" id="topictabs" role="group" aria-label="選擇主題">${TOPICS.map(t=>`<button data-id="${t.id}"><span class="dot" aria-hidden="true"></span>${t.name}</button>`).join("")}</div>
  <div class="toolbar"><input type="search" id="tsearch" aria-label="搜尋目前主題" placeholder="搜尋目前主題"><button class="btn small" id="openall">全部展開</button><button class="btn small" id="closeall">全部收合</button></div><p class="search-status" role="status" id="tstatus" hidden></p><div id="topicbody"></div>`;
  let cur=TOPICS.find(t=>t.id===store("topic"))?.id||"t1";
  const paint=()=>{const t=TOPICS.find(x=>x.id===cur);
    pauseTopicDiagram();
    v.querySelectorAll("#topictabs button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===cur));
    $("#topicbody").innerHTML=`<div class="topic-head"><div><h2 tabindex="-1">${t.name}</h2><p class="lead">${t.one}</p></div>
      <button class="btn ${done[t.id]?"ok":""}" id="markdone" aria-pressed="${!!done[t.id]}">${done[t.id]?"✓ 已複習（點擊取消）":"標記為已複習"}</button></div>
      <details class="topic-index"><summary>本主題目錄</summary>
        <ol>${t.secs.map((s,i)=>`<li><button type="button" data-section="${i}">${s.t}</button></li>`).join("")}</ol>
      </details>
      ${diagramMarkup(TOPIC_DIAGRAMS[t.id],"topic-visual")}
      ${t.secs.map(s=>`<details class="sec" ${s.advanced?"":"open"}><summary><span>${s.t}</span></summary><div class="body">${body(s.body)}</div></details>`).join("")}
      <h3>易混淆點</h3><ul class="tight confuse">${t.confuse.map(c=>`<li>${c}</li>`).join("")}</ul>
      <div class="toolbar" style="justify-content:space-between;margin-top:1.2rem"><button class="btn" id="prevT" ${t.id==="t1"?"disabled":""}>← 上一主題</button><button class="btn primary" id="nextT" ${t.id==="t7"?"disabled":""}>下一主題 →</button></div>`;
    const diagrams=[TOPIC_DIAGRAMS[t.id],...t.secs.flatMap(s=>s.body.filter(it=>it.diagram).map(it=>it.diagram))];
    const pauses=[...v.querySelectorAll("figure[data-frame]")].map((figure,i)=>connectTopicDiagram(figure,diagrams[i]));
    pauseTopicDiagram=()=>pauses.forEach(pause=>pause());
    $(".topic-index").onclick=e=>{
      const button=e.target.closest("[data-section]");
      if(!button)return;
      if($("#tsearch").value){$("#tsearch").value="";$("#tsearch").dispatchEvent(new Event("input"))}
      const section=v.querySelectorAll("details.sec")[Number(button.dataset.section)];
      section.open=true;section.querySelector("summary").focus();
    };
    $("#markdone").onclick=e=>{
      done[t.id]=!done[t.id];store("done",done);updProg();
      const button=e.currentTarget;
      button.classList.toggle("ok",done[t.id]);button.setAttribute("aria-pressed",done[t.id]);
      button.textContent=done[t.id]?"✓ 已複習（點擊取消）":"標記為已複習";
    };
    const move=amount=>{cur="t"+(parseInt(cur[1])+amount);store("topic",cur);paint();$("#topicbody h2").focus()};
    $("#prevT").onclick=()=>move(-1);
    $("#nextT").onclick=()=>move(1);
    $("#tsearch").value="";$("#tstatus").hidden=true;updProg()};
  v.querySelector("#topictabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;cur=b.dataset.id;store("topic",cur);paint()};
  $("#openall").onclick=()=>v.querySelectorAll("details.sec").forEach(d=>d.open=true);
  $("#closeall").onclick=()=>{pauseTopicDiagram();v.querySelectorAll("details.sec").forEach(d=>d.open=false)};
  $("#tsearch").oninput=e=>{const q=e.target.value.trim().toLowerCase();let hit=0;v.querySelectorAll("details.sec").forEach(d=>{const m=!q||d.textContent.toLowerCase().includes(q);d.hidden=!m;if(m&&q){d.open=true;hit++}});
    const status=$("#tstatus");status.hidden=!q;status.textContent=hit?`${hit} 個段落符合`:"沒有符合的段落"};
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
