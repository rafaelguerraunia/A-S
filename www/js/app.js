/* ============================================================
   Pranayama — Respiração Guiada (pt-BR)
   App 100% offline: técnicas, planos, sessão guiada com sol
   animado, voz (TTS), sons e vibração, progresso local.
   ============================================================ */
'use strict';

/* ---------- utilidades ---------- */
const $ = (sel) => document.querySelector(sel);
const hasNative = typeof window.Native !== 'undefined';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function todayKey(d) {
  const x = d || new Date();
  return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') +
    '-' + String(x.getDate()).padStart(2, '0');
}

/* ---------- estado persistente ---------- */
const DEFAULT_STATE = {
  settings: { voice: true, sound: true, vib: true, theme: 'auto', reminder: '' },
  history: [],            // {d:'YYYY-MM-DD', nome, min, ts}
  plans: { iniciante: [], avancado: [] },  // dias concluídos (números 1..14)
  activePlan: 'iniciante'
};

let S;
try {
  S = Object.assign({}, DEFAULT_STATE, JSON.parse(localStorage.getItem('prana1') || '{}'));
  S.settings = Object.assign({}, DEFAULT_STATE.settings, S.settings);
  S.plans = Object.assign({}, DEFAULT_STATE.plans, S.plans);
} catch (e) { S = JSON.parse(JSON.stringify(DEFAULT_STATE)); }

function save() { localStorage.setItem('prana1', JSON.stringify(S)); }

