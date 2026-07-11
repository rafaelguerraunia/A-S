/* ===================== EspectroApp — lógica ===================== */
(function () {
  'use strict';

  var PASS = 0.7; // 70% para desbloquear o próximo módulo
  var MODS = DATA.modules;

  /* ---------------- Estado / persistência ---------------- */
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var state = {
    progress: LS.get('espectro.progress', {}), // { m1:{best:0.83, passed:true}, ... }
    theme: LS.get('espectro.theme', 'light'),
    name: LS.get('espectro.name', '')
  };
  function saveProgress() { LS.set('espectro.progress', state.progress); }

  function moduleIndex(id) { for (var i = 0; i < MODS.length; i++) if (MODS[i].id === id) return i; return -1; }
  function prog(id) { return state.progress[id] || { best: 0, passed: false }; }
  function isUnlocked(idx) {
    if (idx <= 0) return true;
    return prog(MODS[idx - 1].id).passed === true;
  }
  function completedCount() { var c = 0; for (var i = 0; i < MODS.length; i++) if (prog(MODS[i].id).passed) c++; return c; }

  /* ---------------- Utilidades DOM ---------------- */
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function toast(msg) {
    var t = el('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---------------- Navegação (tabs + pilha) ---------------- */
  var currentTab = 'home';
  var stack = []; // telas empilhadas sobre a aba (detalhe, lições, quiz...)

  function setBar(title, sub) { el('barTitle').textContent = title; el('barSub').textContent = sub || ''; }

  function showTab(tab) {
    currentTab = tab; stack = [];
    ['home', 'modules', 'tools', 'profile'].forEach(function (t) {
      el('view-' + t).classList.toggle('active', t === tab);
    });
    el('view-detail').classList.remove('active');
    document.querySelectorAll('#nav button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === tab);
    });
    el('appbar').classList.remove('has-back');
    var titles = { home: ['EspectroApp', 'Química Analítica'], modules: ['Módulos', 'Trilha de aprendizado'], tools: ['Ferramentas', 'Calculadoras interativas'], profile: ['Perfil', 'Seu progresso'] };
    setBar(titles[tab][0], titles[tab][1]);
    renderTab(tab);
    window.scrollTo(0, 0);
  }

  function pushScreen(title, sub, renderFn) {
    stack.push({ title: title, sub: sub, render: renderFn });
    renderDetail();
  }
  function renderDetail() {
    var top = stack[stack.length - 1];
    ['home', 'modules', 'tools', 'profile'].forEach(function (t) { el('view-' + t).classList.remove('active'); });
    var d = el('view-detail'); d.classList.add('active');
    setBar(top.title, top.sub);
    el('appbar').classList.add('has-back');
    d.innerHTML = ''; top.render(d);
    window.scrollTo(0, 0);
  }
  function popScreen() {
    stack.pop();
    if (stack.length === 0) { showTab(currentTab); }
    else { renderDetail(); }
  }
  window.handleAndroidBack = function () {
    if (stack.length > 0) popScreen();
    else if (currentTab !== 'home') showTab('home');
  };
  el('backBtn').onclick = function () { popScreen(); };

  document.querySelectorAll('#nav button').forEach(function (b) {
    b.onclick = function () { showTab(b.getAttribute('data-tab')); };
  });

  /* ---------------- Tema ---------------- */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    el('themeBtn').textContent = state.theme === 'dark' ? '☀️' : '🌙';
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', state.theme === 'dark' ? '#0A1424' : '#0B2545');
  }
  el('themeBtn').onclick = function () { state.theme = state.theme === 'dark' ? 'light' : 'dark'; LS.set('espectro.theme', state.theme); applyTheme(); };

  /* ---------------- Renderização de blocos de conteúdo ---------------- */
  function renderBlocks(blocks) {
    return blocks.map(function (b) {
      if (b.type === 'p') return '<p class="block-p">' + b.text + '</p>';
      if (b.type === 'highlight') return '<div class="highlight">' + (b.title ? '<h4>⚠ ' + esc(b.title) + '</h4>' : '') + '<p style="margin:0">' + b.text + '</p></div>';
      if (b.type === 'formula') return '<div class="formula"><div class="expr">' + b.html + '</div>' + (b.caption ? '<div class="cap">' + b.caption + '</div>' : '') + '</div>';
      if (b.type === 'table') {
        var h = '<div class="tbl-wrap"><table><thead><tr>' + b.headers.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
        h += b.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('');
        return h + '</tbody></table></div>';
      }
      return '';
    }).join('');
  }

  /* ================= ABA: INÍCIO ================= */
  function renderTab(tab) {
    if (tab === 'home') return renderHome();
    if (tab === 'modules') return renderModules();
    if (tab === 'tools') return renderTools();
    if (tab === 'profile') return renderProfile();
  }

  function renderHome() {
    var done = completedCount(), total = MODS.length;
    var pct = Math.round((done / total) * 100);
    // próximo módulo a estudar
    var next = MODS[0];
    for (var i = 0; i < MODS.length; i++) { if (isUnlocked(i) && !prog(MODS[i].id).passed) { next = MODS[i]; break; } if (i === MODS.length - 1) next = MODS[i]; }
    var greet = state.name ? ('Olá, ' + esc(state.name) + '! 👋') : 'Bem-vindo(a)! 👋';
    var h = '';
    h += '<div class="hero"><span class="badge">Espectroanalítica Molecular e Atômica</span>' +
         '<h2>' + greet + '</h2>' +
         '<p>Domine os métodos ópticos, a Lei de Beer, a calibração e o preparo de amostras — no seu ritmo.</p></div>';

    h += '<div class="progress-row">' +
         '<div class="stat"><div class="num">' + done + '/' + total + '</div><div class="lbl">Módulos concluídos</div></div>' +
         '<div class="stat"><div class="num">' + pct + '%</div><div class="lbl">Progresso do curso</div></div>' +
         '</div>';
    h += '<div class="card"><div class="bar"><span style="width:' + pct + '%"></span></div></div>';

    h += '<div class="card"><h3>Continuar estudando</h3>' +
         '<div class="mod-card" style="--accent:' + next.accent + '" data-open="' + next.id + '">' +
         '<div class="ic">' + next.icon + '</div><div class="grow"><h3>Módulo ' + next.n + ' · ' + esc(next.title) + '</h3>' +
         '<div class="tag">' + esc(next.subtitle) + '</div></div><div class="chev">›</div></div></div>';

    h += '<div class="card"><h3>Ferramentas rápidas</h3>' +
         '<div class="list-link" data-tool="beer"><span class="ic">🧪</span><div class="grow"><b>Calculadora da Lei de Beer</b><div class="small muted">A = ε·b·c e transmitância</div></div><span class="chev">›</span></div>' +
         '<div class="list-link" data-tool="cal"><span class="ic">📈</span><div class="grow"><b>Curva de calibração</b><div class="small muted">Mínimos quadrados + gráfico</div></div><span class="chev">›</span></div>' +
         '<div class="list-link" data-tool="cards"><span class="ic">🃏</span><div class="grow"><b>Flashcards rápidos</b><div class="small muted">Revise os conceitos-chave</div></div><span class="chev">›</span></div>' +
         '</div>';

    var v = el('view-home'); v.innerHTML = h;
    v.querySelector('[data-open]').onclick = function () { openModule(this.getAttribute('data-open')); };
    v.querySelectorAll('[data-tool]').forEach(function (n) {
      n.onclick = function () { showTab('tools'); var t = n.getAttribute('data-tool'); setTimeout(function () { openTool(t); }, 30); };
    });
  }

  /* ================= ABA: MÓDULOS ================= */
  function renderModules() {
    var h = '<p class="muted small" style="margin:2px 4px 14px">Conclua o quiz de cada módulo com <b>70%</b> ou mais para desbloquear o próximo.</p>';
    MODS.forEach(function (m, i) {
      var unlocked = isUnlocked(i), p = prog(m.id);
      var pill = p.passed ? '<span class="pill done">✓ Concluído · ' + Math.round(p.best * 100) + '%</span>'
        : unlocked ? '<span class="pill open">Disponível</span>'
        : '<span class="pill lock">🔒 Bloqueado</span>';
      h += '<div class="card mod-card ' + (unlocked ? '' : 'locked') + '" style="--accent:' + m.accent + '" data-open="' + (unlocked ? m.id : '') + '">' +
           '<div class="ic">' + m.icon + '</div>' +
           '<div class="grow"><h3>Módulo ' + m.n + ' · ' + esc(m.title) + '</h3>' +
           '<div class="tag">' + esc(m.subtitle) + '</div><div>' + pill + '</div></div>' +
           '<div class="chev">' + (unlocked ? '›' : '') + '</div></div>';
    });
    var v = el('view-modules'); v.innerHTML = h;
    v.querySelectorAll('[data-open]').forEach(function (n) {
      var id = n.getAttribute('data-open'); if (!id) { n.onclick = function () { toast('Conclua o módulo anterior para desbloquear 🔒'); }; return; }
      n.onclick = function () { openModule(id); };
    });
  }

  /* ---------------- Detalhe do módulo ---------------- */
  function openModule(id) {
    var m = MODS[moduleIndex(id)];
    pushScreen('Módulo ' + m.n, m.title, function (d) {
      var p = prog(id);
      var h = '<div class="hero" style="background:linear-gradient(135deg,' + m.accent + ',' + shade(m.accent, -25) + ')">' +
              '<span class="badge" style="background:rgba(255,255,255,.18);color:#fff;border-color:rgba(255,255,255,.35)">' + m.icon + ' Módulo ' + m.n + '</span>' +
              '<h2>' + esc(m.title) + '</h2><p>' + esc(m.summary) + '</p></div>';
      h += '<div class="card list-link" data-go="lessons"><span class="ic">📖</span><div class="grow"><b>Aulas &amp; Resumos</b><div class="small muted">' + m.lessons.length + ' telas de conteúdo</div></div><span class="chev">›</span></div>';
      h += '<div class="card list-link" data-go="cards"><span class="ic">🃏</span><div class="grow"><b>Flashcards</b><div class="small muted">' + m.flashcards.length + ' cartões interativos</div></div><span class="chev">›</span></div>';
      h += '<div class="card list-link" data-go="quiz"><span class="ic">✅</span><div class="grow"><b>Quiz do módulo</b><div class="small muted">' + m.quiz.length + ' perguntas · precisa de 70%' + (p.passed ? ' · melhor: ' + Math.round(p.best * 100) + '%' : '') + '</div></div><span class="chev">›</span></div>';
      d.innerHTML = h;
      d.querySelector('[data-go=lessons]').onclick = function () { openLessons(id, 0); };
      d.querySelector('[data-go=cards]').onclick = function () { openFlashcards(m.flashcards, 'Módulo ' + m.n, m.title); };
      d.querySelector('[data-go=quiz]').onclick = function () { openQuiz(id); };
    });
  }

  /* ---------------- Aulas (lições) ---------------- */
  function openLessons(id, idx) {
    var m = MODS[moduleIndex(id)];
    pushScreen('Módulo ' + m.n, m.title, function (d) { renderLesson(d, m, idx); });
  }
  function renderLesson(d, m, idx) {
    var L = m.lessons[idx];
    var dots = m.lessons.map(function (_, i) { return '<i class="' + (i < idx ? 'on' : '') + (i === idx ? ' cur' : '') + '"></i>'; }).join('');
    var h = '<div class="lesson-nav"><span class="small muted">Aula ' + (idx + 1) + '/' + m.lessons.length + '</span><div class="dots">' + dots + '</div></div>';
    h += '<div class="card"><h3 style="color:' + m.accent + '">' + esc(L.title) + '</h3>' + renderBlocks(L.blocks) + '</div>';
    var last = idx === m.lessons.length - 1;
    h += '<div class="btn-row">';
    if (idx > 0) h += '<button class="btn secondary" id="prevL">‹ Anterior</button>';
    if (!last) h += '<button class="btn" id="nextL">Próxima ›</button>';
    else h += '<button class="btn" id="toQuiz">Ir para o Quiz ✅</button>';
    h += '</div>';
    d.innerHTML = h;
    if (el('prevL')) el('prevL').onclick = function () { renderLesson(d, m, idx - 1); window.scrollTo(0, 0); };
    if (el('nextL')) el('nextL').onclick = function () { renderLesson(d, m, idx + 1); window.scrollTo(0, 0); };
    if (el('toQuiz')) el('toQuiz').onclick = function () { openQuiz(m.id); };
  }

  /* ---------------- Flashcards ---------------- */
  function openFlashcards(cards, title, sub) {
    var i = 0;
    pushScreen(title, sub || 'Flashcards', function (d) { drawCard(d); });
    function drawCard(d) {
      var c = cards[i];
      var h = '<div class="qcount">Cartão ' + (i + 1) + ' de ' + cards.length + '</div>';
      h += '<div class="flip" id="flip"><div class="flip-inner">' +
           '<div class="flip-face flip-front"><div class="kicker">Pergunta</div><div class="txt">' + c.front + '</div></div>' +
           '<div class="flip-face flip-back"><div class="kicker">Resposta</div><div class="txt">' + c.back + '</div></div>' +
           '</div></div><div class="tap-hint">Toque no cartão para virar</div>';
      h += '<div class="btn-row" style="margin-top:14px">';
      if (i > 0) h += '<button class="btn secondary" id="prevC">‹</button>';
      h += '<button class="btn" id="nextC">' + (i === cards.length - 1 ? 'Reiniciar ↺' : 'Próximo ›') + '</button></div>';
      d.innerHTML = h;
      el('flip').onclick = function () { this.classList.toggle('flipped'); };
      if (el('prevC')) el('prevC').onclick = function () { i--; drawCard(d); };
      el('nextC').onclick = function () { i = (i + 1) % cards.length; drawCard(d); };
    }
  }

  /* ---------------- Quiz ---------------- */
  function openQuiz(id) {
    var m = MODS[moduleIndex(id)];
    var qs = m.quiz, cur = 0, correct = 0, answered = false;
    pushScreen('Quiz · Módulo ' + m.n, m.title, function (d) { drawQ(d); });

    function drawQ(d) {
      if (cur >= qs.length) return drawResult(d);
      answered = false;
      var q = qs[cur];
      var h = '<div class="qcount">Pergunta ' + (cur + 1) + ' de ' + qs.length + ' · acertos: ' + correct + '</div>';
      h += '<div class="bar" style="margin-bottom:16px"><span style="width:' + Math.round((cur / qs.length) * 100) + '%"></span></div>';
      h += '<div class="quiz-q">' + esc(q.q) + '</div><div id="opts">';
      q.options.forEach(function (o, i) { h += '<button class="opt" data-i="' + i + '">' + esc(o) + '</button>'; });
      h += '</div><div id="feedback"></div>';
      d.innerHTML = h;
      d.querySelectorAll('.opt').forEach(function (btn) {
        btn.onclick = function () {
          if (answered) return; answered = true;
          var i = +btn.getAttribute('data-i');
          var opts = d.querySelectorAll('.opt');
          opts.forEach(function (o) { o.classList.add('disabled'); });
          opts[q.answer].classList.add('correct');
          if (i === q.answer) { correct++; }
          else { btn.classList.add('wrong'); }
          var fb = el('feedback');
          fb.innerHTML = '<div class="explain"><b>' + (i === q.answer ? '✓ Correto! ' : '✗ Resposta certa destacada. ') + '</b>' + esc(q.explain) + '</div>' +
                         '<button class="btn" id="nextQ">' + (cur === qs.length - 1 ? 'Ver resultado' : 'Próxima pergunta ›') + '</button>';
          el('nextQ').onclick = function () { cur++; drawQ(d); window.scrollTo(0, 0); };
          fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        };
      });
    }

    function drawResult(d) {
      var score = correct / qs.length, pct = Math.round(score * 100), passed = score >= PASS;
      var p = state.progress[id] || { best: 0, passed: false };
      var newBest = Math.max(p.best, score);
      var wasPassed = p.passed;
      state.progress[id] = { best: newBest, passed: p.passed || passed };
      saveProgress();
      var idx = moduleIndex(id), unlockedNew = passed && !wasPassed && idx + 1 < MODS.length;
      var h = '<div class="card"><div class="result-ring"><div class="pct ' + (passed ? 'pass' : 'fail') + '">' + pct + '%</div>' +
              '<p class="muted">Você acertou ' + correct + ' de ' + qs.length + '</p></div>';
      if (passed) {
        h += '<p style="text-align:center"><b style="color:var(--emerald-d)">Parabéns! Módulo concluído. 🎉</b></p>';
        if (unlockedNew) h += '<p style="text-align:center" class="muted small">Módulo ' + (MODS[idx + 1].n) + ' — ' + esc(MODS[idx + 1].title) + ' desbloqueado!</p>';
      } else {
        h += '<p style="text-align:center" class="muted">Você precisa de <b>70%</b> para concluir. Revise as aulas e tente de novo — você consegue! 💪</p>';
      }
      h += '</div><div class="btn-row">' +
           '<button class="btn secondary" id="retry">Refazer quiz ↺</button>' +
           '<button class="btn" id="done">' + (passed ? 'Continuar' : 'Revisar aulas') + '</button></div>';
      d.innerHTML = h;
      el('retry').onclick = function () { cur = 0; correct = 0; drawQ(d); window.scrollTo(0, 0); };
      el('done').onclick = function () {
        if (passed) { popScreen(); renderDetail(); }
        else { stack.pop(); openLessons(id, 0); }
      };
    }
  }

  /* ================= ABA: FERRAMENTAS ================= */
  function renderTools() {
    var h = '';
    var tools = [
      ['beer', '🧪', 'Calculadora da Lei de Beer', 'Resolva A, %T, ε, b ou c'],
      ['cal', '📈', 'Simulador de Curva de Calibração', 'Mínimos quadrados, r, r² e gráfico'],
      ['photon', '⚛️', 'Energia do Fóton', 'E = hc/λ, frequência e eV'],
      ['cards', '🃏', 'Flashcards rápidos', 'Conceitos-chave do curso']
    ];
    tools.forEach(function (t) {
      h += '<div class="card list-link" data-tool="' + t[0] + '"><span class="ic">' + t[1] + '</span>' +
           '<div class="grow"><b>' + t[2] + '</b><div class="small muted">' + t[3] + '</div></div><span class="chev">›</span></div>';
    });
    var v = el('view-tools'); v.innerHTML = h;
    v.querySelectorAll('[data-tool]').forEach(function (n) { n.onclick = function () { openTool(n.getAttribute('data-tool')); }; });
  }
  function openTool(t) {
    if (t === 'beer') return toolBeer();
    if (t === 'cal') return toolCalibration();
    if (t === 'photon') return toolPhoton();
    if (t === 'cards') return openFlashcards(QUICK_FLASHCARDS, 'Flashcards', 'Conceitos-chave');
  }

  function num(v) { v = parseFloat(String(v).replace(',', '.')); return isFinite(v) ? v : NaN; }
  function fmt(x) {
    if (!isFinite(x)) return '—';
    if (x !== 0 && (Math.abs(x) < 1e-3 || Math.abs(x) >= 1e5)) return x.toExponential(3);
    return (Math.round(x * 10000) / 10000).toString();
  }

  /* ---- Calculadora da Lei de Beer ---- */
  function toolBeer() {
    pushScreen('Lei de Beer', 'A = ε · b · c', function (d) {
      d.innerHTML =
        '<div class="card"><p class="small muted">Preencha os campos que você conhece e escolha o que deseja calcular. A relação usada é <b>A = ε·b·c</b> e <b>A = −log&nbsp;T</b>.</p>' +
        '<div class="seg" id="solve">' +
          '<button data-s="A" class="on">Calcular A</button>' +
          '<button data-s="c">Calcular c</button>' +
          '<button data-s="e">Calcular ε</button>' +
        '</div>' +
        '<div class="field"><label>Transmitância %T (opcional, calcula A)</label><input id="b_T" inputmode="decimal" placeholder="ex.: 10" /></div>' +
        '<div class="field"><label>Absorbância A</label><input id="b_A" inputmode="decimal" placeholder="ex.: 0,822" /></div>' +
        '<div class="field"><label>Absortividade molar ε (L·mol⁻¹·cm⁻¹)</label><input id="b_e" inputmode="decimal" placeholder="ex.: 35600" /></div>' +
        '<div class="field"><label>Caminho óptico b (cm)</label><input id="b_b" inputmode="decimal" value="1" /></div>' +
        '<div class="field"><label>Concentração c (mol·L⁻¹)</label><input id="b_c" inputmode="decimal" placeholder="ex.: 2,31e-5" /></div>' +
        '<button class="btn" id="b_go">Calcular</button>' +
        '<div id="b_out"></div></div>';
      var solve = 'A';
      d.querySelectorAll('#solve button').forEach(function (btn) {
        btn.onclick = function () { d.querySelectorAll('#solve button').forEach(function (x) { x.classList.remove('on'); }); btn.classList.add('on'); solve = btn.getAttribute('data-s'); };
      });
      el('b_go').onclick = function () {
        var T = num(el('b_T').value), A = num(el('b_A').value), e = num(el('b_e').value), b = num(el('b_b').value), c = num(el('b_c').value);
        if (isFinite(T) && !isFinite(A)) { A = -Math.log10(T / 100); el('b_A').value = fmt(A); }
        var out = '', res, sub = '';
        if (solve === 'A') {
          res = e * b * c;
          if (!isFinite(res)) return err('Informe ε, b e c (ou %T) para calcular A.');
          A = res; sub = 'A = ε·b·c'; out = big('Absorbância A', fmt(A)) + rows([['Transmitância', fmt(Math.pow(10, -A) * 100) + ' %T']]);
        } else if (solve === 'c') {
          res = A / (e * b);
          if (!isFinite(res)) return err('Informe A (ou %T), ε e b para calcular c.');
          sub = 'c = A / (ε·b)'; out = big('Concentração c', fmt(res) + ' mol/L');
        } else {
          res = A / (b * c);
          if (!isFinite(res)) return err('Informe A (ou %T), b e c para calcular ε.');
          sub = 'ε = A / (b·c)'; out = big('Absortividade molar ε', fmt(res) + ' L·mol⁻¹·cm⁻¹');
        }
        el('b_out').innerHTML = '<div class="result-box">' + out + '<div class="lbl" style="margin-top:8px">' + sub + '</div></div>';
      };
      function err(m) { el('b_out').innerHTML = '<div class="explain" style="margin-top:12px">' + m + '</div>'; }
      function big(l, v) { return '<div class="lbl">' + l + '</div><div class="big">' + v + '</div>'; }
      function rows(arr) { return '<div class="row2">' + arr.map(function (r) { return '<div><div class="big" style="font-size:18px">' + r[1] + '</div><div class="lbl">' + r[0] + '</div></div>'; }).join('') + '</div>'; }
    });
  }

  /* ---- Energia do fóton ---- */
  function toolPhoton() {
    pushScreen('Energia do Fóton', 'E = hc/λ', function (d) {
      d.innerHTML = '<div class="card"><p class="small muted">Informe o comprimento de onda λ (em nanômetros) para obter a frequência e a energia do fóton.</p>' +
        '<div class="field"><label>Comprimento de onda λ (nm)</label><input id="p_l" inputmode="decimal" placeholder="ex.: 589" /></div>' +
        '<button class="btn" id="p_go">Calcular</button><div id="p_out"></div></div>';
      el('p_go').onclick = function () {
        var lnm = num(el('p_l').value); if (!isFinite(lnm) || lnm <= 0) { el('p_out').innerHTML = '<div class="explain" style="margin-top:12px">Digite um λ válido em nm.</div>'; return; }
        var l = lnm * 1e-9, c = 2.9979e8, h = 6.626e-34;
        var nu = c / l, E = h * nu, eV = E / 1.602e-19;
        el('p_out').innerHTML = '<div class="result-box"><div class="lbl">Energia do fóton</div><div class="big">' + fmt(E) + ' J</div>' +
          '<div class="row2"><div><div class="big" style="font-size:18px">' + fmt(nu) + ' Hz</div><div class="lbl">Frequência ν</div></div>' +
          '<div><div class="big" style="font-size:18px">' + fmt(eV) + ' eV</div><div class="lbl">Energia (eV)</div></div></div></div>';
      };
    });
  }

  /* ---- Simulador de Curva de Calibração ---- */
  function toolCalibration() {
    var pts = [ [0, 0], [0.1, 5.2], [0.2, 9.9], [0.3, 15.3], [0.4, 19.1] ]; // exemplo: quinina (Lista Q14)
    pushScreen('Curva de Calibração', 'Mínimos quadrados', function (d) { draw(d); });

    function draw(d) {
      var h = '<div class="card"><p class="small muted">Insira seus pares (x, y). Ex.: concentração × sinal analítico. O app calcula a melhor reta pelos mínimos quadrados e o coeficiente de correlação.</p>' +
        '<div class="pts" id="pts"></div>' +
        '<div class="btn-row"><button class="btn ghost small" id="addPt">+ Adicionar ponto</button><button class="btn secondary small" id="ex">Exemplo: quinina</button></div>' +
        '<button class="btn" id="calc" style="margin-top:12px">Calcular regressão</button>' +
        '<div id="cal_out"></div></div>';
      d.innerHTML = h;
      renderPts();
      el('addPt').onclick = function () { pts.push(['', '']); renderPts(); };
      el('ex').onclick = function () { pts = [ [0, 0], [0.1, 5.2], [0.2, 9.9], [0.3, 15.3], [0.4, 19.1] ]; renderPts(); el('cal_out').innerHTML = ''; };
      el('calc').onclick = compute;

      function renderPts() {
        var c = el('pts'); c.innerHTML = '';
        pts.forEach(function (p, i) {
          var row = document.createElement('div'); row.className = 'pt-row';
          row.innerHTML = '<input inputmode="decimal" placeholder="x' + (i + 1) + '" value="' + (p[0] === '' ? '' : p[0]) + '"><input inputmode="decimal" placeholder="y' + (i + 1) + '" value="' + (p[1] === '' ? '' : p[1]) + '"><button class="del">✕</button>';
          var ins = row.querySelectorAll('input');
          ins[0].oninput = function () { pts[i][0] = this.value; };
          ins[1].oninput = function () { pts[i][1] = this.value; };
          row.querySelector('.del').onclick = function () { pts.splice(i, 1); renderPts(); };
          c.appendChild(row);
        });
      }
      function compute() {
        var X = [], Y = [];
        pts.forEach(function (p) { var x = num(p[0]), y = num(p[1]); if (isFinite(x) && isFinite(y)) { X.push(x); Y.push(y); } });
        if (X.length < 2) { el('cal_out').innerHTML = '<div class="explain" style="margin-top:12px">Insira ao menos 2 pontos válidos.</div>'; return; }
        var n = X.length, sx = 0, sy = 0, sxy = 0, sxx = 0, syy = 0;
        for (var i = 0; i < n; i++) { sx += X[i]; sy += Y[i]; sxy += X[i] * Y[i]; sxx += X[i] * X[i]; syy += Y[i] * Y[i]; }
        var denom = (n * sxx - sx * sx);
        var m = (n * sxy - sx * sy) / denom;
        var b = (sy - m * sx) / n;
        var rden = Math.sqrt(denom * (n * syy - sy * sy));
        var r = rden === 0 ? 0 : (n * sxy - sx * sy) / rden;
        var eq = 'y = ' + fmt(m) + '·x ' + (b >= 0 ? '+ ' + fmt(b) : '− ' + fmt(Math.abs(b)));
        el('cal_out').innerHTML =
          '<div class="result-box"><div class="lbl">Equação da melhor reta</div><div class="big" style="font-size:22px">' + eq + '</div>' +
          '<div class="row2"><div><div class="big" style="font-size:18px">' + fmt(m) + '</div><div class="lbl">Sensibilidade (m)</div></div>' +
          '<div><div class="big" style="font-size:18px">' + fmt(r) + '</div><div class="lbl">r</div></div>' +
          '<div><div class="big" style="font-size:18px">' + fmt(r * r) + '</div><div class="lbl">r²</div></div></div></div>' +
          '<canvas id="plot" width="600" height="380"></canvas>' +
          '<p class="small muted" style="margin-top:8px">Interpretação: r ' + (Math.abs(r) > 0.99 ? 'muito próximo de ±1 → excelente linearidade.' : Math.abs(r) > 0.9 ? 'indica boa correlação linear.' : 'baixo → os pontos não seguem uma reta.') + '</p>';
        plot(X, Y, m, b);
      }
      function plot(X, Y, m, b) {
        var cv = el('plot'); if (!cv) return; var ctx = cv.getContext('2d');
        var W = cv.width, H = cv.height, pad = 46;
        var dark = state.theme === 'dark';
        ctx.clearRect(0, 0, W, H);
        var minX = Math.min.apply(null, X), maxX = Math.max.apply(null, X);
        var minY = Math.min.apply(null, Y.concat([b])), maxY = Math.max.apply(null, Y);
        if (minX === maxX) { maxX = minX + 1; } if (minY === maxY) { maxY = minY + 1; }
        var padX = (maxX - minX) * 0.08, padY = (maxY - minY) * 0.1;
        minX -= padX; maxX += padX; minY = Math.min(minY - padY, 0); maxY += padY;
        function px(x) { return pad + (x - minX) / (maxX - minX) * (W - pad - 14); }
        function py(y) { return H - pad - (y - minY) / (maxY - minY) * (H - pad - 14); }
        // eixos
        ctx.strokeStyle = dark ? '#3a5a80' : '#c7d3e6'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(pad, 14); ctx.lineTo(pad, H - pad); ctx.lineTo(W - 14, H - pad); ctx.stroke();
        ctx.fillStyle = dark ? '#9DB0CC' : '#5B6B85'; ctx.font = '12px sans-serif';
        ctx.fillText('x', W - 20, H - pad + 26); ctx.fillText('y', pad - 34, 20);
        // reta
        ctx.strokeStyle = '#10B981'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(px(minX), py(m * minX + b)); ctx.lineTo(px(maxX), py(m * maxX + b)); ctx.stroke();
        // pontos
        ctx.fillStyle = dark ? '#7DA2FF' : '#13315C';
        for (var i = 0; i < X.length; i++) { ctx.beginPath(); ctx.arc(px(X[i]), py(Y[i]), 5, 0, 7); ctx.fill(); }
      }
    }
  }

  /* ================= ABA: PERFIL ================= */
  function renderProfile() {
    var done = completedCount();
    var avg = 0, cnt = 0; MODS.forEach(function (m) { var p = prog(m.id); if (p.best > 0) { avg += p.best; cnt++; } });
    avg = cnt ? Math.round(avg / cnt * 100) : 0;
    var h = '<div class="card"><div class="field"><label>Seu nome (opcional)</label><input id="pf_name" placeholder="Como te chamar?" value="' + esc(state.name) + '"></div>' +
            '<button class="btn small" id="pf_save">Salvar nome</button></div>';
    h += '<div class="progress-row">' +
         '<div class="stat"><div class="num">' + done + '/' + MODS.length + '</div><div class="lbl">Concluídos</div></div>' +
         '<div class="stat"><div class="num">' + avg + '%</div><div class="lbl">Média nos quizzes</div></div></div>';
    h += '<div class="card"><h3>Desempenho por módulo</h3>';
    MODS.forEach(function (m) {
      var p = prog(m.id), pc = Math.round(p.best * 100);
      h += '<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><span>' + m.icon + ' Mód. ' + m.n + ' · ' + esc(m.title) + '</span><span class="' + (p.passed ? '' : 'muted') + '">' + (p.best > 0 ? pc + '%' : '—') + '</span></div>' +
           '<div class="bar"><span style="width:' + pc + '%"></span></div></div>';
    });
    h += '</div>';
    h += '<div class="card"><h3>Sobre</h3><p class="small muted">EspectroApp — aplicativo de estudo de Espectroanalítica Molecular e Atômica (métodos ópticos, UV-Vis, calibração e preparo de amostras). Conteúdo baseado no material da disciplina. Funciona 100% offline.</p>' +
         '<button class="btn ghost small" id="pf_reset">Zerar meu progresso</button></div>';
    var v = el('view-profile'); v.innerHTML = h;
    el('pf_save').onclick = function () { state.name = el('pf_name').value.trim(); LS.set('espectro.name', state.name); toast('Nome salvo!'); };
    el('pf_reset').onclick = function () { if (confirm('Tem certeza? Isso apaga todo o seu progresso.')) { state.progress = {}; saveProgress(); toast('Progresso zerado.'); renderProfile(); } };
  }

  /* ---- util cor ---- */
  function shade(hex, pct) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var f = (pct < 0 ? 0 : 255), t = Math.abs(pct) / 100;
    r = Math.round((f - r) * t + r); g = Math.round((f - g) * t + g); b = Math.round((f - b) * t + b);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------------- Init ---------------- */
  applyTheme();
  showTab('home');
})();
