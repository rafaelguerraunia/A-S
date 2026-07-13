/* ============================================================================
 *  MicroAço 1045 — lógica do aplicativo (vanilla JS, offline)
 * ==========================================================================*/
(function(){
  "use strict";
  const $ = (s,r=document)=>r.querySelector(s);
  const el = document.getElementById("app");

  /* -------- ícones SVG -------- */
  const IC = {
    home:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
    book:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 3v18"/></svg>',
    cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 4h11a2 2 0 0 1 2 2v11"/></svg>',
    quiz:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 .9-1 1.7"/><circle cx="12" cy="16.5" r=".6" fill="currentColor"/></svg>',
    lab:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h16"/><path d="M7 4v6l-3 8h7"/><path d="M17 4v6l3 8h-7"/><path d="M9 4h6"/></svg>',
    wave:  '<svg viewBox="0 0 24 24" fill="none" stroke="#FF9A4D" stroke-width="2"><path d="M2 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/></svg>',
    lattice:'<svg viewBox="0 0 24 24" fill="none" stroke="#8FB8DE" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="1"/><circle cx="12" cy="12" r="1.6" fill="#8FB8DE"/><circle cx="3" cy="3" r="1.2" fill="#8FB8DE"/><circle cx="21" cy="3" r="1.2" fill="#8FB8DE"/><circle cx="3" cy="21" r="1.2" fill="#8FB8DE"/><circle cx="21" cy="21" r="1.2" fill="#8FB8DE"/></svg>',
    furnace:'<svg viewBox="0 0 24 24" fill="none" stroke="#FF9A4D" stroke-width="2"><path d="M12 3c1.5 2-1 3 .5 5S16 9 14 14"/><path d="M6 21h12l-1-8H7z"/></svg>',
    beaker:'<svg viewBox="0 0 24 24" fill="none" stroke="#2DD4A7" stroke-width="2"><path d="M9 3h6M10 3v6l-4 8a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-4-8V3"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="#3FA7E0" stroke-width="2"><path d="M4 20V4M4 20h16"/><path d="M7 16l4-5 3 3 4-7"/></svg>'
  };

  /* -------- estado / progresso -------- */
  const KEY = "microaco1045_v1";
  const store = load();
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(store)); }catch(e){} }
  store.lessons = store.lessons || {};   // "m1-0": true
  store.quizBest = store.quizBest || {}; // "m1": {score, total}
  store.flashSeen = store.flashSeen || {};

  const totalLessons = APP.modulos.reduce((s,m)=>s+m.licoes.length,0);
  function doneLessons(){ return Object.keys(store.lessons).filter(k=>store.lessons[k]).length; }
  function modDone(mid){
    const mod = APP.modulos.find(m=>m.id===mid);
    let d=0; mod.licoes.forEach((_,i)=>{ if(store.lessons[mid+"-"+i]) d++; });
    return {done:d, total:mod.licoes.length};
  }

  /* -------- navegação -------- */
  let current = "home";
  const back = { stack: [] };

  function setTab(name){
    document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("is-active", t.dataset.tab===name));
  }
  function go(view, opts){ back.stack.push({view:current, opts:currentOpts}); render(view, opts); }
  let currentOpts = null;
  function render(view, opts){
    current = view; currentOpts = opts||null;
    const showBack = !["home","trilhas","flash","quiz","lab"].includes(view);
    const bb = $("#btnBack"); bb.hidden = !showBack;
    window.scrollTo(0,0);
    (VIEWS[view] || VIEWS.home)(opts||{});
    if(["home","trilhas","flash","quiz","lab"].includes(view)) setTab(view);
  }
  $("#btnBack").onclick = ()=>{ const p = back.stack.pop(); if(p) render(p.view, p.opts); else render("home"); };
  document.querySelectorAll(".tab").forEach(t=> t.onclick = ()=>{ back.stack=[]; render(t.dataset.tab); });

  // drawer
  const drawer = $("#drawer");
  $("#btnMenu").onclick = ()=> drawer.hidden=false;
  drawer.querySelector("[data-close]").onclick = ()=> drawer.hidden=true;
  drawer.querySelectorAll("[data-go]").forEach(b=> b.onclick = ()=>{
    drawer.hidden=true; const g=b.dataset.go;
    if(g==="reset"){ if(confirm("Reiniciar todo o progresso?")){ localStorage.removeItem(KEY); location.reload(); } return; }
    back.stack=[{view:"home"}]; render(g);
  });

  /* -------- render de blocos de lição -------- */
  function block(b){
    if(b.p)      return `<p>${b.p}</p>`;
    if(b.h)      return `<h3>${b.h}</h3>`;
    if(b.list)   return `<ul>${b.list.map(i=>`<li>${i}</li>`).join("")}</ul>`;
    if(b.note)   return `<div class="note">${b.note}</div>`;
    if(b.formula)return `<div class="formula">${b.formula}</div>${b.legenda?`<div class="formula__cap">${b.legenda}</div>`:""}`;
    if(b.kv)     return `<div class="kv">${b.kv.map(([k,v])=>`<div class="kv__row"><span class="kv__k">${k}</span><span class="kv__v">${v}</span></div>`).join("")}</div>`;
    if(b.tabela){ const t=b.tabela; return `<table class="tbl"><thead><tr>${t.head.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }
    return "";
  }

  /* ======================================================================
   *  VIEWS
   * ====================================================================*/
  const VIEWS = {};

  /* ---------- HOME ---------- */
  VIEWS.home = ()=>{
    $("#appbarTitle").innerHTML = 'MicroAço <span>1045</span>';
    const pct = Math.round(doneLessons()/totalLessons*100);
    const fc = APP.flashcards[ new Date().getDate() % APP.flashcards.length ];
    el.innerHTML = `
      <div class="hero">
        <h1>Tratamentos térmicos &amp; encruamento do aço 1045</h1>
        <p>Revise, teste e consolide os conceitos do estudo em micro-doses.</p>
        <div class="progress">
          <div class="progress__bar"><div class="progress__fill" style="width:${pct}%"></div></div>
          <div class="progress__lbl"><span>Progresso das trilhas</span><span>${pct}%</span></div>
        </div>
      </div>

      <div class="card" style="margin-top:14px">
        <div class="callout-num">
          <div><div class="big" style="color:var(--forge)">747</div><div class="dim" style="font-size:11px">MPa · Normalizado</div></div>
          <div style="color:var(--ink-dim);font-size:22px">vs</div>
          <div><div class="big" style="color:var(--quench)">638</div><div class="dim" style="font-size:11px">MPa · Recozido</div></div>
          <button class="btn btn--ghost" style="margin-left:auto;width:auto;padding:10px 14px" data-cta="lab">Ver gráficos</button>
        </div>
      </div>

      <div class="section-title">Continue estudando</div>
      <div class="mod-list" id="homeMods"></div>

      <div class="section-title">Flashcard do dia</div>
      <button class="card" style="width:100%;text-align:left;cursor:pointer" data-cta="flash">
        <div class="flash-tag" style="position:static;color:var(--forge);font-size:10px;letter-spacing:1px;font-weight:800">${catName(fc.cat)}</div>
        <div style="font-size:16px;font-weight:700;margin-top:6px;line-height:1.35">${fc.front}</div>
        <div class="dim" style="font-size:12px;margin-top:8px">Toque para praticar o baralho →</div>
      </button>

      <div class="btn-row" style="margin-top:16px">
        <button class="btn" data-cta="quiz">Quiz relâmpago</button>
        <button class="btn btn--quench" data-cta="lab">Laboratório</button>
      </div>
    `;
    const hm = $("#homeMods");
    APP.modulos.forEach((m,i)=> hm.appendChild(modCard(m, i)));
    el.querySelectorAll("[data-cta]").forEach(b=> b.onclick=()=>{ back.stack=[]; render(b.dataset.cta); });
  };

  function modCard(m, idx){
    const {done,total} = modDone(m.id);
    const pct = Math.round(done/total*100);
    const b = document.createElement("button");
    b.className = "mod";
    b.innerHTML = `
      <div class="mod__ico">${IC[m.icon]||IC.book}</div>
      <div class="mod__body">
        <div class="mod__n">MÓDULO ${idx+1}</div>
        <div class="mod__t">${m.titulo}</div>
        <div class="mod__s">${m.resumo}</div>
        <div class="mod__meta">
          <div class="mini-bar"><i style="width:${pct}%"></i></div>
          <div class="mod__ring">${done}/${total}</div>
        </div>
      </div>`;
    b.onclick = ()=> go("modulo", {id:m.id});
    return b;
  }

  /* ---------- TRILHAS (lista de módulos) ---------- */
  VIEWS.trilhas = ()=>{
    $("#appbarTitle").textContent = "Resumos Rápidos";
    el.innerHTML = `<p class="muted" style="margin:2px 4px 14px;font-size:14px">Trilhas de leitura curtas — os conceitos principais de cada capítulo do estudo.</p><div class="mod-list" id="ml"></div>`;
    const ml = $("#ml");
    APP.modulos.forEach((m,i)=> ml.appendChild(modCard(m,i)));
  };

  /* ---------- MÓDULO (lista de lições) ---------- */
  VIEWS.modulo = ({id})=>{
    const m = APP.modulos.find(x=>x.id===id);
    $("#appbarTitle").textContent = "Módulo";
    const {done,total} = modDone(id);
    el.innerHTML = `
      <div class="hero"><h1>${m.titulo}</h1><p>${m.resumo}</p>
        <div class="progress"><div class="progress__bar"><div class="progress__fill" style="width:${Math.round(done/total*100)}%"></div></div>
        <div class="progress__lbl"><span>${done} de ${total} lições</span><span>${Math.round(done/total*100)}%</span></div></div>
      </div>
      <div class="section-title">Lições</div>
      <div class="mod-list" id="ll"></div>
      <div class="btn-row"><button class="btn" id="startMod">${done>0?"Continuar":"Começar"} trilha</button></div>
    `;
    const ll = $("#ll");
    m.licoes.forEach((li,i)=>{
      const isDone = !!store.lessons[id+"-"+i];
      const b=document.createElement("button"); b.className="mod"; b.style.padding="12px 14px";
      b.innerHTML = `<div class="mod__ico" style="width:38px;height:38px;font-size:15px;font-weight:800;color:${isDone?'var(--forge)':'var(--ink-soft)'}">${isDone?'✓':(i+1)}</div>
        <div class="mod__body"><div class="mod__t" style="font-size:14.5px;margin:0">${li.t}</div></div>`;
      b.onclick = ()=> go("licao", {id, i});
      ll.appendChild(b);
    });
    const firstUndone = m.licoes.findIndex((_,i)=>!store.lessons[id+"-"+i]);
    $("#startMod").onclick = ()=> go("licao", {id, i: firstUndone<0?0:firstUndone});
  };

  /* ---------- LIÇÃO (leitor) ---------- */
  VIEWS.licao = ({id, i})=>{
    const m = APP.modulos.find(x=>x.id===id);
    const li = m.licoes[i];
    store.lessons[id+"-"+i] = true; save();
    $("#appbarTitle").textContent = m.titulo.split(" ").slice(0,2).join(" ")+"…";
    el.innerHTML = `
      <div class="lesson-nav" id="ln"></div>
      <div class="lesson">
        <div class="mod__n" style="color:var(--forge);font-size:11px;letter-spacing:1px;font-weight:800">LIÇÃO ${i+1}/${m.licoes.length}</div>
        <h2>${li.t}</h2>
        ${li.b.map(block).join("")}
      </div>
      <div class="btn-row">
        ${i>0?`<button class="btn btn--ghost" id="prev">‹ Anterior</button>`:``}
        ${i<m.licoes.length-1
          ? `<button class="btn" id="next">Próxima ›</button>`
          : `<button class="btn btn--quench" id="toQuiz">Testar no Quiz →</button>`}
      </div>`;
    const ln = $("#ln");
    m.licoes.forEach((_,k)=>{
      const d=document.createElement("button");
      d.className="dotstep"+(k===i?" is-active":(store.lessons[id+"-"+k]?" is-done":""));
      d.textContent=k+1; d.onclick=()=>render("licao",{id,i:k}); ln.appendChild(d);
    });
    if($("#prev")) $("#prev").onclick=()=>render("licao",{id,i:i-1});
    if($("#next")) $("#next").onclick=()=>render("licao",{id,i:i+1});
    if($("#toQuiz")) $("#toQuiz").onclick=()=>{ back.stack=[{view:"trilhas"}]; render("quizRun",{cat:id}); };
  };

  /* ---------- FLASHCARDS ---------- */
  let flashState = null;
  VIEWS.flash = ()=>{
    $("#appbarTitle").textContent = "Flashcards";
    el.innerHTML = `
      <p class="muted" style="margin:2px 4px 12px;font-size:14px">Memorize fórmulas e propriedades. Toque no cartão para virar.</p>
      <div class="chips" id="deckChips"></div>
      <div id="flashArea" style="margin-top:16px"></div>`;
    const chips = $("#deckChips");
    const decks = [["all","Todos"], ...APP.modulos.map((m,i)=>[m.id,"M"+(i+1)])];
    decks.forEach(([id,lbl])=>{
      const c=document.createElement("button"); c.className="chip"+(id==="all"?" is-active":""); c.textContent=lbl; c.dataset.deck=id;
      c.onclick=()=>{ chips.querySelectorAll(".chip").forEach(x=>x.classList.remove("is-active")); c.classList.add("is-active"); startFlash(id); };
      chips.appendChild(c);
    });
    startFlash("all");
  };
  function startFlash(deck){
    const cards = deck==="all" ? APP.flashcards.slice() : APP.flashcards.filter(c=>c.cat===deck);
    flashState = { cards, i:0, flip:false };
    renderFlash();
  }
  function renderFlash(){
    const s = flashState, c = s.cards[s.i];
    $("#flashArea").innerHTML = `
      <div class="flash-wrap">
        <div class="flash-count">Cartão ${s.i+1} de ${s.cards.length}</div>
        <div class="flashcard${s.flip?' is-flip':''}" id="fc">
          <div class="flashcard__inner">
            <div class="flashcard__face flashcard__face--front">
              <div class="flash-tag">${catName(c.cat)}</div>
              <div class="flashcard__q">${c.front}</div>
              <div class="flash-hint">toque para ver a resposta</div>
            </div>
            <div class="flashcard__face flashcard__face--back">
              <div class="flash-tag">Resposta</div>
              <div class="flashcard__a">${c.back}</div>
            </div>
          </div>
        </div>
        <div class="btn-row" style="width:100%">
          <button class="btn btn--ghost" id="fprev">‹</button>
          <button class="btn" id="fflip">Virar</button>
          <button class="btn btn--ghost" id="fnext">›</button>
        </div>
      </div>`;
    $("#fc").onclick = flip;
    $("#fflip").onclick = flip;
    $("#fprev").onclick = ()=>{ if(s.i>0){ s.i--; s.flip=false; renderFlash(); } };
    $("#fnext").onclick = ()=>{ if(s.i<s.cards.length-1){ s.i++; s.flip=false; renderFlash(); } else { s.i=0; s.flip=false; renderFlash(); } };
    function flip(){ s.flip=!s.flip; $("#fc").classList.toggle("is-flip", s.flip); }
  }

  /* ---------- QUIZ (seleção) ---------- */
  VIEWS.quiz = ()=>{
    $("#appbarTitle").textContent = "Quiz de Conhecimento";
    el.innerHTML = `
      <p class="muted" style="margin:2px 4px 14px;font-size:14px">Teste seus conhecimentos. Cada resposta é justificada pelo comportamento mecânico do aço.</p>
      <div class="mod-list" id="qsel"></div>`;
    const qs = $("#qsel");
    // simulado misto
    const mixCard = document.createElement("button"); mixCard.className="mod";
    mixCard.innerHTML=`<div class="mod__ico">${IC.quiz}</div><div class="mod__body"><div class="mod__n">SIMULADO</div><div class="mod__t">Banco completo (misto)</div><div class="mod__s">${APP.quiz.length} questões de todos os módulos.</div></div>`;
    mixCard.onclick=()=>go("quizRun",{cat:"all"}); qs.appendChild(mixCard);
    APP.modulos.forEach((m,i)=>{
      const n = APP.quiz.filter(q=>q.cat===m.id).length;
      const best = store.quizBest[m.id];
      const b=document.createElement("button"); b.className="mod";
      b.innerHTML=`<div class="mod__ico">${IC[m.icon]}</div><div class="mod__body"><div class="mod__n">MÓDULO ${i+1}</div><div class="mod__t" style="font-size:14.5px">${m.titulo}</div><div class="mod__s">${n} questões${best?` · melhor: ${best.score}/${best.total}`:""}</div></div>`;
      b.onclick=()=>go("quizRun",{cat:m.id}); qs.appendChild(b);
    });
  };

  /* ---------- QUIZ (execução) ---------- */
  let quizState=null;
  VIEWS.quizRun = ({cat})=>{
    const pool = cat==="all" ? APP.quiz.slice() : APP.quiz.filter(q=>q.cat===cat);
    const qs = shuffle(pool);
    quizState = { cat, qs, i:0, score:0, answered:false };
    $("#appbarTitle").textContent = "Quiz";
    renderQuestion();
  };
  function renderQuestion(){
    const s=quizState, q=s.qs[s.i];
    const pct=Math.round(s.i/s.qs.length*100);
    el.innerHTML = `
      <div class="q-progress"><i style="width:${pct}%"></i></div>
      <div class="q-num">Questão ${s.i+1} de ${s.qs.length} · ${catName(q.cat)}</div>
      <div class="q-text">${q.q}</div>
      <div id="opts"></div>
      <div id="fb"></div>`;
    const opts=$("#opts");
    q.options.forEach((o,idx)=>{
      const b=document.createElement("button"); b.className="opt";
      b.innerHTML=`<span class="opt__mk">${"ABCD"[idx]}</span><span>${o}</span>`;
      b.onclick=()=>answer(idx); opts.appendChild(b);
    });
  }
  function answer(idx){
    const s=quizState; if(s.answered) return; s.answered=true;
    const q=s.qs[s.i], btns=[...document.querySelectorAll(".opt")];
    btns.forEach((b,i)=>{ b.disabled=true;
      if(i===q.correct) b.classList.add("is-correct");
      else if(i===idx) b.classList.add("is-wrong");
    });
    if(idx===q.correct) s.score++;
    $("#fb").innerHTML = `
      <div class="justify"><div class="justify__h">${idx===q.correct?"✓ Correto":"✗ Resposta correta: "+"ABCD"[q.correct]}</div>${q.justify}</div>
      <button class="btn" id="qnext">${s.i<s.qs.length-1?"Próxima questão":"Ver resultado"}</button>`;
    $("#fb").scrollIntoView({behavior:"smooth", block:"nearest"});
    $("#qnext").onclick=()=>{
      if(s.i<s.qs.length-1){ s.i++; s.answered=false; renderQuestion(); }
      else finishQuiz();
    };
  }
  function finishQuiz(){
    const s=quizState;
    if(s.cat!=="all"){ const b=store.quizBest[s.cat]; if(!b||s.score>b.score){ store.quizBest[s.cat]={score:s.score,total:s.qs.length}; save(); } }
    const pct=Math.round(s.score/s.qs.length*100);
    const msg = pct>=80?"Excelente domínio! 🔥" : pct>=60?"Bom trabalho — revise os pontos que faltaram." : "Vale revisar as trilhas e voltar aqui.";
    el.innerHTML = `
      <div class="card" style="text-align:center">
        ${ring(pct)}
        <div class="result-big">${s.score}/${s.qs.length}</div>
        <div class="result-sub">${msg}</div>
        <div class="btn-row">
          <button class="btn btn--ghost" id="again">Refazer</button>
          <button class="btn" id="toTrilhas">Ir às trilhas</button>
        </div>
      </div>`;
    $("#again").onclick=()=>render("quizRun",{cat:s.cat});
    $("#toTrilhas").onclick=()=>{ back.stack=[]; render("trilhas"); };
  }
  function ring(pct){
    const r=54, c=2*Math.PI*r, off=c*(1-pct/100);
    const col = pct>=80?"#3FB27F":pct>=60?"#FF7A2E":"#E5484D";
    return `<svg class="score-ring" viewBox="0 0 140 140"><circle cx="70" cy="70" r="${r}" fill="none" stroke="#232C38" stroke-width="12"/>
      <circle cx="70" cy="70" r="${r}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 70 70)"/>
      <text x="70" y="78" text-anchor="middle" fill="#EDF1F6" font-size="26" font-weight="800">${pct}%</text></svg>`;
  }

  /* ---------- LABORATÓRIO ---------- */
  let labState=null;
  VIEWS.lab = ()=>{
    $("#appbarTitle").textContent = "Laboratório de Gráficos";
    labState = labState || { chart:"true", model:"all", cond:{normalizado:true,recozido:true}, extrapolate:false };
    const s=labState;
    el.innerHTML = `
      <div class="seg" id="chartSeg">
        <button data-c="true" class="${s.chart==='true'?'is-active':''}">Tensão–Deformação</button>
        <button data-c="km" class="${s.chart==='km'?'is-active':''}">Kocks–Mecking</button>
      </div>

      <div class="lab-legend" style="margin-top:14px">
        <span><i style="background:#FF7A2E"></i>Normalizado</span>
        <span><i style="background:#3FA7E0"></i>Recozido</span>
      </div>
      <div class="card" style="padding:10px 6px 6px;margin-top:8px">
        <div class="chart-box"><canvas id="cv"></canvas></div>
      </div>

      <div id="labControls"></div>

      <div class="datagrid">
        <div class="stat"><div class="stat__v n">747<span style="font-size:12px"> MPa</span></div><div class="stat__l">LRT Normalizado · σ verd. ≈1124 MPa · 209,5 HV</div></div>
        <div class="stat"><div class="stat__v r">638<span style="font-size:12px"> MPa</span></div><div class="stat__l">LRT Recozido · σ verd. ≈957 MPa · 187,7 HV</div></div>
      </div>

      <div class="note" style="margin-top:14px">${APP.lab.nota}</div>
    `;
    $("#chartSeg").querySelectorAll("button").forEach(b=> b.onclick=()=>{ s.chart=b.dataset.c; VIEWS.lab(); });
    renderLabControls();
    drawChart();
  };
  function renderLabControls(){
    const s=labState, box=$("#labControls");
    const condToggles = `
      <div class="toggle-row">
        <button class="toggle ${s.cond.normalizado?'on':''}" data-cond="normalizado" style="color:#FF7A2E"><i></i>Normalizado</button>
        <button class="toggle ${s.cond.recozido?'on':''}" data-cond="recozido" style="color:#3FA7E0"><i></i>Recozido</button>
      </div>`;
    if(s.chart==="true"){
      box.innerHTML = `
        <div class="section-title">Modelo de encruamento</div>
        <div class="chips" id="modelChips">
          ${[["all","Todos"],["voce","Voce"],["hollomon","Hollomon"],["ludwik","Ludwik"]]
            .map(([v,l])=>`<button class="chip ${s.model===v?'is-active':''}" data-m="${v}">${l}</button>`).join("")}
        </div>
        ${condToggles}
        <button class="toggle ${s.extrapolate?'on':''}" data-ex style="color:var(--ink);margin-top:10px"><i></i>Estender eixo (mostrar saturação de Voce × endurecimento contínuo das leis de potência)</button>
      `;
      box.querySelectorAll("#modelChips .chip").forEach(c=> c.onclick=()=>{ s.model=c.dataset.m; renderLabControls(); drawChart(); });
      box.querySelector("[data-ex]").onclick=(e)=>{ s.extrapolate=!s.extrapolate; renderLabControls(); drawChart(); };
    } else {
      box.innerHTML = `
        ${condToggles}
        <div class="note" style="margin-top:12px">O <b>Estágio III</b> mostra θ caindo linearmente com a tensão; o <b>Estágio IV</b> é o patamar de baixa taxa antes da estricção. O normalizado fica acima do recozido — maior θ₀ e σs.</div>`;
    }
    box.querySelectorAll("[data-cond]").forEach(t=> t.onclick=()=>{
      const k=t.dataset.cond;
      if(s.cond[k] && !s.cond[k==="normalizado"?"recozido":"normalizado"]) return; // manter ao menos 1
      s.cond[k]=!s.cond[k]; renderLabControls(); drawChart();
    });
  }
  function drawChart(){
    const cv=$("#cv"); if(!cv) return;
    if(labState.chart==="true") LAB.drawTrue(cv, labState);
    else LAB.drawKM(cv, labState);
  }

  /* ---------- GLOSSÁRIO ---------- */
  VIEWS.glossario = ()=>{
    $("#appbarTitle").textContent="Glossário";
    const g = [
      ["Encruamento","Endurecimento por deformação plástica a frio (work/strain hardening)."],
      ["Discordância","Defeito linear da rede cristalina cujo movimento produz a deformação plástica."],
      ["Limite de escoamento (σy)","Tensão que marca a transição elástico → plástico; medido pelo offset de 0,2%."],
      ["LRT / UTS","Limite de Resistência à Tração: tensão máxima da curva; início da estricção."],
      ["Estricção","Estrangulamento localizado do corpo de prova após o LRT (critério de Considère θ=σ)."],
      ["Tensão verdadeira","σ = S·(1+e); usa a área instantânea, não a inicial."],
      ["Espaçamento interlamelar","Distância entre lamelas de ferrita e cementita na perlita; menor → mais resistente."],
      ["Sub-resfriamento","Resfriar abaixo da temperatura de equilíbrio antes de transformar; maior no ar (normalização)."],
      ["Hall-Petch","Aumento de resistência com a diminuição do tamanho de grão."],
      ["Back stress","Tensão interna de origem cinemática gerada por discordâncias geometricamente necessárias."],
      ["Recuperação dinâmica","Amaciamento por rearranjo/aniquilação de discordâncias durante a deformação."],
      ["θ (theta)","Taxa de encruamento, dσ/dε; eixo vertical do gráfico de Kocks–Mecking."]
    ];
    el.innerHTML = `<dl class="gloss">${g.map(([t,d])=>`<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl>`;
  };

  /* ---------- SOBRE ---------- */
  VIEWS.sobre = ()=>{
    $("#appbarTitle").textContent="Sobre o estudo";
    const m=APP.meta;
    el.innerHTML = `
      <div class="hero"><h1>${m.titulo}</h1></div>
      <div class="card" style="margin-top:14px">
        <div class="about-line"><span>Autor</span><span>${m.autor}</span></div>
        <div class="about-line"><span>RA</span><span>${m.ra}</span></div>
        <div class="about-line"><span>Orientadora</span><span>${m.orientadora}</span></div>
        <div class="about-line"><span>Instituição</span><span>${m.instituicao}</span></div>
        <div class="about-line" style="border:none"><span>Local / Ano</span><span>${m.local}</span></div>
      </div>
      <div class="section-title">Cores &amp; fases</div>
      <div class="card">
        <div class="phase-legend">
          <div><b style="background:#8FB8DE"></b> Ferrita (α) — CCC, dúctil</div>
          <div><b style="background:#2DD4A7"></b> Austenita (γ) — CFC</div>
          <div><b style="background:#E5484D"></b> Martensita — TCC, dura/frágil</div>
          <div><b style="background:#E3B341"></b> Cementita / Perlita — dura</div>
          <div><b style="background:#FF7A2E"></b> Normalizado — perlita fina</div>
          <div><b style="background:#3FA7E0"></b> Recozido — perlita grosseira</div>
        </div>
      </div>
      <p class="dim" style="font-size:12px;margin-top:16px;line-height:1.5">App de microlearning para fins educacionais. Todo o conteúdo deriva do Trabalho de Graduação citado acima.</p>
    `;
  };

  /* -------- helpers -------- */
  function catName(cat){ const i=APP.modulos.findIndex(m=>m.id===cat); return i<0?"Geral":("Módulo "+(i+1)); }
  function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

  /* -------- pintar ícones do tabbar -------- */
  document.querySelectorAll(".tab__ico").forEach(s=> s.innerHTML = IC[s.dataset.i]||"");

  /* -------- redraw do gráfico em resize -------- */
  let rz; window.addEventListener("resize", ()=>{ clearTimeout(rz); rz=setTimeout(()=>{ if(current==="lab") drawChart(); }, 180); });

  /* -------- service worker -------- */
  if("serviceWorker" in navigator){ window.addEventListener("load", ()=> navigator.serviceWorker.register("sw.js").catch(()=>{})); }

  /* -------- start -------- */
  render("home");
})();