/* ---------- tema ---------- */
function applyTheme() {
  const t = S.settings.theme;
  const dark = t === 'escuro' ||
    (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#121A2B' : '#FFF8EF');
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ============================================================
   DADOS — TÉCNICAS DE PRANAYAMA
   pattern.type: simple | alt | surya | fast
   ============================================================ */
const TECHS = [
  {
    id: 'adham', nome: 'Respiração Diafragmática', sanskrit: 'Adham Pranayama',
    emoji: '🫁', nivel: 'iniciante',
    resumo: 'A base de todo pranayama: respirar com a barriga, usando o diafragma.',
    objetivo: 'Reeducar a respiração para usar o diafragma, acalmando o sistema nervoso e preparando o corpo para as demais técnicas.',
    beneficios: ['Reduz estresse e ansiedade', 'Melhora a oxigenação do sangue',
      'Fortalece o diafragma', 'Base para todas as outras técnicas'],
    passos: ['Sente-se com a coluna ereta ou deite-se de barriga para cima.',
      'Coloque uma mão sobre a barriga e outra sobre o peito.',
      'Inspire pelo nariz devagar, deixando a barriga expandir (a mão do peito quase não se move).',
      'Expire pelo nariz lentamente, sentindo a barriga baixar.',
      'Mantenha o ritmo suave, sem forçar.'],
    cuidados: ['Se sentir tontura, volte a respirar normalmente.'],
    pattern: { type: 'simple', in: 4, holdIn: 0, out: 6, holdOut: 0, cycles: 10 }
  },
  {
    id: 'dirga', nome: 'Respiração Completa', sanskrit: 'Dirga Pranayama',
    emoji: '🌬️', nivel: 'iniciante',
    resumo: 'Respiração em três partes: barriga, costelas e peito.',
    objetivo: 'Aumentar a capacidade pulmonar usando toda a extensão dos pulmões, em três estágios contínuos.',
    beneficios: ['Amplia a capacidade respiratória', 'Melhora a postura e a consciência corporal',
      'Acalma a mente', 'Prepara para técnicas avançadas'],
    passos: ['Sente-se confortavelmente com a coluna ereta.',
      'Inspire enchendo primeiro a barriga, depois as costelas e por fim o peito, num movimento contínuo.',
      'Expire na ordem inversa: esvazie o peito, as costelas e a barriga.',
      'Imagine uma onda subindo na inspiração e descendo na expiração.'],
    cuidados: ['Não force o enchimento máximo dos pulmões no início.'],
    pattern: { type: 'simple', in: 5, holdIn: 0, out: 7, holdOut: 0, cycles: 8 }
  },
  {
    id: 'sama', nome: 'Respiração Quadrada', sanskrit: 'Sama Vritti',
    emoji: '🔲', nivel: 'iniciante',
    resumo: 'Quatro tempos iguais: inspira, segura, expira, segura.',
    objetivo: 'Equilibrar corpo e mente com um ritmo respiratório perfeitamente simétrico, ótimo para foco e concentração.',
    beneficios: ['Aumenta o foco e a clareza mental', 'Equilibra o sistema nervoso',
      'Reduz a pressão arterial', 'Usada até por militares para controle do estresse'],
    passos: ['Sente-se com a coluna ereta e ombros relaxados.',
      'Inspire pelo nariz contando 4 segundos.',
      'Segure o ar nos pulmões por 4 segundos, sem tensão.',
      'Expire pelo nariz em 4 segundos.',
      'Mantenha os pulmões vazios por 4 segundos e recomece.'],
    cuidados: ['Se as retenções gerarem ansiedade, reduza para 3 segundos.',
      'Evite retenções longas na gravidez.'],
    pattern: { type: 'simple', in: 4, holdIn: 4, out: 4, holdOut: 4, cycles: 8 }
  },
  {
    id: 'bhramari', nome: 'Respiração da Abelha', sanskrit: 'Bhramari Pranayama',
    emoji: '🐝', nivel: 'iniciante',
    resumo: 'Expire produzindo um zumbido suave, como uma abelha.',
    objetivo: 'Acalmar instantaneamente a mente através da vibração sonora do zumbido, aliviando ansiedade, raiva e agitação.',
    beneficios: ['Alívio rápido de ansiedade e tensão', 'A vibração relaxa o cérebro',
      'Melhora a qualidade do sono', 'Ajuda em dores de cabeça leves'],
    passos: ['Sente-se em um lugar silencioso e feche os olhos.',
      'Se quiser, tampe levemente os ouvidos com os polegares.',
      'Inspire profundamente pelo nariz.',
      'Expire produzindo um zumbido contínuo ("mmmm..."), de boca fechada.',
      'Sinta a vibração na cabeça e no peito.'],
    cuidados: ['Não pratique deitado.', 'O zumbido deve ser suave, sem esforço na garganta.'],
    pattern: {
      type: 'simple', in: 4, holdIn: 0, out: 8, holdOut: 0, cycles: 7,
      outLabel: 'Zumbido', outCue: 'Expire zumbindo como uma abelha'
    }
  },
  {
    id: 'nadi', nome: 'Respiração Alternada', sanskrit: 'Nadi Shodhana',
    emoji: '👃', nivel: 'iniciante',
    resumo: 'Alterne as narinas a cada respiração, sem retenção.',
    objetivo: 'Purificar os canais de energia (nadis) e equilibrar os dois hemisférios do cérebro, trazendo calma e clareza.',
    beneficios: ['Equilibra os hemisférios cerebrais', 'Reduz ansiedade e insônia',
      'Melhora a concentração', 'Purifica as vias respiratórias'],
    passos: ['Com a mão direita, dobre indicador e médio em direção à palma.',
      'Use o polegar para fechar a narina direita e o anelar para a esquerda.',
      'Feche a direita e inspire pela esquerda.',
      'Feche a esquerda e expire pela direita.',
      'Inspire pela direita, feche-a e expire pela esquerda. Isso completa um ciclo.'],
    cuidados: ['Pratique com o nariz desobstruído.', 'Movimentos suaves, sem apertar o nariz.'],
    pattern: { type: 'alt', in: 4, holdIn: 0, out: 6, cycles: 6 }
  },
  {
    id: 'r478', nome: 'Respiração 4-7-8', sanskrit: 'Relaxamento profundo',
    emoji: '🌙', nivel: 'iniciante',
    resumo: 'Inspire em 4, segure em 7, expire em 8. Ideal antes de dormir.',
    objetivo: 'Induzir relaxamento profundo e facilitar o sono, com uma expiração longa que ativa o sistema nervoso parassimpático.',
    beneficios: ['Ajuda a adormecer mais rápido', 'Reduz picos de ansiedade',
      'Diminui a frequência cardíaca', 'Simples de praticar em qualquer lugar'],
    passos: ['Sente-se ou deite-se confortavelmente.',
      'Encoste a ponta da língua atrás dos dentes superiores.',
      'Expire completamente pela boca.',
      'Inspire pelo nariz contando 4.',
      'Segure o ar contando 7.',
      'Expire pela boca contando 8, com um leve sopro.'],
    cuidados: ['Pode dar leve tontura no começo: pratique sentado.',
      'Comece com 4 ciclos e aumente aos poucos.'],
    pattern: { type: 'simple', in: 4, holdIn: 7, out: 8, holdOut: 0, cycles: 6 }
  },
  {
    id: 'ujjayi', nome: 'Respiração Vitoriosa', sanskrit: 'Ujjayi Pranayama',
    emoji: '🌊', nivel: 'avancado',
    resumo: 'Respiração com som de oceano, contraindo levemente a garganta.',
    objetivo: 'Gerar calor interno e foco profundo através do som oceânico da glote, usada também durante a prática de yoga.',
    beneficios: ['Aquece o corpo por dentro', 'Aumenta o foco meditativo',
      'Regula a pressão arterial', 'Alonga naturalmente a respiração'],
    passos: ['Sente-se com a coluna ereta.',
      'Contraia levemente o fundo da garganta (como ao embaçar um espelho, mas de boca fechada).',
      'Inspire pelo nariz produzindo um som suave de oceano.',
      'Expire pelo nariz mantendo o mesmo som constante.',
      'O som deve ser audível apenas para você.'],
    cuidados: ['A contração é sutil: não aperte a garganta.',
      'Evite em caso de pressão alta descontrolada.'],
    pattern: { type: 'simple', in: 6, holdIn: 0, out: 8, holdOut: 0, cycles: 10 }
  },
  {
    id: 'nadiret', nome: 'Alternada com Retenção', sanskrit: 'Nadi Shodhana + Kumbhaka',
    emoji: '🧘', nivel: 'avancado',
    resumo: 'Respiração alternada com retenção do ar entre as narinas.',
    objetivo: 'Aprofundar a purificação energética acrescentando kumbhaka (retenção), expandindo o controle sobre o prana.',
    beneficios: ['Controle respiratório avançado', 'Calma mental profunda',
      'Aumenta a capacidade pulmonar', 'Prepara para meditações longas'],
    passos: ['Adote a mesma posição da Respiração Alternada.',
      'Inspire pela narina esquerda em 4 tempos.',
      'Feche as duas narinas e segure o ar por 8 tempos.',
      'Expire pela direita em 8 tempos.',
      'Repita começando pela direita. Isso completa um ciclo.'],
    cuidados: ['Domine antes a versão sem retenção.',
      'Contraindicada para hipertensos e gestantes (versão com retenção).',
      'Nunca force a retenção.'],
    pattern: { type: 'alt', in: 4, holdIn: 8, out: 8, cycles: 6 }
  },
  {
    id: 'surya', nome: 'Respiração Solar', sanskrit: 'Surya Bhedana',
    emoji: '☀️', nivel: 'avancado',
    resumo: 'Inspire sempre pela narina direita: o canal do sol.',
    objetivo: 'Ativar a energia solar (pingala nadi): aquecer o corpo, despertar a mente e aumentar a vitalidade e a disposição.',
    beneficios: ['Gera calor e energia', 'Combate sonolência e apatia',
      'Estimula a digestão', 'Ideal para manhãs frias'],
    passos: ['Sente-se com a coluna ereta.',
      'Feche a narina esquerda com o anelar.',
      'Inspire lenta e profundamente pela narina direita.',
      'Feche as duas narinas e retenha brevemente.',
      'Expire devagar pela narina esquerda.',
      'Repita sempre inspirando pela direita.'],
    cuidados: ['Evite à noite (é energizante).',
      'Contraindicada para hipertensos e em crises de ansiedade.'],
    pattern: { type: 'surya', in: 4, holdIn: 4, out: 8, cycles: 7 }
  },
  {
    id: 'kapalabhati', nome: 'Brilho do Crânio', sanskrit: 'Kapalabhati',
    emoji: '✨', nivel: 'avancado',
    resumo: 'Expirações rápidas e vigorosas pelo abdômen. Técnica de limpeza.',
    objetivo: 'Limpar as vias respiratórias e energizar corpo e mente com expirações curtas e ativas, contraindo o abdômen.',
    beneficios: ['Energia imediata (substitui o café!)', 'Fortalece o abdômen e o diafragma',
      'Limpa as vias respiratórias', 'Desperta e clareia a mente'],
    passos: ['Sente-se firme, coluna ereta, mãos nos joelhos.',
      'Inspire fundo uma vez.',
      'Expire em golpes curtos e rápidos, contraindo a barriga a cada golpe (a inspiração acontece sozinha).',
      'Siga o ritmo do som: cerca de 1 expiração por segundo.',
      'Ao fim da rodada, inspire fundo e segure alguns segundos.'],
    cuidados: ['Sempre com estômago vazio.',
      'Contraindicada na gravidez, hipertensão, problemas cardíacos, hérnias e cirurgias recentes.',
      'Pare imediatamente se sentir tontura.'],
    pattern: { type: 'fast', breaths: 30, rounds: 3, restIn: 4, retention: 12, restOut: 8 }
  },
  {
    id: 'bhastrika', nome: 'Respiração do Fole', sanskrit: 'Bhastrika',
    emoji: '🔥', nivel: 'avancado',
    resumo: 'Inspirações e expirações vigorosas, como um fole de ferreiro.',
    objetivo: 'Gerar máxima energia e calor interno, movimentando grande volume de ar com inspirações e expirações ativas.',
    beneficios: ['Aumenta drasticamente a energia', 'Gera calor corporal',
      'Fortalece pulmões e diafragma', 'Melhora a resistência respiratória'],
    passos: ['Sente-se firme, coluna ereta.',
      'Inspire e expire vigorosamente pelo nariz, com força igual nos dois movimentos.',
      'Use o abdômen como um fole, num ritmo forte e constante.',
      'Ao fim da rodada, inspire fundo e retenha o ar confortavelmente.',
      'Expire devagar e descanse antes da próxima rodada.'],
    cuidados: ['Técnica intensa: domine antes o Kapalabhati.',
      'Mesmas contraindicações do Kapalabhati.',
      'Comece com poucas repetições.'],
    pattern: { type: 'fast', breaths: 20, rounds: 3, restIn: 4, retention: 16, restOut: 8 }
  }
];

function tech(id) { return TECHS.find((t) => t.id === id); }

/* ============================================================
   DADOS — PLANOS (14 dias cada)
   ============================================================ */
const PLANS = {
  iniciante: {
    nome: 'Jornada Iniciante', emoji: '🌅',
    objetivo: 'Em 14 dias, construir o hábito diário e dominar as 6 técnicas fundamentais de pranayama.',
    dias: [
      { t: 'Primeiro contato', itens: [['adham', 8]] },
      { t: 'Consolidando a base', itens: [['adham', 10]] },
      { t: 'Ritmo e simetria', itens: [['adham', 6], ['sama', 6]] },
      { t: 'Foco no quadrado', itens: [['sama', 8]] },
      { t: 'O som que acalma', itens: [['adham', 6], ['bhramari', 5]] },
      { t: 'Respiração em 3 partes', itens: [['dirga', 8]] },
      { t: 'Dia leve', itens: [['bhramari', 6]] },
      { t: 'Ampliando o fôlego', itens: [['dirga', 8], ['sama', 6]] },
      { t: 'Alternando narinas', itens: [['nadi', 5]] },
      { t: 'Equilíbrio e calma', itens: [['nadi', 6], ['bhramari', 5]] },
      { t: 'Respiração plena', itens: [['dirga', 10]] },
      { t: 'Combinando técnicas', itens: [['nadi', 6], ['sama', 8]] },
      { t: 'Preparando o sono', itens: [['r478', 6], ['bhramari', 5]] },
      { t: 'Integração final', itens: [['adham', 6], ['nadi', 6], ['r478', 6]] }
    ]
  },
  avancado: {
    nome: 'Jornada Avançada', emoji: '🔥',
    objetivo: 'Em 14 dias, dominar retenções, técnicas energizantes e a respiração solar. Requer base sólida nas técnicas iniciantes.',
    dias: [
      { t: 'O som do oceano', itens: [['ujjayi', 8]] },
      { t: 'Oceano e equilíbrio', itens: [['ujjayi', 10], ['nadi', 6]] },
      { t: 'Primeira retenção', itens: [['nadiret', 5]] },
      { t: 'Despertar energético', itens: [['kapalabhati', 2], ['ujjayi', 6]] },
      { t: 'Retenção e vibração', itens: [['nadiret', 6], ['bhramari', 6]] },
      { t: 'Energia do sol', itens: [['surya', 7]] },
      { t: 'Dia leve', itens: [['ujjayi', 8], ['r478', 5]] },
      { t: 'Limpeza completa', itens: [['kapalabhati', 3]] },
      { t: 'Retenções longas', itens: [['nadiret', 8]] },
      { t: 'O fole desperta', itens: [['bhastrika', 2], ['nadi', 6]] },
      { t: 'Sol e equilíbrio', itens: [['surya', 7], ['nadiret', 5]] },
      { t: 'Fogo e oceano', itens: [['kapalabhati', 3], ['ujjayi', 8]] },
      { t: 'Potência máxima', itens: [['bhastrika', 3], ['bhramari', 6]] },
      { t: 'Mestre do prana', itens: [['kapalabhati', 2], ['nadiret', 6], ['ujjayi', 8]] }
    ]
  }
};

const TIPS = [
  'Pranayama vem do sânscrito: prana (energia vital) + ayama (expansão).',
  'Pratique sempre de estômago vazio, ao menos 2 horas após refeições.',
  'A expiração mais longa que a inspiração acalma o sistema nervoso.',
  'O melhor horário para praticar é ao nascer do sol, com o ar mais puro.',
  'Respire sempre pelo nariz, salvo quando a técnica indicar o contrário.',
  'Constância vale mais que duração: 10 minutos todo dia superam 1 hora por semana.',
  'Mantenha a coluna ereta: o ar precisa de espaço para circular.',
  'Nunca force a retenção do ar. O progresso vem naturalmente.',
  'Se sentir tontura, pare e volte à respiração natural. Isso é normal no início.',
  'Após o pranayama, fique 1 minuto em silêncio observando os efeitos.'
];

/* ============================================================
   ÁUDIO — bipes e sinos com WebAudio
   ============================================================ */
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function tone(freqStart, freqEnd, dur, vol, type) {
  if (!S.settings.sound || !audioCtx) return;
  try {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type || 'sine';
    const t0 = audioCtx.currentTime;
    o.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd && freqEnd !== freqStart) {
      o.frequency.linearRampToValueAtTime(freqEnd, t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  } catch (e) { }
}

const sfx = {
  in: () => tone(392, 587, 0.5, 0.18),
  out: () => tone(587, 349, 0.6, 0.18),
  hold: () => tone(523, 523, 0.25, 0.14),
  tick: () => tone(880, 880, 0.07, 0.12, 'triangle'),
  gong: () => { tone(660, 660, 1.4, 0.22); setTimeout(() => tone(440, 440, 1.8, 0.16), 120); }
};

/* ---------- voz e vibração ---------- */
function speak(text) {
  if (!S.settings.voice || !text) return;
  if (hasNative) { try { Native.speak(text); } catch (e) { } return; }
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'pt-BR'; u.rate = 0.95;
    speechSynthesis.speak(u);
  } catch (e) { }
}
function stopSpeak() {
  if (hasNative) { try { Native.stopSpeak(); } catch (e) { } }
  else { try { speechSynthesis.cancel(); } catch (e) { } }
}
function vibrate(pattern) {
  if (!S.settings.vib) return;
  if (hasNative) { try { Native.vibrate(String(pattern)); } catch (e) { } return; }
  if (navigator.vibrate) {
    navigator.vibrate(String(pattern).split(',').map(Number));
  }
}
function keepScreenOn(on) {
  if (hasNative) { try { Native.keepScreenOn(on); } catch (e) { } }
}

/* ============================================================
   MOTOR DA SESSÃO — construção das fases
   Fase: {kind, secs, label, sub, cue, scale, fast?, breaths?}
   kind: prep | in | hold | out | rest | fast | done-marker
   ============================================================ */
function phIn(secs, label, cue, sub) {
  return { kind: 'in', secs, label: label || 'Inspire', cue: cue || 'Inspire', sub: sub || '' };
}
function phHold(secs, sub) {
  return { kind: 'hold', secs, label: 'Segure', cue: 'Segure', sub: sub || '' };
}
function phOut(secs, label, cue, sub) {
  return { kind: 'out', secs, label: label || 'Expire', cue: cue || 'Expire', sub: sub || '' };
}
function phHoldOut(secs) {
  return { kind: 'holdout', secs, label: 'Vazio', cue: 'Mantenha os pulmões vazios', sub: '' };
}

function buildTechPhases(t, cyclesOverride) {
  const p = t.pattern;
  const phases = [];
  const cycles = cyclesOverride ||
    (p.type === 'fast' ? p.rounds : p.cycles);

  if (p.type === 'simple') {
    for (let i = 0; i < cycles; i++) {
      phases.push(phIn(p.in, p.inLabel, p.inCue));
      if (p.holdIn) phases.push(phHold(p.holdIn));
      phases.push(phOut(p.out, p.outLabel, p.outCue));
      if (p.holdOut) phases.push(phHoldOut(p.holdOut));
    }
  } else if (p.type === 'alt') {
    for (let i = 0; i < cycles; i++) {
      phases.push(phIn(p.in, 'Inspire', 'Inspire pela narina esquerda', '👈 narina esquerda'));
      if (p.holdIn) phases.push(phHold(p.holdIn, 'feche as duas narinas'));
      phases.push(phOut(p.out, 'Expire', 'Expire pela narina direita', '👉 narina direita'));
      phases.push(phIn(p.in, 'Inspire', 'Inspire pela narina direita', '👉 narina direita'));
      if (p.holdIn) phases.push(phHold(p.holdIn, 'feche as duas narinas'));
      phases.push(phOut(p.out, 'Expire', 'Expire pela narina esquerda', '👈 narina esquerda'));
    }
  } else if (p.type === 'surya') {
    for (let i = 0; i < cycles; i++) {
      phases.push(phIn(p.in, 'Inspire', 'Inspire pela narina direita', '👉 narina direita'));
      if (p.holdIn) phases.push(phHold(p.holdIn, 'feche as duas narinas'));
      phases.push(phOut(p.out, 'Expire', 'Expire pela narina esquerda', '👈 narina esquerda'));
    }
  } else if (p.type === 'fast') {
    for (let i = 0; i < cycles; i++) {
      phases.push({
        kind: 'fast', secs: p.breaths, breaths: p.breaths,
        label: 'Ritmo rápido',
        cue: 'Expirações rápidas e ritmadas, no som dos toques',
        sub: 'contraia a barriga a cada toque'
      });
      phases.push(phIn(p.restIn, 'Inspire fundo', 'Agora inspire fundo'));
      if (p.retention) phases.push(phHold(p.retention, 'retenha confortavelmente'));
      phases.push(phOut(p.restOut, 'Solte', 'Solte o ar devagar'));
      if (i < cycles - 1) {
        phases.push({
          kind: 'rest', secs: 10, label: 'Descanse',
          cue: 'Descanse, respire naturalmente', sub: 'próxima rodada em instantes'
        });
      }
    }
  }
  return phases;
}

/* monta a lista de fases de uma sessão (1 técnica ou 1 dia de plano) */
function buildSession(items, titulo) {
  let phases = [{
    kind: 'prep', secs: 6, label: 'Prepare-se',
    cue: 'Prepare-se. Sente-se com a coluna ereta e relaxe os ombros.',
    sub: 'coluna ereta, ombros soltos'
  }];
  items.forEach((it, idx) => {
    const t = tech(it[0]);
    if (idx > 0) {
      phases.push({
        kind: 'rest', secs: 12, label: 'Transição',
        cue: 'Muito bem. A seguir: ' + t.nome + '. Respire naturalmente.',
        sub: 'a seguir: ' + t.nome + ' ' + t.emoji
      });
    }
    phases = phases.concat(buildTechPhases(t, it[1]));
  });
  const total = phases.reduce((a, p) => a + p.secs, 0);
  return { titulo, phases, total };
}

/* ============================================================
   MOTOR DA SESSÃO — execução
   ============================================================ */
const sess = {
  active: false, phases: [], idx: -1, total: 0, elapsedBefore: 0,
  phaseStart: 0, paused: false, pausedAt: 0, timer: null,
  lastShownSec: -1, lastBreath: -1, onFinish: null, titulo: ''
};

function startSession(built, onFinish) {
  ensureAudio();
  sess.active = true;
  sess.phases = built.phases;
  sess.total = built.total;
  sess.titulo = built.titulo;
  sess.idx = -1;
  sess.elapsedBefore = 0;
  sess.paused = false;
  sess.onFinish = onFinish || null;

  $('#sessTitle').textContent = built.titulo;
  $('#sessBar').style.width = '0%';
  $('#sessPause').textContent = '⏸ Pausar';
  $('#session').classList.remove('hidden');
  keepScreenOn(true);

  nextPhase();
  sess.timer = setInterval(tick, 120);
}

function setSun(kind, secs) {
  const core = $('#sunCore');
  core.classList.remove('pulse');
  let scale, glow = false;
  if (kind === 'in') { scale = 1; glow = true; }
  else if (kind === 'hold') { scale = 1; glow = true; }
  else if (kind === 'out') { scale = 0.62; }
  else if (kind === 'holdout') { scale = 0.62; }
  else if (kind === 'fast') {
    core.style.transition = 'none';
    core.classList.add('pulse');
    return;
  } else { scale = 0.78; }
  if (kind === 'hold' || kind === 'holdout') {
    core.style.transition = 'transform .3s, box-shadow .3s';
  } else {
    core.style.transition = 'transform ' + secs + 's ease-in-out, box-shadow ' + secs + 's ease-in-out';
  }
  // força reflow para a nova transição valer
  void core.offsetWidth;
  core.style.transform = 'scale(' + scale + ')';
  core.classList.toggle('glow', glow);
}

function cycleLabel() {
  // conta apenas fases de inspiração já percorridas para exibir "ciclo x/y"
  const ins = sess.phases.filter((p) => p.kind === 'in' || p.kind === 'fast').length;
  let done = 0;
  for (let i = 0; i <= sess.idx; i++) {
    const k = sess.phases[i].kind;
    if (k === 'in' || k === 'fast') done++;
  }
  return done > 0 ? done + '/' + ins : '';
}

function nextPhase() {
  sess.idx++;
  if (sess.idx >= sess.phases.length) { finishSession(true); return; }
  const p = sess.phases[sess.idx];
  sess.phaseStart = Date.now();
  sess.lastShownSec = -1;
  sess.lastBreath = -1;

  $('#phaseLabel').textContent = p.label;
  $('#phaseSub').textContent = p.sub || '';
  $('#sessCycle').textContent = cycleLabel();
  setSun(p.kind, p.secs);

  speak(p.cue);
  if (p.kind === 'in') { sfx.in(); vibrate('60'); }
  else if (p.kind === 'out') { sfx.out(); vibrate('40,60,40'); }
  else if (p.kind === 'hold' || p.kind === 'holdout') { sfx.hold(); vibrate('120'); }
}

function tick() {
  if (!sess.active || sess.paused) return;
  const p = sess.phases[sess.idx];
  const el = (Date.now() - sess.phaseStart) / 1000;

  if (p.kind === 'fast') {
    // 1 respiração por segundo, com toque sonoro
    const breath = Math.min(p.breaths, Math.floor(el) + 1);
    if (breath !== sess.lastBreath) {
      sess.lastBreath = breath;
      sfx.tick(); vibrate('30');
      $('#phaseCount').textContent = breath + '/' + p.breaths;
    }
  } else {
    const remain = Math.max(0, Math.ceil(p.secs - el));
    if (remain !== sess.lastShownSec) {
      sess.lastShownSec = remain;
      $('#phaseCount').textContent = remain > 0 ? remain : '';
    }
  }

  const totalEl = sess.elapsedBefore + Math.min(el, p.secs);
  $('#sessBar').style.width = Math.min(100, totalEl / sess.total * 100) + '%';

  if (el >= p.secs) {
    sess.elapsedBefore += p.secs;
    nextPhase();
  }
}

function pauseSession() {
  if (!sess.active) return;
  if (!sess.paused) {
    sess.paused = true;
    sess.pausedAt = Date.now();
    stopSpeak();
    const core = $('#sunCore');
    const cs = getComputedStyle(core).transform;
    core.style.transition = 'none';
    core.style.transform = cs === 'none' ? '' : cs;
    core.classList.remove('pulse');
    $('#sessPause').textContent = '▶ Continuar';
    $('#phaseLabel').textContent = 'Pausado';
  } else {
    sess.paused = false;
    sess.phaseStart += (Date.now() - sess.pausedAt);
    const p = sess.phases[sess.idx];
    $('#phaseLabel').textContent = p.label;
    const el = (Date.now() - sess.phaseStart) / 1000;
    if (p.kind !== 'fast') {
      setSun(p.kind, Math.max(0.3, p.secs - el));
    } else {
      setSun('fast', 0);
    }
    $('#sessPause').textContent = '⏸ Pausar';
  }
}

function finishSession(completed) {
  clearInterval(sess.timer);
  const minutes = Math.max(1, Math.round(
    (sess.elapsedBefore + (completed ? 0 : (Date.now() - sess.phaseStart) / 1000)) / 60));
  const doneMin = completed ? Math.max(1, Math.round(sess.total / 60)) : minutes;
  sess.active = false;
  stopSpeak();
  keepScreenOn(false);

  // registra no histórico se completou ou praticou pelo menos 1 minuto
  const practiced = completed || (sess.elapsedBefore >= 60);
  if (practiced) {
    S.history.push({ d: todayKey(), nome: sess.titulo, min: doneMin, ts: Date.now() });
    if (S.history.length > 400) S.history = S.history.slice(-400);
    save();
  }

  if (completed) {
    sfx.gong();
    vibrate('80,80,80,80,200');
    speak('Prática concluída. Observe como você se sente.');
    if (sess.onFinish) sess.onFinish();
    $('#phaseLabel').textContent = 'Concluído';
    $('#phaseCount').textContent = '🙏';
    $('#phaseSub').textContent = 'observe como você se sente';
    setSun('in', 2);
    setTimeout(closeSessionUI, 2600);
  } else {
    closeSessionUI();
  }
}

function closeSessionUI() {
  $('#session').classList.add('hidden');
  const core = $('#sunCore');
  core.style.transition = 'none';
  core.style.transform = 'scale(.62)';
  core.classList.remove('pulse', 'glow');
  render(); // atualiza a tela por trás (streak, planos etc.)
}

$('#sessPause').addEventListener('click', pauseSession);
$('#sessClose').addEventListener('click', () => {
  if (!sess.active) { closeSessionUI(); return; }
  if (confirm('Encerrar a prática agora?')) {
    finishSession(false);
  }
});

/* ============================================================
   PROGRESSO — cálculos
   ============================================================ */
function daysPracticed() {
  return [...new Set(S.history.map((h) => h.d))].sort();
}

function streak() {
  const days = new Set(S.history.map((h) => h.d));
  let n = 0;
  const d = new Date();
  // hoje conta se praticou; senão começa de ontem
  if (!days.has(todayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(todayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function totalMinutes() { return S.history.reduce((a, h) => a + h.min, 0); }

/* ============================================================
   NAVEGAÇÃO / TELAS
   ============================================================ */
let viewStack = [{ name: 'home' }];

function navTo(name, param) {
  viewStack = [{ name: 'home' }];
  if (name !== 'home') viewStack.push({ name, param });
  render();
}
function pushView(name, param) {
  viewStack.push({ name, param });
  render();
}
function popView() {
  if (viewStack.length > 1) { viewStack.pop(); render(); return true; }
  return false;
}

window.handleAndroidBack = function () {
  if (sess.active) {
    if (confirm('Encerrar a prática agora?')) finishSession(false);
    return;
  }
  if (!popView()) {
    if (hasNative) { try { Native.minimizeApp(); } catch (e) { } }
  }
};

document.querySelectorAll('#bottomNav button').forEach((b) => {
  b.addEventListener('click', () => navTo(b.dataset.view));
});

function render() {
  const cur = viewStack[viewStack.length - 1];
  const rootName = viewStack.length > 1 ? viewStack[1].name : 'home';
  document.querySelectorAll('#bottomNav button').forEach((b) => {
    b.classList.toggle('active',
      b.dataset.view === (['home', 'techs', 'plans', 'progress', 'settings'].includes(cur.name) ? cur.name : rootName));
  });
  const v = $('#view');
  v.scrollTop = 0; window.scrollTo(0, 0);
  switch (cur.name) {
    case 'home': v.innerHTML = homeHTML(); bindHome(); break;
    case 'techs': v.innerHTML = techsHTML(cur.param); bindTechs(cur.param); break;
    case 'tech': v.innerHTML = techDetailHTML(cur.param); bindTechDetail(cur.param); break;
    case 'plans': v.innerHTML = plansHTML(); bindPlans(); break;
    case 'plan': v.innerHTML = planDetailHTML(cur.param); bindPlanDetail(cur.param); break;
    case 'progress': v.innerHTML = progressHTML(); break;
    case 'settings': v.innerHTML = settingsHTML(); bindSettings(); break;
  }
}

/* ---------- HOME ---------- */
function nextPlanDay(planId) {
  const done = S.plans[planId] || [];
  for (let i = 1; i <= 14; i++) if (!done.includes(i)) return i;
  return null;
}

function homeHTML() {
  const h = new Date().getHours();
  const saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const st = streak();
  const tip = TIPS[new Date().getDate() % TIPS.length];
  const planId = S.activePlan;
  const plan = PLANS[planId];
  const nd = nextPlanDay(planId);
  const doneCount = (S.plans[planId] || []).length;

  let planCard;
  if (nd) {
    const day = plan.dias[nd - 1];
    const items = day.itens.map((it) => tech(it[0]).nome).join(' + ');
    planCard = `
      <div class="card">
        <div class="row">
          <div class="grow">
            <div class="muted">${plan.emoji} ${esc(plan.nome)} — Dia ${nd} de 14</div>
            <h3 style="margin:4px 0 2px">${esc(day.t)}</h3>
            <div class="muted">${esc(items)}</div>
          </div>
        </div>
        <div class="plan-progress"><div style="width:${doneCount / 14 * 100}%"></div></div>
        <div class="spacer"></div>
        <button class="btn btn-primary" id="btnToday">▶ Praticar sessão de hoje</button>
      </div>`;
  } else {
    planCard = `
      <div class="card center">
        <div style="font-size:2rem">🏆</div>
        <h3>${esc(plan.nome)} concluída!</h3>
        <p class="muted mt">Você completou os 14 dias. ${planId === 'iniciante'
        ? 'Que tal iniciar a Jornada Avançada?' : 'Continue praticando suas técnicas favoritas.'}</p>
        <div class="spacer"></div>
        <button class="btn btn-ghost" id="btnGoPlans">Ver planos</button>
      </div>`;
  }

  return `
    <div class="hero">
      <div class="mini-sun"></div>
      <h1>${saud} ☀️</h1>
      <p class="muted">Respire. O sol nasce a cada prática.</p>
      <div class="chips">
        <span class="chip hl">🔥 ${st} ${st === 1 ? 'dia seguido' : 'dias seguidos'}</span>
        <span class="chip">⏱ ${totalMinutes()} min no total</span>
      </div>
    </div>

    ${planCard}

    <h2>Prática rápida</h2>
    <div class="card soft" style="display:flex;gap:8px;flex-wrap:wrap">
      ${['adham', 'sama', 'r478', 'bhramari'].map((id) => {
        const t = tech(id);
        return `<button class="chip quick" data-id="${id}">${t.emoji} ${esc(t.nome)}</button>`;
      }).join('')}
    </div>

    <h2>Dica do dia</h2>
    <div class="card soft"><p class="muted">💡 ${esc(tip)}</p></div>
  `;
}

function bindHome() {
  const bt = $('#btnToday');
  if (bt) bt.addEventListener('click', startTodaySession);
  const gp = $('#btnGoPlans');
  if (gp) gp.addEventListener('click', () => navTo('plans'));
  document.querySelectorAll('.quick').forEach((b) => {
    b.addEventListener('click', () => pushView('tech', b.dataset.id));
  });
}

function startTodaySession() {
  const planId = S.activePlan;
  const nd = nextPlanDay(planId);
  if (!nd) return;
  startPlanDay(planId, nd);
}

function startPlanDay(planId, dayNum) {
  const plan = PLANS[planId];
  const day = plan.dias[dayNum - 1];
  const built = buildSession(day.itens, plan.nome + ' — Dia ' + dayNum);
  startSession(built, () => {
    if (!S.plans[planId].includes(dayNum)) S.plans[planId].push(dayNum);
    S.activePlan = planId;
    save();
  });
}

/* ---------- TÉCNICAS ---------- */
function techsHTML(filter) {
  const f = filter || 'todas';
  const list = TECHS.filter((t) => f === 'todas' || t.nivel === f);
  return `
    <h1>Técnicas</h1>
    <p class="muted">Toque em uma técnica para ver objetivos, passo a passo e praticar.</p>
    <div class="spacer"></div>
    <div class="filter-row">
      ${[['todas', 'Todas'], ['iniciante', '🌱 Iniciante'], ['avancado', '🔥 Avançado']].map(([k, l]) =>
        `<button class="chip filt ${f === k ? 'active' : ''}" data-f="${k}">${l}</button>`).join('')}
    </div>
    ${list.map((t) => `
      <div class="card tech-card open-tech" data-id="${t.id}">
        <div class="tech-emoji">${t.emoji}</div>
        <div class="grow">
          <h3>${esc(t.nome)}</h3>
          <div class="sansk">${esc(t.sanskrit)}</div>
          <div class="badges">
            <span class="badge ${t.nivel}">${t.nivel === 'iniciante' ? 'Iniciante' : 'Avançado'}</span>
            <span class="badge">⏱ ~${Math.round(buildTechPhases(t).reduce((a, p) => a + p.secs, 0) / 60)} min</span>
          </div>
        </div>
        <div style="color:var(--text-soft)">›</div>
      </div>`).join('')}
  `;
}

function bindTechs(filter) {
  document.querySelectorAll('.filt').forEach((b) => {
    b.addEventListener('click', () => {
      viewStack[viewStack.length - 1].param = b.dataset.f;
      render();
    });
  });
  document.querySelectorAll('.open-tech').forEach((c) => {
    c.addEventListener('click', () => pushView('tech', c.dataset.id));
  });
}

/* ---------- DETALHE DA TÉCNICA ---------- */
const cyclesTmp = {};   // ajuste de ciclos por sessão (não persistido)

function ritmoHTML(t) {
  const p = t.pattern;
  if (p.type === 'fast') {
    return `
      <div class="ritmo">
        <div class="seg"><b>${p.breaths}</b><span>respirações<br>por rodada</span></div>
        <div class="seg"><b>${p.rounds}</b><span>rodadas</span></div>
        <div class="seg"><b>${p.retention}s</b><span>retenção</span></div>
      </div>`;
  }
  const segs = [['Inspira', p.in]];
  if (p.holdIn) segs.push(['Segura', p.holdIn]);
  segs.push(['Expira', p.out]);
  if (p.holdOut) segs.push(['Vazio', p.holdOut]);
  return `<div class="ritmo">${segs.map(([l, s]) =>
    `<div class="seg"><b>${s}s</b><span>${l}</span></div>`).join('')}</div>`;
}

function techDetailHTML(id) {
  const t = tech(id);
  const p = t.pattern;
  const isFast = p.type === 'fast';
  const unit = isFast ? 'rodadas' : 'ciclos';
  const cur = cyclesTmp[id] || (isFast ? p.rounds : p.cycles);
  const totalSecs = buildTechPhases(t, cur).reduce((a, ph) => a + ph.secs, 0);

  return `
    <button class="icon-btn" id="backBtn">←</button>
    <div class="detail-head">
      <div class="tech-emoji">${t.emoji}</div>
      <h1>${esc(t.nome)}</h1>
      <div class="sansk muted">${esc(t.sanskrit)}</div>
      <div class="badges" style="justify-content:center;margin-top:8px">
        <span class="badge ${t.nivel}">${t.nivel === 'iniciante' ? 'Iniciante' : 'Avançado'}</span>
      </div>
    </div>

    ${ritmoHTML(t)}

    <div class="card soft">
      <h2 style="margin-top:0">🎯 Objetivo</h2>
      <p class="muted">${esc(t.objetivo)}</p>
    </div>

    <div class="card">
      <h2 style="margin-top:0">✨ Benefícios</h2>
      <ul class="lista muted">${t.beneficios.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
    </div>

    <div class="card">
      <h2 style="margin-top:0">📋 Como fazer</h2>
      <ol class="passos muted">${t.passos.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    </div>

    <div class="card soft">
      <h2 style="margin-top:0">⚠️ Cuidados</h2>
      <ul class="lista muted">${t.cuidados.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    </div>

    <div class="card">
      <div class="center muted">Duração da prática</div>
      <div class="stepper">
        <button id="cycMinus">−</button>
        <div class="val">${cur} ${unit}<br><span class="muted" style="font-weight:400">~${Math.round(totalSecs / 60)} min</span></div>
        <button id="cycPlus">+</button>
      </div>
      <button class="btn btn-primary" id="btnStart">▶ Iniciar prática guiada</button>
    </div>
  `;
}

function bindTechDetail(id) {
  const t = tech(id);
  const p = t.pattern;
  const isFast = p.type === 'fast';
  const def = isFast ? p.rounds : p.cycles;
  $('#backBtn').addEventListener('click', popView);
  $('#cycMinus').addEventListener('click', () => {
    cyclesTmp[id] = Math.max(isFast ? 1 : 3, (cyclesTmp[id] || def) - 1);
    render();
  });
  $('#cycPlus').addEventListener('click', () => {
    cyclesTmp[id] = Math.min(isFast ? 6 : 30, (cyclesTmp[id] || def) + 1);
    render();
  });
  $('#btnStart').addEventListener('click', () => {
    const built = buildSession([[id, cyclesTmp[id] || def]], t.nome);
    startSession(built);
  });
}

/* ---------- PLANOS ---------- */
function plansHTML() {
  return `
    <h1>Planos de 14 dias</h1>
    <p class="muted">Jornadas guiadas com progressão diária. Complete um dia por vez.</p>
    <div class="spacer"></div>
    ${['iniciante', 'avancado'].map((pid) => {
      const p = PLANS[pid];
      const done = (S.plans[pid] || []).length;
      return `
        <div class="card open-plan" data-id="${pid}">
          <div class="row">
            <div class="tech-emoji">${p.emoji}</div>
            <div class="grow">
              <h3>${esc(p.nome)}</h3>
              <div class="muted" style="font-size:.8rem">${done}/14 dias concluídos</div>
            </div>
            <div style="color:var(--text-soft)">›</div>
          </div>
          <div class="plan-progress"><div style="width:${done / 14 * 100}%"></div></div>
        </div>`;
    }).join('')}
  `;
}

function bindPlans() {
  document.querySelectorAll('.open-plan').forEach((c) => {
    c.addEventListener('click', () => pushView('plan', c.dataset.id));
  });
}

function planDetailHTML(pid) {
  const p = PLANS[pid];
  const done = S.plans[pid] || [];
  const next = nextPlanDay(pid);
  return `
    <button class="icon-btn" id="backBtn">←</button>
    <div class="detail-head">
      <div class="tech-emoji">${p.emoji}</div>
      <h1>${esc(p.nome)}</h1>
    </div>
    <div class="card soft">
      <h2 style="margin-top:0">🎯 Objetivo</h2>
      <p class="muted">${esc(p.objetivo)}</p>
    </div>
    ${p.dias.map((d, i) => {
      const n = i + 1;
      const isDone = done.includes(n);
      const isNext = n === next;
      const locked = !isDone && !isNext;
      const items = d.itens.map((it) => tech(it[0]).emoji + ' ' + tech(it[0]).nome).join(' + ');
      return `
        <div class="plan-day ${isDone ? 'done' : isNext ? 'next' : 'locked'} ${!locked ? 'play-day' : ''}" data-n="${n}">
          <div class="day-num">${isDone ? '✓' : n}</div>
          <div class="grow">
            <h4>${esc(d.t)}</h4>
            <div class="muted">${esc(items)}</div>
          </div>
          ${isNext ? '<div style="color:var(--primary);font-weight:800">▶</div>' :
          isDone ? '<div class="muted" style="font-size:.75rem">refazer</div>' : '🔒'}
        </div>`;
    }).join('')}
  `;
}

function bindPlanDetail(pid) {
  $('#backBtn').addEventListener('click', popView);
  document.querySelectorAll('.play-day').forEach((c) => {
    c.addEventListener('click', () => {
      S.activePlan = pid; save();
      startPlanDay(pid, Number(c.dataset.n));
    });
  });
}

/* ---------- PROGRESSO ---------- */
function progressHTML() {
  const days = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const k = todayKey(d);
    const min = S.history.filter((h) => h.d === k).reduce((a, h) => a + h.min, 0);
    days.push({ k, min, lbl: d.getDate() });
  }
  const max = Math.max(5, ...days.map((d) => d.min));
  const recent = S.history.slice(-20).reverse();

  return `
    <h1>Seu progresso</h1>
    <div class="spacer"></div>
    <div class="stats-grid">
      <div class="stat"><b>${streak()}</b><span>dias seguidos</span></div>
      <div class="stat"><b>${daysPracticed().length}</b><span>dias praticados</span></div>
      <div class="stat"><b>${totalMinutes()}</b><span>minutos totais</span></div>
    </div>

    <div class="card">
      <h2 style="margin-top:0">Últimos 14 dias (min)</h2>
      <div class="chart">
        ${days.map((d) => `
          <div class="bar-wrap">
            <div class="bar ${d.min === 0 ? 'empty' : ''}" style="height:${Math.max(3, d.min / max * 100)}%"></div>
            <div class="lbl">${d.lbl}</div>
          </div>`).join('')}
      </div>
    </div>

    <div class="card">
      <h2 style="margin-top:0">Histórico recente</h2>
      ${recent.length === 0 ? '<p class="muted">Nenhuma prática registrada ainda. Comece hoje! 🌅</p>' :
      recent.map((h) => `
        <div class="hist-item">
          <span>${esc(h.nome)}</span>
          <span class="muted">${h.d.slice(8, 10)}/${h.d.slice(5, 7)} · ${h.min} min</span>
        </div>`).join('')}
    </div>
  `;
}

/* ---------- AJUSTES ---------- */
function settingsHTML() {
  const s = S.settings;
  const reminder = hasNative ? (function () { try { return Native.getReminder(); } catch (e) { return ''; } })() : '';
  const version = hasNative ? (function () { try { return Native.getAppVersion(); } catch (e) { return ''; } })() : '';
  return `
    <h1>Ajustes</h1>
    <div class="spacer"></div>
    <div class="card">
      <div class="setting-row">
        <label>🗣️ Voz guiada</label>
        <span class="switch"><input type="checkbox" id="setVoice" ${s.voice ? 'checked' : ''}><span class="track"></span></span>
      </div>
      <div class="setting-row">
        <label>🔔 Sons</label>
        <span class="switch"><input type="checkbox" id="setSound" ${s.sound ? 'checked' : ''}><span class="track"></span></span>
      </div>
      <div class="setting-row">
        <label>📳 Vibração</label>
        <span class="switch"><input type="checkbox" id="setVib" ${s.vib ? 'checked' : ''}><span class="track"></span></span>
      </div>
      <div class="setting-row">
        <label>🎨 Tema</label>
        <select id="setTheme">
          <option value="auto" ${s.theme === 'auto' ? 'selected' : ''}>Automático</option>
          <option value="claro" ${s.theme === 'claro' ? 'selected' : ''}>Claro</option>
          <option value="escuro" ${s.theme === 'escuro' ? 'selected' : ''}>Escuro</option>
        </select>
      </div>
    </div>

    ${hasNative ? `
    <div class="card">
      <div class="setting-row">
        <label>⏰ Lembrete diário</label>
        <span class="switch"><input type="checkbox" id="setRem" ${reminder ? 'checked' : ''}><span class="track"></span></span>
      </div>
      <div class="setting-row" id="remTimeRow" style="${reminder ? '' : 'display:none'}">
        <label>Horário</label>
        <input type="time" id="setRemTime" value="${reminder || '07:00'}">
      </div>
    </div>` : ''}

    <div class="card">
      <h2 style="margin-top:0">Sobre</h2>
      <p class="muted">Pranayama — Respiração Guiada${version ? ' · v' + esc(version) : ''}<br><br>
      Treinamento de respiração do yoga, do nível iniciante ao avançado, com guia de voz, sons e o sol como seu ritmo. 100% offline.<br><br>
      ⚠️ Conteúdo educativo de bem-estar — não substitui orientação médica. Em caso de problemas respiratórios, cardíacos, pressão alta ou gravidez, consulte um profissional antes de praticar.</p>
    </div>

    <button class="btn btn-danger" id="btnReset">Apagar todos os dados</button>
  `;
}

function bindSettings() {
  $('#setVoice').addEventListener('change', (e) => { S.settings.voice = e.target.checked; save(); });
  $('#setSound').addEventListener('change', (e) => { S.settings.sound = e.target.checked; save(); ensureAudio(); if (e.target.checked) sfx.hold(); });
  $('#setVib').addEventListener('change', (e) => { S.settings.vib = e.target.checked; save(); if (e.target.checked) vibrate('80'); });
  $('#setTheme').addEventListener('change', (e) => { S.settings.theme = e.target.value; save(); applyTheme(); });

  const rem = $('#setRem');
  if (rem) {
    rem.addEventListener('change', (e) => {
      if (e.target.checked) {
        $('#remTimeRow').style.display = '';
        applyReminder($('#setRemTime').value || '07:00');
      } else {
        $('#remTimeRow').style.display = 'none';
        try { Native.cancelDailyReminder(); } catch (err) { }
      }
    });
    $('#setRemTime').addEventListener('change', (e) => applyReminder(e.target.value));
  }

  $('#btnReset').addEventListener('click', () => {
    if (confirm('Apagar todo o histórico e progresso? Essa ação não pode ser desfeita.')) {
      localStorage.removeItem('prana1');
      location.reload();
    }
  });
}

function applyReminder(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  try { Native.setDailyReminder(h, m); } catch (e) { }
}

/* ---------- inicialização ---------- */
applyTheme();
render();
document.addEventListener('click', ensureAudio, { once: true });
