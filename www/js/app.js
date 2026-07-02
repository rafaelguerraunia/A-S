"use strict";
/* ============================================================
   APERTA & SOLTA v2.1.0 — exercícios de assoalho pélvico (Kegel)
   App offline em pt-BR. Dados no localStorage.
   v2: ponte nativa Android (window.Native), modo escuro,
   lembrete diário, backup/restauração, tela ligada, PWA.
   v2.1: respiração guiada, modo bolso, posições, dicas,
   planos temáticos, treino misto, proteção de sequência,
   retrospecto semanal, sintomas×treino, jornada de 90 dias.
   ============================================================ */

var APP_VERSION = "2.1.0";

/* ============================================================
   PONTE NATIVA ANDROID (window.Native via JavascriptInterface)
   Sempre com fallback web e try/catch — nada pode quebrar.
   ============================================================ */
function hasNative(){
  try{ return typeof window.Native!=="undefined" && window.Native!==null; }catch(e){ return false; }
}
function nativeCall(fn){
  try{
    if(hasNative() && typeof window.Native[fn]==="function"){
      var args=Array.prototype.slice.call(arguments,1);
      return window.Native[fn].apply(window.Native,args);
    }
  }catch(e){}
  return undefined;
}

/* ---------- Programas de treino ----------
   squeeze = segundos contraindo | hold = mantém apertado
   rest = segundos relaxando | reps = repetições            */
const PROGRAMS = [
  { id:"iniciante", icon:"🌱", name:"Iniciante", badge:"Comece aqui", pos:"deitada",
    desc:"Contrações curtas para aprender o movimento. 2 min.",
    squeeze:3, hold:0, rest:3, reps:10 },
  { id:"resistencia", icon:"💪", name:"Resistência", badge:"Intermediário", pos:"sentada",
    desc:"Segure a contração por mais tempo. ~4 min.",
    squeeze:2, hold:5, rest:5, reps:12 },
  { id:"rapidas", icon:"⚡", name:"Contrações rápidas", badge:"Força", pos:"sentada",
    desc:"Apertos rápidos para reflexo e tônus. ~2 min.",
    squeeze:1, hold:0, rest:1, reps:20 },
  { id:"avancado", icon:"🔥", name:"Avançado", badge:"Desafio", pos:"empe",
    desc:"Segura longa + resistência. ~6 min.",
    squeeze:3, hold:8, rest:5, reps:15 },
  { id:"misto", icon:"🔄", name:"Misto Fisio", badge:"Completo", pos:"sentada",
    desc:"Alterna contrações longas e rápidas, como na fisioterapia. ~5 min.",
    squeeze:3, hold:6, rest:5, reps:16,
    mix:[ {squeeze:3,hold:6,rest:5},{squeeze:3,hold:6,rest:5},{squeeze:3,hold:6,rest:5},
          {squeeze:1,hold:0,rest:2},{squeeze:1,hold:0,rest:2},{squeeze:1,hold:0,rest:2},
          {squeeze:1,hold:0,rest:2},{squeeze:1,hold:0,rest:2} ] },
  { id:"relax", icon:"🌙", name:"Relaxamento", badge:"Calmaria", pos:"deitada",
    desc:"Respiração e soltura. Alivia a tensão pélvica.",
    squeeze:4, hold:0, rest:6, reps:8 },
  { id:"liberacao", icon:"🧘", name:"Liberação (tensão)", badge:"Hipertônus", pos:"deitada",
    desc:"Soltura longa e respiração para quem tem o assoalho tenso demais.",
    squeeze:2, hold:0, rest:10, reps:6 },
];

const PROG = Object.fromEntries(PROGRAMS.map(p=>[p.id,p]));

/* ---------- Planos temáticos de 4 semanas (v2.1) ----------
   "rest" = dia de descanso. Progresso salvo por plano.       */
const PLANS = {
  classico: { name:"Clássico", icon:"🌸",
    desc:"Progressão equilibrada do zero ao avançado.",
    weeks:[
      { title:"Semana 1 · Fundação",          days:["iniciante","relax","iniciante","rest","iniciante","relax","rest"] },
      { title:"Semana 2 · Construindo força", days:["iniciante","resistencia","relax","resistencia","rest","iniciante","rest"] },
      { title:"Semana 3 · Resistência",       days:["resistencia","rapidas","relax","resistencia","rapidas","rest","relax"] },
      { title:"Semana 4 · Avançado",          days:["resistencia","avancado","rapidas","relax","avancado","resistencia","rest"] },
    ]},
  posparto: { name:"Pós-parto", icon:"🤱",
    desc:"Retomada bem suave, com muito descanso e escuta do corpo.",
    note:"Converse com seu médico ou fisioterapeuta antes de começar — especialmente nas primeiras 6 semanas após o parto. Pare se sentir dor ou desconforto.",
    weeks:[
      { title:"Semana 1 · Reconexão",   days:["liberacao","rest","relax","rest","liberacao","rest","rest"] },
      { title:"Semana 2 · Despertar",   days:["relax","rest","iniciante","rest","relax","iniciante","rest"] },
      { title:"Semana 3 · Base",        days:["iniciante","rest","iniciante","relax","rest","iniciante","rest"] },
      { title:"Semana 4 · Fortalecendo",days:["iniciante","resistencia","rest","iniciante","relax","resistencia","rest"] },
    ]},
  incontinencia: { name:"Incontinência", icon:"💧",
    desc:"Foco em contrações rápidas e reflexo para perdas de esforço (tosse, espirro, riso).",
    weeks:[
      { title:"Semana 1 · Reflexo",        days:["iniciante","rapidas","rest","iniciante","rapidas","rest","relax"] },
      { title:"Semana 2 · Rapidez",        days:["rapidas","resistencia","rest","rapidas","iniciante","rapidas","rest"] },
      { title:"Semana 3 · Força + reflexo",days:["rapidas","resistencia","rapidas","rest","resistencia","rapidas","rest"] },
      { title:"Semana 4 · Consolidação",   days:["rapidas","avancado","rest","rapidas","resistencia","misto","rest"] },
    ]},
  hipertonia: { name:"Assoalho tenso", icon:"🕊️",
    desc:"Para quem tem o assoalho tenso demais: soltar antes de fortalecer.",
    note:"Neste plano o foco é relaxar, não apertar. Se sentir dor, pare e procure um(a) fisioterapeuta pélvica.",
    weeks:[
      { title:"Semana 1 · Soltar",     days:["liberacao","relax","rest","liberacao","relax","rest","liberacao"] },
      { title:"Semana 2 · Respirar",   days:["relax","liberacao","rest","relax","liberacao","relax","rest"] },
      { title:"Semana 3 · Equilíbrio", days:["liberacao","iniciante","relax","rest","liberacao","iniciante","rest"] },
      { title:"Semana 4 · Integração", days:["relax","iniciante","liberacao","rest","iniciante","relax","rest"] },
    ]},
};
function activePlan(){ return PLANS[DB.plans.active] || PLANS.classico; }
function planFlat(pl){ return pl.weeks.flatMap(w=>w.days); } // 28 entradas
function planDoneCount(id){ return (DB.plans.progress&&DB.plans.progress[id])||0; }

/* ---------- Mini-jogos (Modo Divertido) ----------
   Cada jogo é um treino com uma animação própria (campo "game"). */
const GAMES = [
  { id:"balao", game:"balao", icon:"🎈", name:"Balão das Nuvens", badge:"Relax",
    desc:"Encha o balão a cada contração e suba pelo céu.",
    squeeze:3, hold:2, rest:4, reps:10 },
  { id:"jardim", game:"jardim", icon:"🌸", name:"Jardim Florido", badge:"Calmo",
    desc:"Cada contração faz uma flor desabrochar no jardim.",
    squeeze:3, hold:3, rest:4, reps:8 },
  { id:"foguete", game:"foguete", icon:"🚀", name:"Foguete", badge:"Energia",
    desc:"Acione o propulsor apertando e cruze os anéis.",
    squeeze:2, hold:1, rest:3, reps:12 },
  { id:"aquario", game:"aquario", icon:"🐠", name:"Aquário Encantado", badge:"Tranquilo",
    desc:"Faça o peixinho subir entre as bolhas a cada contração.",
    squeeze:3, hold:3, rest:5, reps:9 },
  { id:"fogos", game:"fogos", icon:"🎆", name:"Show de Fogos", badge:"Festa",
    desc:"Carregue apertando e solte para estourar os fogos!",
    squeeze:4, hold:1, rest:3, reps:10 },
  // v2.1 — desbloqueáveis por nível de progressão
  { id:"borboleta", game:"borboleta", icon:"🦋", name:"Borboleta no Campo", badge:"Leveza",
    desc:"Faça a borboleta voar entre as flores a cada contração.",
    squeeze:3, hold:2, rest:4, reps:10, unlock:3 },
  { id:"ondas", game:"ondas", icon:"🌊", name:"Ondas do Mar", badge:"Fluidez",
    desc:"Levante a onda e faça o barquinho surfar.",
    squeeze:4, hold:2, rest:4, reps:10, unlock:6 },
  { id:"vagalume", game:"vagalume", icon:"✨", name:"Noite dos Vaga-lumes", badge:"Magia",
    desc:"Acenda o vaga-lume e ilumine a noite.",
    squeeze:2, hold:4, rest:5, reps:10, unlock:9 },
];

/* ---------- Estado persistente (v2 com migração da v1) ---------- */
const KEY="apertaesolta_v2";
const OLD_KEY="apertaesolta_v1";
function loadData(){
  try{
    let raw=localStorage.getItem(KEY);
    if(!raw){
      // migração: se v2 não existe e v1 existe, migra v1 -> v2
      const old=localStorage.getItem(OLD_KEY);
      if(old){ try{ localStorage.setItem(KEY, old); }catch(e){} raw=old; }
    }
    return JSON.parse(raw) || {};
  }catch(e){ return {}; }
}
function saveData(){ try{ localStorage.setItem(KEY, JSON.stringify(DB)); }catch(e){} }
const DEFAULTS = {
  history:{},        // {"2026-06-29": repsDoDia}
  totalSessions:0,
  totalReps:0,
  totalSeconds:0,
  best:0,
  onboarded:false,
  planDone:0,          // dias do plano concluídos (0..28)
  levelDone:0,         // nível mais alto concluído
  custom:{squeeze:3,hold:3,rest:4,reps:10},   // treino personalizado
  goalPerWeek:5,       // meta semanal
  achievements:{},     // {id:dataISO}
  gameRecords:{},      // {gameId:melhorPlacar}
  symptoms:{},         // {data:{leaks,urg,comfort}}
  sessionsLog:[],      // [{t,name,game,sync,rpe}]
  challenge:{active:false,days:{}},           // desafio 28 dias
  reminder:{on:false,time:"20:00"},           // lembrete diário (v2)
  plans:{active:"classico",progress:{}},      // planos temáticos (v2.1)
  tipIdx:0,                                   // rotação das dicas (v2.1)
  retroDismissed:"",                          // retrospecto dispensado na semana (v2.1)
  settings:{voice:true,sound:true,vibe:true,count:true,warm:true,auto:true,theme:"auto"}
};
let DB = Object.assign({}, DEFAULTS, loadData());
// garante campos novos em dados antigos (migração)
for(const k in DEFAULTS){ if(DB[k]===undefined) DB[k]=DEFAULTS[k]; }
DB.settings = Object.assign({}, DEFAULTS.settings, DB.settings);
DB.custom = Object.assign({}, DEFAULTS.custom, DB.custom);
DB.challenge = Object.assign({active:false,days:{}}, DB.challenge);
DB.reminder = Object.assign({on:false,time:"20:00"}, DB.reminder);
DB.plans = Object.assign({active:"classico",progress:{}}, DB.plans);
if(typeof DB.plans.progress!=="object" || !DB.plans.progress) DB.plans.progress={};
// migração v2.0 -> v2.1: progresso do plano único vira o plano Clássico
if(DB.planDone>0 && !DB.plans.progress.classico) DB.plans.progress.classico=DB.planDone;

/* ---------- Utilidades ---------- */
const $ = s => document.querySelector(s);
const todayKey = (d=new Date()) => d.toISOString().slice(0,10);

/* Sequência com proteção (v2.1): 1 dia de falha por semana-calendário
   não quebra a sequência, desde que a semana tenha ≥2 dias treinados. */
function streakInfo(){
  let s=0, shield=false;
  let d=new Date();
  // se ainda não treinou hoje, começa a contar de ontem
  if(!DB.history[todayKey(d)]) d.setDate(d.getDate()-1);
  const skipUsed={};
  for(let guard=0; guard<3660; guard++){
    if(DB.history[todayKey(d)]){ s++; d.setDate(d.getDate()-1); continue; }
    // dia sem treino: tenta usar a proteção da semana (1 por semana)
    const wk=todayKey(weekStart(d));
    let trained=0; const t=new Date(weekStart(d));
    for(let i=0;i<7;i++){ if(DB.history[todayKey(t)]) trained++; t.setDate(t.getDate()+1); }
    if(s>0 && !skipUsed[wk] && trained>=2){
      const prev=new Date(d); prev.setDate(prev.getDate()-1);
      if(DB.history[todayKey(prev)]){
        skipUsed[wk]=true; shield=true; d=prev; continue;
      }
    }
    break;
  }
  return {days:s, shield:shield};
}
function streak(){ return streakInfo().days; }

/* ============================================================
   TEMA (v2) — auto / claro / escuro
   ============================================================ */
const darkMQL = (window.matchMedia) ? window.matchMedia("(prefers-color-scheme: dark)") : null;
function isDark(){
  const m=DB.settings.theme||"auto";
  return m==="dark" || (m==="auto" && !!(darkMQL && darkMQL.matches));
}
function applyTheme(){
  const dark=isDark();
  try{
    document.documentElement.setAttribute("data-theme", dark?"dark":"light");
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta) meta.setAttribute("content", dark?"#1d1219":"#b03a6e");
  }catch(e){}
  renderThemeSeg();
  // canvas do jardim usa cores dependentes do tema
  if($("#homeScreen") && $("#homeScreen").classList.contains("active")) renderGarden();
}
function renderThemeSeg(){
  document.querySelectorAll("#themeSeg button").forEach(b=>{
    b.classList.toggle("on", b.dataset.mode===(DB.settings.theme||"auto"));
  });
}
if(darkMQL){
  const onMQL=()=>{ if((DB.settings.theme||"auto")==="auto") applyTheme(); };
  try{ darkMQL.addEventListener("change", onMQL); }
  catch(e){ try{ darkMQL.addListener(onMQL); }catch(e2){} }
}

/* ---------- Níveis de progressão ---------- */
const LEVELS = [
  {squeeze:2,hold:0,rest:3,reps:8},   {squeeze:3,hold:0,rest:3,reps:10},
  {squeeze:3,hold:2,rest:3,reps:10},  {squeeze:1,hold:0,rest:1,reps:16},
  {squeeze:4,hold:2,rest:4,reps:10},  {squeeze:3,hold:4,rest:4,reps:12},
  {squeeze:2,hold:0,rest:1,reps:24},  {squeeze:4,hold:5,rest:4,reps:12},
  {squeeze:5,hold:5,rest:5,reps:12},  {squeeze:3,hold:8,rest:5,reps:14},
  {squeeze:5,hold:8,rest:5,reps:15},  {squeeze:6,hold:10,rest:6,reps:16},
];
function levelProgram(n){ // n = 1..12
  const L=LEVELS[n-1];
  const pos = n<=4 ? "deitada" : n<=8 ? "sentada" : "empe";
  return {id:"lvl"+n, icon:"⭐", name:"Nível "+n, level:n, pos:pos,
    squeeze:L.squeeze, hold:L.hold, rest:L.rest, reps:L.reps};
}
function customProgram(){
  const c=DB.custom;
  return {id:"custom", icon:"🎚️", name:"Meu treino", pos:"sentada",
    squeeze:c.squeeze, hold:c.hold, rest:c.rest, reps:c.reps};
}

/* ---------- Posições sugeridas (v2.1) ----------
   Ilustrações SVG minimalistas em traço rosa. */
const POS = {
  deitada:{ label:"Deitada, joelhos dobrados 🛏️",
    svg:`<svg viewBox="0 0 80 50" width="80" height="50" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
      <line x1="6" y1="42" x2="74" y2="42" opacity=".4"/>
      <circle cx="15" cy="34" r="5"/>
      <path d="M20 36 L40 37 L52 37"/>
      <path d="M52 37 L58 24 L64 37"/>
      <path d="M40 37 L46 25 L52 37" opacity=".55"/>
    </svg>` },
  sentada:{ label:"Sentada, coluna ereta 🪑",
    svg:`<svg viewBox="0 0 80 50" width="80" height="50" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
      <circle cx="38" cy="10" r="5"/>
      <path d="M38 15 L38 30 L50 30 L50 44"/>
      <path d="M38 22 L46 27"/>
      <line x1="56" y1="18" x2="56" y2="44" opacity=".4"/>
      <line x1="50" y1="44" x2="60" y2="44" opacity=".4"/>
      <line x1="30" y1="44" x2="44" y2="44" opacity=".4"/>
    </svg>` },
  empe:{ label:"Em pé, pés na largura do quadril 🧍‍♀️",
    svg:`<svg viewBox="0 0 80 50" width="80" height="50" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
      <circle cx="40" cy="8" r="5"/>
      <path d="M40 13 L40 30"/>
      <path d="M40 18 L32 26 M40 18 L48 26"/>
      <path d="M40 30 L35 45 M40 30 L45 45"/>
      <line x1="24" y1="46" x2="56" y2="46" opacity=".4"/>
    </svg>` },
};

/* ---------- Dicas educativas rotativas (v2.1) ---------- */
const TIPS = [
  "Não prenda a respiração durante a contração — continue respirando normalmente.",
  "Barriga, coxas e glúteos ficam relaxados: só o assoalho pélvico trabalha.",
  "Relaxar completamente entre as contrações vale tanto quanto apertar.",
  "Evite treinar com a bexiga muito cheia — esvazie antes da sessão.",
  "Não treine segurando o xixi de verdade no banheiro — é só uma imagem para aprender.",
  "Qualidade vale mais que quantidade: poucas contrações bem-feitas rendem mais.",
  "Sentiu dor? Pare. Dor não faz parte do treino — procure um(a) fisioterapeuta pélvica.",
  "A contração certa é para dentro e para cima, como se sugasse suavemente.",
  "Constância é o segredo: alguns minutos por dia superam uma sessão longa por semana.",
  "Se não sente o músculo, tente deitada primeiro — é a posição mais fácil de perceber.",
];
function nextTip(){
  const t=TIPS[(DB.tipIdx||0)%TIPS.length];
  DB.tipIdx=((DB.tipIdx||0)+1)%TIPS.length;
  saveData();
  return t;
}

/* ---------- Semana / meta ---------- */
function weekStart(d=new Date()){
  const x=new Date(d); const dow=(x.getDay()+6)%7; // segunda=0
  x.setHours(0,0,0,0); x.setDate(x.getDate()-dow); return x;
}
function sessionsThisWeek(){
  const ws=weekStart().getTime();
  return DB.sessionsLog.filter(s=>s.t>=ws).length;
}

/* ---------- Desafio 28 dias ---------- */
function challengeCount(){ return Object.keys(DB.challenge.days||{}).length; }

/* ---------- Conquistas ---------- */
const ACH = [
  {id:"first",  em:"🌱", nm:"Primeiro passo", test:()=>DB.totalSessions>=1},
  {id:"s10",    em:"🔟", nm:"10 sessões",      test:()=>DB.totalSessions>=10},
  {id:"reps100",em:"💯", nm:"100 contrações",  test:()=>DB.totalReps>=100},
  {id:"reps500",em:"🏵️", nm:"500 contrações",  test:()=>DB.totalReps>=500},
  {id:"streak3",em:"🔥", nm:"3 dias seguidos", test:()=>streak()>=3},
  {id:"streak7",em:"⭐", nm:"7 dias seguidos", test:()=>streak()>=7||DB.best>=7},
  {id:"streak30",em:"👑",nm:"30 dias",         test:()=>DB.best>=30||streak()>=30},
  {id:"min60",  em:"⏱️", nm:"60 minutos",      test:()=>DB.totalSeconds>=3600},
  {id:"plan",   em:"📅", nm:"Plano completo",  test:()=>DB.planDone>=28||Object.values(DB.plans.progress||{}).some(v=>v>=28)},
  {id:"lvl6",   em:"🥈", nm:"Nível 6",         test:()=>DB.levelDone>=6},
  {id:"lvl12",  em:"🥇", nm:"Mestra Kegel",    test:()=>DB.levelDone>=12},
  {id:"allgames",em:"🎮",nm:"Todos os jogos",  test:()=>GAMES.every(g=>(DB.gameRecords[g.id]||0)>0)},
  {id:"diary",  em:"📔", nm:"Diário iniciado", test:()=>Object.keys(DB.symptoms).length>=1},
  {id:"chal",   em:"🏆", nm:"Desafio 28 dias", test:()=>challengeCount()>=28},
  // jornada de 90 dias (v2.1) — dias distintos treinados
  {id:"j30", em:"🥉", nm:"Jornada: 30 dias", test:()=>Object.keys(DB.history).length>=30},
  {id:"j60", em:"🥈", nm:"Jornada: 60 dias", test:()=>Object.keys(DB.history).length>=60},
  {id:"j90", em:"🥇", nm:"Jornada: 90 dias", test:()=>Object.keys(DB.history).length>=90},
];
function checkAchievements(){
  const novas=[];
  ACH.forEach(a=>{
    if(!DB.achievements[a.id] && a.test()){
      DB.achievements[a.id]=todayKey(); novas.push(a);
    }
  });
  if(novas.length){ saveData(); novas.forEach((a,i)=>setTimeout(()=>toast(`${a.em} Conquista: ${a.nm}!`),900*i)); }
  return novas.length;
}

/* ---------- Toast ---------- */
let toastT=null;
function toast(msg){
  const el=$("#toast"); el.textContent=msg; el.classList.add("show");
  vibrate(60);
  clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove("show"),2600);
}

/* ---------- Áudio (WebAudio, sem arquivos) ---------- */
let actx=null;
const hasSpeech = ("speechSynthesis" in window) && ("SpeechSynthesisUtterance" in window);

function ensureCtx(){
  try{
    if(!actx) actx = new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==="suspended") actx.resume();
  }catch(e){}
  return actx;
}

/* Destrava áudio e voz no primeiro gesto do usuário (exigência dos navegadores) */
let audioUnlocked=false;
function unlockAudio(){
  if(audioUnlocked) return;
  audioUnlocked=true;
  ensureCtx();
  // toca um tom mudo só para "ligar" o áudio
  try{
    const o=actx.createOscillator(), g=actx.createGain();
    g.gain.value=0; o.connect(g); g.connect(actx.destination);
    o.start(); o.stop(actx.currentTime+0.02);
  }catch(e){}
  // "esquenta" a voz com uma fala vazia (só no fallback web)
  if(!hasNative() && hasSpeech){ try{ speechSynthesis.resume(); speechSynthesis.speak(new SpeechSynthesisUtterance("")); }catch(e){} }
}
["pointerdown","touchstart","keydown","click"].forEach(ev=>{
  window.addEventListener(ev, unlockAudio, {once:false, passive:true});
});

function beep(freq, dur=0.12, type="sine"){
  if(!DB.settings.sound) return;
  const ctx=ensureCtx(); if(!ctx) return;
  try{
    const t=ctx.currentTime;
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.type=type; o.frequency.value=freq;
    o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    o.start(t); o.stop(t+dur+0.02);
  }catch(e){}
}

/* ---------- Som de respiração (v2.1) ----------
   Ruído filtrado com envelope suave: swell que sobe ao inspirar
   e desce ao expirar. Nada de arquivos — tudo sintetizado.     */
let breathNoiseBuf=null;
function breathSound(inhale){
  if(!DB.settings.sound) return;
  const ctx=ensureCtx(); if(!ctx) return;
  try{
    if(!breathNoiseBuf){
      const len=ctx.sampleRate*3;
      breathNoiseBuf=ctx.createBuffer(1,len,ctx.sampleRate);
      const d=breathNoiseBuf.getChannelData(0);
      for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
    }
    const t=ctx.currentTime, dur=2.7;
    const src=ctx.createBufferSource(); src.buffer=breathNoiseBuf;
    const f=ctx.createBiquadFilter(); f.type="bandpass"; f.Q.value=0.9;
    const g=ctx.createGain();
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    if(inhale){ f.frequency.setValueAtTime(550,t); f.frequency.linearRampToValueAtTime(950,t+dur); }
    else      { f.frequency.setValueAtTime(750,t); f.frequency.linearRampToValueAtTime(380,t+dur); }
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(0.14, t+dur*0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    src.start(t); src.stop(t+dur+0.05);
  }catch(e){}
}

/* ---------- Vibração (Native com padrão CSV; fallback navigator) ---------- */
function vibrate(pat){
  if(!DB.settings.vibe) return;
  const arr=Array.isArray(pat)?pat:[pat];
  if(hasNative() && typeof window.Native.vibrate==="function"){
    try{ window.Native.vibrate(arr.join(",")); return; }catch(e){}
  }
  if(navigator.vibrate){ try{ navigator.vibrate(pat); }catch(e){} }
}

/* ---------- Voz guiada (Native TTS pt-BR; fallback Web Speech) ---------- */
let ptVoice=null;
// nomes comuns de vozes femininas / masculinas em pt
const FEM = /(female|mulher|maria|luciana|fernanda|francisca|helo[ií]sa|h[ée]lo|vit[óo]ria|helena|camila|ana|joana|catarina|in[êe]s|let[íi]cia|google portugu[êe]s)/i;
const MASC = /(male|homem|daniel|ant[óo]nio|ricardo|felipe|jo[ãa]o|joaquim|paulo|jorge)/i;
function pickVoice(){
  if(!hasSpeech) return;
  try{
    const vs=speechSynthesis.getVoices();
    const pt = vs.filter(v=>/^pt/i.test(v.lang));
    const ptbr = pt.filter(v=>/pt[-_]?BR/i.test(v.lang));
    const pool = ptbr.length?ptbr:pt;
    ptVoice =
      pool.find(v=>FEM.test(v.name)) ||           // feminina explícita
      pool.find(v=>!MASC.test(v.name)) ||         // qualquer não-masculina
      pool[0] || null;
  }catch(e){}
}
if(hasSpeech){
  pickVoice();
  try{ speechSynthesis.onvoiceschanged=pickVoice; }catch(e){}
}
function speak(text){
  if(!DB.settings.voice) return;
  // WebView Android não tem speechSynthesis — usa o TTS nativo
  if(hasNative() && typeof window.Native.speak==="function"){
    try{ window.Native.speak(text); return; }catch(e){}
  }
  if(!hasSpeech){ return; } // sem TTS, os bipes/vibração já guiam a fase
  try{
    ensureCtx();
    speechSynthesis.resume();
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang="pt-BR"; if(ptVoice) u.voice=ptVoice;
    u.rate=0.95; u.pitch=1.25; u.volume=1;
    speechSynthesis.speak(u);
  }catch(e){}
}
function stopSpeak(){
  if(hasNative() && typeof window.Native.stopSpeak==="function"){
    try{ window.Native.stopSpeak(); return; }catch(e){}
  }
  if(hasSpeech){ try{ speechSynthesis.cancel(); }catch(e){} }
}

/* ---------- Tela ligada durante a sessão (v2) ---------- */
let wakeSentinel=null;
function keepScreenOn(on){
  if(hasNative() && typeof window.Native.keepScreenOn==="function"){
    try{ window.Native.keepScreenOn(!!on); return; }catch(e){}
  }
  // fallback web: Wake Lock API
  try{
    if(on){
      if(navigator.wakeLock && navigator.wakeLock.request){
        navigator.wakeLock.request("screen")
          .then(s=>{ wakeSentinel=s; })
          .catch(()=>{});
      }
    } else if(wakeSentinel){
      const s=wakeSentinel; wakeSentinel=null;
      if(s.release) s.release().catch(()=>{});
    }
  }catch(e){}
}

/* ---------- Navegação entre telas ---------- */
let currentScreen="homeScreen";
function show(id){
  currentScreen=id;
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  $("#"+id).classList.add("active");
  document.querySelectorAll("nav button").forEach(b=>{
    b.classList.toggle("active", b.dataset.go===id);
  });
  try{ window.scrollTo(0,0); }catch(e){}
  if(id==="homeScreen") renderHome();
  if(id==="planScreen") renderPlan();
  if(id==="progressScreen") renderProgress();
}
document.querySelectorAll("nav button").forEach(b=>{
  b.onclick=()=>show(b.dataset.go);
});

/* ---------- Botão voltar do Android (v2) ---------- */
window.handleAndroidBack = function(){
  try{
    if(session){
      if(confirm("Sair da sessão de exercício?")) quitSession();
      return;
    }
    const w=$("#welcomeScreen");
    if(w && w.classList.contains("active")){ nativeCall("minimizeApp"); return; }
    if(currentScreen!=="homeScreen"){ show("homeScreen"); return; }
    nativeCall("minimizeApp");
  }catch(e){}
};

/* ---------- Tela inicial ---------- */
function renderHome(){
  const si=streakInfo();
  $("#stStreak").innerHTML = si.shield
    ? `${si.days}<span class="shield" title="Proteção de sequência usada esta semana">🛡️</span>`
    : String(si.days);
  $("#stTotal").textContent  = DB.totalSessions;
  $("#stReps").textContent   = DB.totalReps;
  renderRetro();
  renderMeta();
  renderGarden();
  renderChallenge();
  renderLevels();
  renderCustomVals();
  const list=$("#programList"); list.innerHTML="";
  PROGRAMS.forEach(p=>{
    const div=document.createElement("div");
    div.className="program";
    div.setAttribute("role","button");
    div.setAttribute("aria-label","Iniciar treino "+p.name);
    div.innerHTML=`
      <div class="ic">${p.icon}</div>
      <div class="info">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <span class="badge">${p.badge}</span>
      </div>
      <div class="lock">›</div>`;
    div.onclick=()=>startProgram(p);
    list.appendChild(div);
  });
  renderGames();
}

function renderGames(){
  const list=$("#gameList"); list.innerHTML="";
  GAMES.forEach(g=>{
    const locked = g.unlock && DB.levelDone < g.unlock;   // (v2.1)
    const rec=DB.gameRecords[g.id]||0;
    const recHtml=rec?`<span class="badge gold">🏆 ${rec}</span>`:"";
    const div=document.createElement("div");
    div.className="program"+(locked?" locked-game":"");
    div.setAttribute("role","button");
    if(locked){
      div.setAttribute("aria-label",`${g.name} bloqueado — alcance o nível ${g.unlock}`);
      div.innerHTML=`
        <div class="ic">🔒</div>
        <div class="info">
          <h3>${g.name}</h3>
          <p>Alcance o <b>nível ${g.unlock}</b> de progressão para desbloquear.</p>
          <span class="badge">🎮 ${g.badge}</span>
        </div>
        <div class="lock">🔒</div>`;
    } else {
      div.setAttribute("aria-label","Jogar "+g.name);
      div.innerHTML=`
        <div class="ic">${g.icon}</div>
        <div class="info">
          <h3>${g.name}</h3>
          <p>${g.desc}</p>
          <span class="badge">🎮 ${g.badge}</span> ${recHtml}
        </div>
        <div class="lock">›</div>`;
      div.onclick=()=>startProgram(g);
    }
    list.appendChild(div);
  });
}

/* ---------- Retrospecto semanal in-app (v2.1) ----------
   Aparece às segundas (e domingo ≥18h) comparando a semana
   passada com a anterior. Pode ser dispensado.            */
function weekRange(offset){ // offset 0 = semana atual, -1 = passada…
  const ws=weekStart(); ws.setDate(ws.getDate()+offset*7);
  const we=new Date(ws); we.setDate(we.getDate()+7);
  return [ws,we];
}
function weekStats(offset){
  const [ws,we]=weekRange(offset);
  const sess=DB.sessionsLog.filter(s=>s.t>=ws.getTime()&&s.t<we.getTime()).length;
  let reps=0; const d=new Date(ws);
  for(let i=0;i<7;i++){ reps+=DB.history[todayKey(d)]||0; d.setDate(d.getDate()+1); }
  return {sess,reps};
}
function renderRetro(){
  const card=$("#retroCard"); if(!card) return;
  const now=new Date();
  const show = now.getDay()===1 || (now.getDay()===0 && now.getHours()>=18);
  const wk=todayKey(weekStart());
  if(!show || DB.retroDismissed===wk){ card.style.display="none"; return; }
  const last=weekStats(-1), prev=weekStats(-2);
  if(last.sess===0 && prev.sess===0){ card.style.display="none"; return; }
  const diff=last.sess-prev.sess;
  const msg = diff>0 ? `+${diff} que na semana anterior 🎉`
            : diff===0 ? "mesmo ritmo da semana anterior 👏"
            : "um pouco menos que na anterior — esta semana é sua!";
  card.style.display="";
  card.innerHTML=`
    <button class="retro-close" aria-label="Dispensar retrospecto">✕</button>
    <h3>Retrospecto da semana 📬</h3>
    <p class="sub2">Semana passada: <b>${last.sess} ${last.sess===1?"sessão":"sessões"}</b> e <b>${last.reps} contrações</b> — ${msg}</p>`;
  card.querySelector(".retro-close").onclick=()=>{
    DB.retroDismissed=wk; saveData(); card.style.display="none";
  };
}

/* ---------- Meta semanal ---------- */
const GCIRC=226.2; // 2π·36
function renderMeta(){
  const done=sessionsThisWeek(), goal=DB.goalPerWeek;
  const frac=Math.min(1, goal? done/goal : 0);
  $("#goalRing").style.strokeDashoffset = GCIRC*(1-frac);
  $("#goalNum").textContent = `${done}/${goal}`;
  $("#goalMsg").textContent = done>=goal
    ? "Meta batida! Você arrasou esta semana 🎉"
    : `Faltam ${goal-done} sessão(ões) para bater a meta.`;
}

/* ---------- Jardim que evolui ---------- */
function renderGarden(){
  const cv=$("#gardenCanvas"); if(!cv) return;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const W=cv.clientWidth||430, H=120;
  cv.width=W*dpr; cv.height=H*dpr;
  const ctx=cv.getContext("2d"); ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,W,H);
  const dark=isDark();
  // grama
  ctx.fillStyle=dark?"#3f7a3f":"#8fd07a"; ctx.fillRect(0,H-26,W,26);
  ctx.fillStyle=dark?"#356b36":"#7cc266"; ctx.fillRect(0,H-26,W,5);
  // sol (de dia) ou lua (tema escuro)
  ctx.fillStyle=dark?"#f4eec8":"#ffe08a"; ctx.beginPath(); ctx.arc(W-26,24,16,0,7); ctx.fill();
  if(dark){ ctx.fillStyle="#22354b"; ctx.beginPath(); ctx.arc(W-32,20,13,0,7); ctx.fill(); }
  const n=DB.totalSessions;
  const shown=Math.min(n,18);
  for(let i=0;i<shown;i++){
    const px=18+(i+0.5)*((W-36)/shown);
    const big=(i%4===3);
    drawGardenFlower(ctx, px, H-26, big?13:10, (300 - i*16));
  }
  if(n===0){
    ctx.fillStyle=dark?"#bfe3b0":"#5e8a55"; ctx.font="13px sans-serif"; ctx.textAlign="center";
    ctx.fillText("Faça sua 1ª sessão e plante uma flor 🌱", W/2, H/2);
  }
  $("#gardenMsg").textContent = n===0 ? "Cada sessão planta uma flor."
    : n>18 ? `Jardim florido com ${n} sessões! 🌸`
    : `${n} flor(es) no seu jardim — continue plantando!`;
}
function drawGardenFlower(ctx,x,groundY,r,hue){
  const cy=groundY-r-16;
  ctx.strokeStyle="#3fa34d"; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x,groundY); ctx.lineTo(x,cy); ctx.stroke();
  ctx.fillStyle="#4caf50";
  ctx.beginPath(); ctx.ellipse(x-5,(groundY+cy)/2,5,2.5,0.6,0,7); ctx.fill();
  ctx.save(); ctx.translate(x,cy);
  for(let k=0;k<6;k++){ ctx.rotate(Math.PI/3);
    ctx.fillStyle=`hsl(${hue},78%,70%)`;
    ctx.beginPath(); ctx.ellipse(0,-r,r*0.5,r*0.85,0,0,7); ctx.fill(); }
  ctx.fillStyle="#ffd45e"; ctx.beginPath(); ctx.arc(0,0,r*0.45,0,7); ctx.fill();
  ctx.restore();
}

/* ---------- Desafio 28 dias ---------- */
function renderChallenge(){
  const card=$("#challengeCard"); const c=DB.challenge; const cnt=challengeCount();
  if(!c.active && cnt===0){
    card.innerHTML=`<h3>Desafio dos 28 dias 🏆</h3>
      <p class="sub2">Treine em 28 dias diferentes e ganhe a medalha de ouro.</p>
      <button class="btn btn-primary btn-block" id="btnChalStart">Começar desafio</button>`;
    $("#btnChalStart").onclick=()=>{ DB.challenge={active:true,days:{}}; saveData(); renderChallenge(); toast("Desafio iniciado! 💪"); };
    return;
  }
  const done=cnt>=28;
  let grid="";
  for(let i=0;i<28;i++){
    const on=i<cnt;
    grid+=`<div class="d${on?' done':''}">${on?'✓':i+1}</div>`;
  }
  card.innerHTML=`<h3>Desafio dos 28 dias 🏆</h3>
    <p class="sub2">${done?'Concluído! Você é incrível 🥇':`${cnt} de 28 dias treinados`}</p>
    <div class="cal" style="grid-template-columns:repeat(7,1fr)">${grid}</div>
    ${done?'<button class="btn btn-ghost btn-block" id="btnChalRestart" style="margin-top:10px">Recomeçar desafio</button>':''}`;
  if(done){ $("#btnChalRestart").onclick=()=>{ DB.challenge={active:true,days:{}}; saveData(); renderChallenge(); }; }
}

/* ---------- Níveis ---------- */
function renderLevels(){
  const grid=$("#levelGrid"); grid.innerHTML="";
  const next=DB.levelDone+1;
  LEVELS.forEach((_,i)=>{
    const n=i+1;
    const cls = n<=DB.levelDone ? "done" : (n===next ? "current" : "locked");
    const el=document.createElement("button");
    el.className="lvl "+cls;
    el.type="button";
    el.textContent = cls==="locked" ? "🔒" : n;
    el.setAttribute("aria-label", cls==="locked" ? `Nível ${n} bloqueado` : `Iniciar nível ${n}`);
    if(cls!=="locked") el.onclick=()=>startProgram(levelProgram(n));
    else el.disabled=true;
    grid.appendChild(el);
  });
  $("#levelMsg").textContent = DB.levelDone>=12
    ? "Todos os níveis dominados! 👑"
    : `Próximo: Nível ${next} de 12. Complete-o para destravar o seguinte.`;
}

/* ---------- Treino personalizado ---------- */
const CUSTOM_LIMITS={squeeze:[1,15],hold:[0,20],rest:[1,20],reps:[3,40]};
function renderCustomVals(){
  $("#cvSqueeze").textContent=DB.custom.squeeze;
  $("#cvHold").textContent=DB.custom.hold;
  $("#cvRest").textContent=DB.custom.rest;
  $("#cvReps").textContent=DB.custom.reps;
}

/* ---------- Motor do exercício ---------- */
let session=null, timer=null;
const CIRC=753.98; // 2πr, r=120

function startProgram(p, planMode){
  session={
    p, rep:0, phase:"ready", remaining:0, total:p.reps,
    paused:true, doneReps:0, elapsed:0, planMode:!!planMode,
    game:p.game||null, level:0, levelNum:p.level||null, pressing:false, score:0, combo:0,
    repGood:0, repTotal:0, sessGood:0, sessTotal:0, t:0, blooms:[], stars:[], fw:[], ctx:null,
    pat:null, breathIn:false, gs:{},
    doWarm: DB.settings.warm && !p.game   // aquecimento só em treinos normais
  };
  keepScreenOn(true);                     // (v2) mantém a tela acesa
  $("#exTitle").textContent=p.name;
  $("#phaseWord").textContent="Pronta?";
  $("#phaseCount").textContent="";
  $("#hint").textContent= session.game ? "Toque em Iniciar e siga o ritmo!" : "Toque em Iniciar quando estiver confortável";
  $("#repInfo").textContent="";
  $("#exProgress").textContent=`0 de ${p.reps} contrações`;
  $("#ringWrap").className="ring-wrap";
  setRing(0);
  // (v2.1) posição sugerida + dica antes de começar
  const pos=POS[p.pos]||POS.sentada;
  $("#posArt").innerHTML=pos.svg;
  $("#posText").textContent="Posição sugerida: "+pos.label;
  $("#tipText").textContent=nextTip();
  $("#preInfo").style.display="";
  $("#btnPocket").style.display="none";
  setupGameView();
  $("#btnPause").textContent="Iniciar";
  show("exerciseScreen");
}

/* alterna entre a bola (treino normal) e o canvas (jogo) */
function setupGameView(){
  const cv=$("#gameCanvas"), ring=$("#ringBox");
  if(session && session.game){
    ring.style.display="none";
    cv.style.display="block";
    const dpr=Math.min(2, window.devicePixelRatio||1);
    cv.width=300*dpr; cv.height=300*dpr;
    const ctx=cv.getContext("2d");
    ctx.setTransform(dpr,0,0,dpr,0,0);
    session.ctx=ctx;
    if(!raf){ lastT=performance.now(); raf=requestAnimationFrame(gameLoop); }
  } else {
    ring.style.display="";
    cv.style.display="none";
    if(raf){ cancelAnimationFrame(raf); raf=null; }
  }
}

function setRing(frac){ // frac 0..1 preenchido
  $("#ringFg").style.strokeDashoffset = CIRC*(1-frac);
}

/* padrão da repetição atual: treinos "misto" alternam padrões (v2.1) */
function curPat(){
  if(!session) return null;
  return session.pat || session.p;
}
/* respiração guiada no aquecimento/desaquecimento (v2.1) */
function breathStep(inhale){
  session.breathIn=inhale;
  $("#phaseWord").textContent=inhale?"INSPIRA":"EXPIRA";
  const pulse=$("#pulse");
  pulse.style.transition="transform 2.8s ease-in-out";
  pulse.style.transform=inhale?"scale(1.12)":"scale(0.8)";
  breathSound(inhale);
}
function nextPhase(){
  const p=session.p;
  // ---- Aquecimento inicial ----
  if(session.phase==="ready" && session.doWarm){
    session.phase="warmup"; session.remaining=12;
    $("#ringWrap").className="ring-wrap";
    $("#hint").textContent="Aquecimento — siga a respiração";
    speak("Vamos aquecer. Siga a respiração.");
    breathStep(true);
    updateCount(); return;
  }
  if(session.phase==="ready" || session.phase==="warmup" || session.phase==="rest"){
    // saindo da respiração, restaura a animação rápida da bola
    $("#pulse").style.transition="";
    // próxima contração... ou fim
    if(session.rep>=p.reps){
      if(session.doWarm){ // ---- Desaquecimento ----
        session.phase="cooldown"; session.remaining=12;
        $("#ringWrap").className="ring-wrap phase-rest";
        $("#hint").textContent="Desaquecimento — solte tudo e respire";
        speak("Muito bem. Agora relaxe e respire.");
        breathStep(true);
        updateCount(); return;
      }
      return finishSession();
    }
    session.rep++;
    session.pat = p.mix ? p.mix[(session.rep-1)%p.mix.length] : p;   // (v2.1)
    session.phase="squeeze";
    session.remaining=session.pat.squeeze;
    session.repGood=0; session.repTotal=0; // reinicia sincronia da repetição
    $("#ringWrap").className="ring-wrap";
    $("#phaseWord").textContent="APERTA";
    $("#hint").textContent= p.mix
      ? (session.pat.hold>0 ? "Contração longa — aperte e prepare para segurar" : "Contração rápida — aperte forte!")
      : "Contraia o assoalho pélvico";
    beep(660,0.15); vibrate(120); speak("Aperta");
  } else if(session.phase==="squeeze"){
    if(curPat().hold>0){
      session.phase="hold";
      session.remaining=curPat().hold;
      $("#ringWrap").className="ring-wrap phase-hold";
      $("#phaseWord").textContent="SEGURA";
      $("#hint").textContent="Mantenha firme, respirando normal";
      beep(550,0.15); speak("Segura");
    } else {
      goRest();
    }
  } else if(session.phase==="hold"){
    goRest();
  } else if(session.phase==="cooldown"){
    return finishSession();
  }
  $("#exProgress").textContent=`${session.rep} de ${p.reps} contrações`;
  updateCount();
}
function goRest(){
  session.phase="rest";
  session.remaining=curPat().rest;
  $("#ringWrap").className="ring-wrap phase-rest";
  $("#phaseWord").textContent="SOLTA";
  $("#hint").textContent="Relaxe completamente";
  session.doneReps=session.rep;
  beep(330,0.2); vibrate([60,40,60]); speak("Solta");
  if(session.game) scoreRep();
}

/* pontuação dos jogos ao concluir cada contração */
function scoreRep(){
  session.score++;
  const synced = session.repTotal>0 && (session.repGood/session.repTotal)>=0.55;
  session.combo = synced ? session.combo+1 : 0;
  if(synced) session.score++;            // bônus por seguir o ritmo
  // efeito de comemoração
  for(let i=0;i<(synced?10:5);i++){
    session.stars.push({x:150,y:120,vx:(Math.random()-0.5)*4,vy:-Math.random()*4-1,life:1,
      em: synced?"⭐":"✨"});
  }
  // jardim acumula flores
  if(session.game==="jardim"){
    session.blooms.push({x:24+session.blooms.length*32, hue:330-session.blooms.length*12});
  }
  // fogos: estoura ao soltar
  if(session.game==="fogos"){
    const hue=Math.floor(Math.random()*360), bx=150, by=70;
    const n=synced?34:20;
    for(let i=0;i<n;i++){
      const a=(Math.PI*2*i)/n, sp=1.5+Math.random()*2.5;
      session.fw.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,
        color:`hsl(${hue+Math.random()*40},90%,65%)`});
    }
    beep(523,0.08); setTimeout(()=>beep(784,0.12),60);
  }
  const c=session.combo>1?`  🔥${session.combo}`:"";
  $("#repInfo").textContent=`⭐ ${session.score}${c}`;
  if(synced) beep(880,0.1);
}
function updateCount(){
  $("#phaseCount").textContent = DB.settings.count && session.remaining>0 ? session.remaining+"s" : "";
}

function phaseDuration(){
  const p=curPat();
  if(session.phase==="warmup"||session.phase==="cooldown") return 12;
  return session.phase==="squeeze"?p.squeeze : session.phase==="hold"?p.hold : session.phase==="rest"?p.rest : 1;
}

function tick(){
  if(session.paused) return;
  session.elapsed++;
  // animação suave da bola
  const dur=phaseDuration();
  const frac = dur>0 ? (dur-session.remaining+1)/dur : 1;
  setRing(frac);
  const breathing = session.phase==="warmup"||session.phase==="cooldown";
  if(!breathing){
    const pulse=$("#pulse");
    pulse.style.transform = session.phase==="rest" ? "scale(0.82)" : "scale(1.08)";
  }

  session.remaining--;
  updateCount();
  // respiração guiada: alterna inspira/expira a cada 3s (v2.1)
  if(breathing && session.remaining>0 && session.remaining%3===0){
    breathStep(!session.breathIn);
  }
  if(session.remaining<=0){
    // pequena pausa visual antes da próxima fase
    setTimeout(()=>{ if(session && !session.paused) nextPhase(); }, 150);
  }
}

function togglePause(){
  if(!session) return;
  if(session.phase==="ready"){
    session.paused=false;
    $("#preInfo").style.display="none";      // (v2.1) esconde posição/dica
    $("#btnPocket").style.display="";        // (v2.1) libera o modo bolso
    nextPhase();
    $("#btnPause").textContent="Pausar";
    if(!timer) timer=setInterval(tick,1000);
    return;
  }
  session.paused=!session.paused;
  $("#btnPause").textContent=session.paused?"Continuar":"Pausar";
  if(session.paused) $("#hint").textContent="Pausado";
}

/* ---------- Modo bolso (v2.1) ---------- */
function pocketOff(){
  try{ $("#pocketOverlay").classList.remove("show"); }catch(e){}
  nativeCall("stopBlindMode");
}
$("#btnPocket").onclick=()=>{
  if(!session) return;
  nativeCall("startBlindMode");
  $("#pocketOverlay").classList.add("show");
  vibrate(80);
};
(function(){
  let lastTap=0;
  $("#pocketOverlay").addEventListener("click",()=>{
    const now=Date.now();
    if(now-lastTap<450){ pocketOff(); vibrate(40); }
    lastTap=now;
  });
})();

let lastLog=null;   // entrada do log p/ avaliação de esforço
function finishSession(){
  clearInterval(timer); timer=null;
  keepScreenOn(false);                    // (v2) libera a tela
  pocketOff();                            // (v2.1) desliga o modo bolso
  const p=session.p;
  const k=todayKey();
  const isGame=!!session.game, gameId=p.id, score=session.score;
  const sync = session.sessTotal>0 ? Math.round(100*session.sessGood/session.sessTotal) : null;

  // registra estatísticas
  DB.history[k]=(DB.history[k]||0)+p.reps;
  DB.totalSessions++;
  DB.totalReps+=p.reps;
  DB.totalSeconds+=session.elapsed;
  if(session.planMode){                   // (v2.1) progresso por plano
    const pid=DB.plans.active;
    const cur=planDoneCount(pid);
    if(cur<28) DB.plans.progress[pid]=cur+1;
  }

  // recorde de jogo
  let novoRecorde=false;
  if(isGame){
    if(score > (DB.gameRecords[gameId]||0)){ DB.gameRecords[gameId]=score; novoRecorde=true; }
  }
  // desbloqueio de nível
  let nivelDestravado=0;
  if(session.levelNum && session.levelNum===DB.levelDone+1 && DB.levelDone<12){
    DB.levelDone=session.levelNum; nivelDestravado=session.levelNum+1<=12?session.levelNum+1:0;
  }
  // desafio 28 dias
  if(DB.challenge.active){ DB.challenge.days[k]=true; }
  // log da sessão p/ meta e tendência
  lastLog={t:Date.now(), name:p.name, game:isGame, sync, rpe:null};
  DB.sessionsLog.push(lastLog);
  if(DB.sessionsLog.length>120) DB.sessionsLog=DB.sessionsLog.slice(-120);

  const st=streak(); if(st>DB.best) DB.best=st;
  saveData();

  beep(784,0.18); setTimeout(()=>beep(988,0.25),160); vibrate([100,60,100,60,200]); speak("Muito bem! Sessão concluída.");

  // mensagem de conclusão
  let extra="";
  if(isGame) extra+= novoRecorde ? ` 🏆 Novo recorde: ${score} pontos!` : ` ⭐ ${score} pontos.`;
  if(sync!=null) extra+= ` Sincronia ${sync}%.`;
  if(nivelDestravado) extra+= ` 🔓 Nível ${nivelDestravado} desbloqueado!`;
  $("#doneText").textContent=`Você completou ${p.reps} contrações em "${p.name}".${extra} Sequência de ${st} dia(s)! 🌸`;

  // reset visual da avaliação de esforço
  document.querySelectorAll("#effort button").forEach(b=>b.classList.remove("on"));

  // dica educativa na conclusão (v2.1)
  try{ $("#doneTip").textContent=nextTip(); }catch(e){}

  stopGame();
  session=null;

  pushWeeklyStats();                      // (v2.1) atualiza o resumo semanal nativo
  checkAchievements();
  if(novoRecorde) toast("🏆 Novo recorde!");
  else if(nivelDestravado) toast(`🔓 Nível ${nivelDestravado} liberado!`);
  show("doneScreen");
}

function stopGame(){
  if(raf){ cancelAnimationFrame(raf); raf=null; }
  $("#gameCanvas").classList.remove("pressing");
  $("#gameCanvas").style.display="none";
  $("#ringBox").style.display="";
}

function quitSession(){
  clearInterval(timer); timer=null;
  keepScreenOn(false);                    // (v2) libera a tela
  pocketOff();                            // (v2.1) desliga o modo bolso
  stopGame();
  session=null;
  stopSpeak();
  show("homeScreen");
}

$("#btnPause").onclick=togglePause;
$("#btnQuit").onclick=quitSession;
$("#btnDone").onclick=()=>show("homeScreen");

/* ============================================================
   MOTOR DOS MINI-JOGOS (canvas) — renderizadores em games.js
   ============================================================ */
let raf=null, lastT=0;

function gameLoop(now){
  if(!session || !session.game || !session.ctx){ raf=null; return; }
  const dt=Math.min(0.05,(now-lastT)/1000)||0; lastT=now;
  session.t+=dt;
  const active=(session.phase==="squeeze"||session.phase==="hold");
  session.level += ((active?1:0)-session.level)*Math.min(1,dt*3.4);
  // sincronia: na fase ativa deveria estar pressionando; no descanso, solto
  if(!session.paused && session.phase!=="ready"){
    session.repTotal++; session.sessTotal++;
    if(session.pressing===active){ session.repGood++; session.sessGood++; }
  }
  // partículas de comemoração
  session.stars.forEach(s=>{ s.x+=s.vx; s.y+=s.vy; s.vy+=0.12; s.life-=dt*0.8; });
  session.stars=session.stars.filter(s=>s.life>0);
  // partículas dos fogos
  session.fw.forEach(f=>{ f.x+=f.vx; f.y+=f.vy; f.vy+=0.06; f.vx*=0.985; f.life-=dt*0.55; });
  session.fw=session.fw.filter(f=>f.life>0);
  drawGame();
  raf=requestAnimationFrame(gameLoop);
}

function drawGame(){
  const ctx=session.ctx, W=300, H=300, L=session.level, t=session.t;
  ctx.clearRect(0,0,W,H);
  (RENDER[session.game]||RENDER.balao)(ctx,W,H,L,t);
  session.stars.forEach(s=>{
    ctx.globalAlpha=Math.max(0,s.life);
    ctx.font="20px serif"; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(s.em,s.x,s.y);
  });
  ctx.globalAlpha=1;
}

/* pressionar a tela = contrair (interação opcional que pontua) */
(function(){
  const cv=$("#gameCanvas");
  const set=v=>{ if(session&&session.game){ session.pressing=v; cv.classList.toggle("pressing",v); if(v) ensureCtx(); } };
  cv.addEventListener("pointerdown",e=>{ e.preventDefault(); set(true); });
  cv.addEventListener("pointercancel",()=>set(false));
  window.addEventListener("pointerup",()=>set(false));
})();

/* ---------- Planos temáticos (v2.1) ---------- */
function renderPlan(){
  // seletor de plano
  const seg=$("#planSeg"); seg.innerHTML="";
  Object.entries(PLANS).forEach(([id,pl])=>{
    const b=document.createElement("button");
    b.type="button";
    b.innerHTML=`${pl.icon} ${pl.name}`;
    b.classList.toggle("on", id===DB.plans.active);
    b.setAttribute("aria-label","Plano "+pl.name);
    b.onclick=()=>{ DB.plans.active=id; saveData(); renderPlan(); };
    seg.appendChild(b);
  });

  const pl=activePlan();
  const flat=planFlat(pl);
  const total=flat.length;
  const done=Math.min(planDoneCount(DB.plans.active),total);
  const pct=Math.round(done/total*100);
  $("#planFill").style.width=pct+"%";
  $("#planPct").textContent=pct+"%";

  // descrição e alerta médico do plano
  const note=$("#planNote");
  note.style.display="";
  note.innerHTML=`<b>${pl.icon} ${pl.name}:</b> ${pl.desc}`+
    (pl.note?`<br><span class="plan-warn">⚠️ ${pl.note}</span>`:"");

  const card=$("#todayCard");
  if(done>=total){
    $("#planDayLabel").textContent="Plano concluído!";
    card.innerHTML=`<div class="tag">Parabéns 🎉</div>
      <h3>Você completou as 4 semanas!</h3>
      <p>Experimente outro plano ou recomece este quando quiser.</p>
      <button class="btn btn-ghost btn-block" id="btnRestartPlan">Recomeçar plano</button>`;
    $("#btnRestartPlan").onclick=()=>{ if(confirm("Recomeçar o plano do dia 1?")){ DB.plans.progress[DB.plans.active]=0; saveData(); renderPlan(); } };
  } else {
    $("#planDayLabel").textContent=`Dia ${done+1} de ${total}`;
    const id=flat[done];
    if(id==="rest"){
      card.innerHTML=`<div class="tag">Hoje</div>
        <h3>😴 Dia de descanso</h3>
        <p>Seus músculos se fortalecem no descanso. Aproveite!</p>
        <button class="btn btn-primary btn-block" id="btnRest">Marcar como concluído</button>`;
      $("#btnRest").onclick=()=>{ DB.plans.progress[DB.plans.active]=done+1; saveData(); vibrate(80); renderPlan(); };
    } else {
      const p=PROG[id];
      card.innerHTML=`<div class="tag">Treino de hoje</div>
        <h3>${p.icon} ${p.name}</h3>
        <p>${p.desc}</p>
        <button class="btn btn-primary btn-block" id="btnStartPlan">Começar treino</button>`;
      $("#btnStartPlan").onclick=()=>startProgram(p,true);
    }
  }

  const list=$("#weeksList"); list.innerHTML="";
  pl.weeks.forEach((w,wi)=>{
    const div=document.createElement("div");
    div.className="week";
    let daysHtml="";
    w.days.forEach((id,di)=>{
      const gi=wi*7+di;
      const rest=id==="rest";
      const cls=(gi<done?"done":"")+(gi===done?" current":"")+(rest?" rest":"");
      const ic=rest?"😴":(PROG[id]?PROG[id].icon:"●");
      const tick=gi<done?"✓":ic;
      daysHtml+=`<div class="day ${cls}"><span class="ti">${tick}</span>D${gi+1}</div>`;
    });
    div.innerHTML=`<h4>${w.title}</h4><div class="days">${daysHtml}</div>`;
    list.appendChild(div);
  });
}

/* ---------- Progresso ---------- */
function renderProgress(){
  $("#pgStreak").textContent=streak();
  $("#pgBest").textContent=DB.best;
  $("#pgMin").textContent=Math.round(DB.totalSeconds/60);
  renderChart(); renderSpark(); renderDiary(); renderCorr(); renderJourney();
  renderBadges(); renderRecords();
  const cal=$("#calendar"); cal.innerHTML="";
  for(let i=27;i>=0;i--){
    const d=new Date(); d.setDate(d.getDate()-i);
    const done=DB.history[todayKey(d)];
    const el=document.createElement("div");
    el.className="d"+(done?" done":"");
    el.textContent=d.getDate();
    el.title=done?`${done} contrações`:"";
    cal.appendChild(el);
  }
}

/* ---------- Gráfico de evolução 14 dias ---------- */
function renderChart(){
  const chart=$("#chart"), xs=$("#chartX"); chart.innerHTML=""; xs.innerHTML="";
  const vals=[]; const labels=[];
  for(let i=13;i>=0;i--){
    const d=new Date(); d.setDate(d.getDate()-i);
    vals.push(DB.history[todayKey(d)]||0);
    labels.push(i%2===0 ? d.getDate() : "");
  }
  const max=Math.max(10,...vals);
  vals.forEach(v=>{
    const bar=document.createElement("div");
    bar.className="bar"+(v?"":" empty");
    bar.style.height=Math.round((v/max)*100)+"%";
    bar.title=v+" contrações";
    chart.appendChild(bar);
  });
  labels.forEach(l=>{ const s=document.createElement("span"); s.textContent=l; xs.appendChild(s); });
}

/* ---------- Tendência de sincronia ---------- */
function renderSpark(){
  const svg=$("#spark"); svg.innerHTML="";
  const data=DB.sessionsLog.filter(s=>s.sync!=null).slice(-20);
  if(data.length<2){
    $("#syncMsg").textContent="Jogue no Modo Divertido para medir sua sincronia (segure a tela no ritmo).";
    return;
  }
  const avg=Math.round(data.reduce((a,s)=>a+s.sync,0)/data.length);
  $("#syncMsg").textContent=`Sincronia média: ${avg}% · últimas ${data.length} sessões com jogo`;
  const W=300,H=50,n=data.length;
  const pts=data.map((s,i)=>[ (i/(n-1))*W, H-2-(s.sync/100)*(H-6) ]);
  const d="M"+pts.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" L");
  const path=document.createElementNS("http://www.w3.org/2000/svg","path");
  path.setAttribute("d",d); path.setAttribute("fill","none");
  path.style.stroke="var(--rosa)"; path.setAttribute("stroke-width","2.5");
  path.setAttribute("stroke-linejoin","round"); path.setAttribute("stroke-linecap","round");
  svg.appendChild(path);
  pts.forEach(p=>{
    const c=document.createElementNS("http://www.w3.org/2000/svg","circle");
    c.setAttribute("cx",p[0]); c.setAttribute("cy",p[1]); c.setAttribute("r","2.5");
    c.style.fill="var(--rosa-escuro)"; svg.appendChild(c);
  });
}

/* ---------- Diário de sintomas ---------- */
const DIARY={
  segLeaks:{key:"leaks", opts:["Nenhuma","Pouca","Média","Muita"]},
  segUrg:{key:"urg", opts:["Nenhuma","Leve","Média","Forte"]},
  segComfort:{key:"comfort", opts:["😣","🙁","😐","🙂","😄"]},
};
function renderDiary(){
  const today=DB.symptoms[todayKey()]||{};
  Object.entries(DIARY).forEach(([id,cfg])=>{
    const box=$("#"+id); box.innerHTML="";
    cfg.opts.forEach((label,val)=>{
      const b=document.createElement("button");
      b.textContent=label;
      if(today[cfg.key]===val) b.classList.add("on");
      b.onclick=()=>{
        const t=DB.symptoms[todayKey()]||{};
        t[cfg.key]=val; DB.symptoms[todayKey()]=t; saveData();
        renderDiary(); checkAchievements();
      };
      box.appendChild(b);
    });
  });
  // histórico recente
  const hist=$("#diaryHist"); hist.innerHTML="";
  const keys=Object.keys(DB.symptoms).sort().reverse().slice(0,5);
  keys.forEach(d=>{
    const s=DB.symptoms[d];
    const parts=[];
    if(s.leaks!=null) parts.push("perdas:"+DIARY.segLeaks.opts[s.leaks]);
    if(s.urg!=null) parts.push("urgência:"+DIARY.segUrg.opts[s.urg]);
    if(s.comfort!=null) parts.push(DIARY.segComfort.opts[s.comfort]);
    const row=document.createElement("div"); row.className="dh";
    const dt=new Date(d+"T00:00");
    row.innerHTML=`<span>${dt.getDate()}/${dt.getMonth()+1}</span><span>${parts.join(" · ")}</span>`;
    hist.appendChild(row);
  });
}

/* ---------- Sintomas × treino (v2.1) ----------
   Últimas 8 semanas: sessões de treino vs média de perdas do diário. */
function renderCorr(){
  const box=$("#corrChart"), msg=$("#corrMsg"), leg=$("#corrLegend");
  if(!box) return;
  box.innerHTML="";
  const weeks=[];
  for(let off=-7; off<=0; off++){
    const [ws,we]=weekRange(off);
    const sess=DB.sessionsLog.filter(s=>s.t>=ws.getTime()&&s.t<we.getTime()).length;
    let leakSum=0, leakN=0;
    const d=new Date(ws);
    for(let i=0;i<7;i++){
      const s=DB.symptoms[todayKey(d)];
      if(s && s.leaks!=null){ leakSum+=s.leaks; leakN++; }
      d.setDate(d.getDate()+1);
    }
    weeks.push({ws, sess, leak: leakN? leakSum/leakN : null});
  }
  const withDiary=weeks.filter(w=>w.leak!=null);
  const anyData=weeks.some(w=>w.sess>0)||withDiary.length>0;
  if(!anyData){
    msg.textContent="Preencha o diário e treine para descobrir padrões.";
    leg.style.display="none"; return;
  }
  // barras (sessões em rosa, perdas em roxo)
  const maxSess=Math.max(4,...weeks.map(w=>w.sess));
  weeks.forEach(w=>{
    const row=document.createElement("div"); row.className="corr-row";
    const lbl=`${w.ws.getDate()}/${w.ws.getMonth()+1}`;
    const sw=Math.round((w.sess/maxSess)*100);
    const lw=w.leak==null?0:Math.round((w.leak/3)*100);
    row.innerHTML=`<span class="corr-lbl">${lbl}</span>
      <span class="corr-bars">
        <i class="corr-bar corr-sess" style="width:${sw}%"></i>
        <i class="corr-bar corr-leak" style="width:${lw}%${w.leak==null?';opacity:.15':''}"></i>
      </span>`;
    box.appendChild(row);
  });
  leg.style.display="";
  // insight de verdade, só com diário suficiente
  if(withDiary.length<3){
    msg.textContent="Continue preenchendo o diário — com 3+ semanas aparecem os padrões.";
    return;
  }
  const hi=withDiary.filter(w=>w.sess>=4), lo=withDiary.filter(w=>w.sess<4);
  if(hi.length && lo.length){
    const avg=a=>a.reduce((x,w)=>x+w.leak,0)/a.length;
    const ah=avg(hi), al=avg(lo);
    if(al>0 && ah<al){
      const p=Math.round((1-ah/al)*100);
      msg.textContent=`Nas semanas com 4+ treinos, suas perdas médias foram ${p}% menores 💡`;
      return;
    }
  }
  msg.textContent="Continue registrando para ver padrões — constância traz resultado.";
}

/* ---------- Jornada de 90 dias (v2.1) ---------- */
function renderJourney(){
  const days=Object.keys(DB.history).length;
  const fill=$("#journeyFill"); if(!fill) return;
  fill.style.width=Math.min(100, Math.round(days/90*100))+"%";
  $("#jm30").classList.toggle("on", days>=30);
  $("#jm60").classList.toggle("on", days>=60);
  $("#jm90").classList.toggle("on", days>=90);
  $("#journeyMsg").textContent = days>=90
    ? `${days} dias de treino — jornada completa! Você é ouro 🥇`
    : days>=60 ? `${days} dias — faltam ${90-days} para o ouro! 🥇`
    : days>=30 ? `${days} dias — a prata vem aos 60! 🥈`
    : days>0   ? `${days} de 90 dias treinados. O bronze vem aos 30! 🥉`
    : "Treine em 90 dias diferentes e conquiste as medalhas.";
  const btn=$("#btnCert");
  btn.style.display = days>=90 ? "" : "none";
  btn.onclick=()=>{
    const hoje=new Date();
    const texto=
`🎖️ CERTIFICADO — APERTA & SOLTA 🎖️

Jornada de 90 dias concluída em ${hoje.getDate()}/${hoje.getMonth()+1}/${hoje.getFullYear()}!

🌸 ${days} dias de treino
💪 ${DB.totalReps} contrações
⏱️ ${Math.round(DB.totalSeconds/60)} minutos de dedicação
🔥 Melhor sequência: ${DB.best} dias

Cuidar de si é um ato de amor. Parabéns!`;
    if(hasNative() && typeof window.Native.shareText==="function"){
      try{ window.Native.shareText("Meu certificado Aperta & Solta 🎖️", texto); return; }catch(e){}
    }
    try{ if(navigator.share){ navigator.share({title:"Certificado", text:texto}).catch(()=>{}); return; } }catch(e){}
    try{
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(texto).then(()=>toast("Certificado copiado! 🎖️"),()=>{});
        return;
      }
    }catch(e){}
    toast("Compartilhamento indisponível 😕");
  };
}

/* ---------- Conquistas ---------- */
function renderBadges(){
  const box=$("#badges"); box.innerHTML="";
  let n=0;
  ACH.forEach(a=>{
    const on=!!DB.achievements[a.id]; if(on) n++;
    const el=document.createElement("div");
    el.className="bdg"+(on?" on":"");
    el.innerHTML=`<div class="em">${a.em}</div><div class="nm">${a.nm}</div>`;
    box.appendChild(el);
  });
  $("#achMsg").textContent=`${n} de ${ACH.length} desbloqueadas`;
}

/* ---------- Recordes dos jogos ---------- */
function renderRecords(){
  const box=$("#records"); box.innerHTML="";
  GAMES.forEach(g=>{
    const rec=DB.gameRecords[g.id]||0;
    const row=document.createElement("div"); row.className="rec";
    row.innerHTML=`<div class="re">${g.icon}</div><div class="rn">${g.name}</div>
      <div class="rv">${rec?"⭐ "+rec:"—"}</div>`;
    box.appendChild(row);
  });
}
$("#btnReset").onclick=()=>{
  if(confirm("Apagar todo o histórico e progresso? (mantém seus ajustes)")){
    const keepSettings=DB.settings, keepGoal=DB.goalPerWeek, keepOnb=DB.onboarded, keepRem=DB.reminder;
    DB=JSON.parse(JSON.stringify(DEFAULTS));
    DB.settings=keepSettings; DB.goalPerWeek=keepGoal; DB.onboarded=keepOnb; DB.reminder=keepRem;
    saveData(); renderProgress(); renderHome();
  }
};

/* ---------- Ajustes ---------- */
function bindSetting(id,key){
  const el=$(id); el.checked=DB.settings[key];
  el.onchange=()=>{ DB.settings[key]=el.checked; saveData(); if(el.checked&&key==="sound") beep(660); };
}
// voz tem teste de fala próprio
(function(){
  const el=$("#setVoice"); el.checked=DB.settings.voice;
  el.onchange=()=>{ DB.settings.voice=el.checked; saveData(); if(el.checked) speak("Aperta e solta"); };
})();
bindSetting("#setSound","sound");
bindSetting("#setVibe","vibe");
bindSetting("#setCount","count");
bindSetting("#setWarm","warm");
bindSetting("#setAuto","auto");

/* meta semanal */
function renderGoalSetting(){ $("#goalVal").textContent=DB.goalPerWeek; }
$("#goalMinus").onclick=()=>{ DB.goalPerWeek=Math.max(1,DB.goalPerWeek-1); saveData(); renderGoalSetting(); };
$("#goalPlus").onclick =()=>{ DB.goalPerWeek=Math.min(21,DB.goalPerWeek+1); saveData(); renderGoalSetting(); };
renderGoalSetting();

/* tema (v2) */
document.querySelectorAll("#themeSeg button").forEach(b=>{
  b.onclick=()=>{
    DB.settings.theme=b.dataset.mode;
    saveData(); applyTheme();
  };
});

/* ---------- Lembrete diário (v2) ---------- */
(function(){
  const tgl=$("#setReminder"), time=$("#reminderTime"), note=$("#reminderNote"), timeRow=$("#reminderTimeRow");
  function applyReminder(showToast){
    const on=tgl.checked;
    const t=time.value||"20:00";
    DB.reminder={on:on, time:t}; saveData();
    if(!hasNative()) return;
    try{
      if(on){
        const parts=t.split(":");
        const h=parseInt(parts[0],10)||0, m=parseInt(parts[1],10)||0;
        nativeCall("setDailyReminder",h,m);
        if(showToast) toast(`Lembrete diário às ${t} 💗`);
      } else {
        nativeCall("cancelDailyReminder");
        if(showToast) toast("Lembrete desativado");
      }
    }catch(e){}
  }
  if(!hasNative()){
    // navegador: sem notificações agendadas
    tgl.disabled=true; time.disabled=true;
    note.style.display="";
    timeRow.style.opacity=".55";
    return;
  }
  // estado inicial vem do Android (fonte da verdade)
  let cur="";
  try{ cur=String(nativeCall("getReminder")||""); }catch(e){}
  if(cur && /^\d{1,2}:\d{2}$/.test(cur)){
    tgl.checked=true; time.value=cur.length===4?"0"+cur:cur;
    DB.reminder={on:true,time:time.value}; saveData();
  } else {
    tgl.checked=false;
    time.value=(DB.reminder&&DB.reminder.time)||"20:00";
  }
  tgl.onchange=()=>applyReminder(true);
  time.onchange=()=>{ if(tgl.checked){ applyReminder(true); } else { DB.reminder.time=time.value||"20:00"; saveData(); } };
})();

/* ---------- Resumo semanal (v2.1) ----------
   O JS compõe o texto; o Android mostra a notificação no domingo. */
function pushWeeklyStats(){
  try{
    const w=weekStats(0);
    const st=streak();
    let text;
    if(w.sess===0){
      text="Ainda sem sessões esta semana. Alguns minutinhos já fazem diferença 💗";
    } else {
      text=`${w.sess} ${w.sess===1?"sessão":"sessões"} e ${w.reps} contrações até agora.`;
      if(st>1) text+=` Sequência de ${st} dias! 🔥`;
      const goal=DB.goalPerWeek;
      text+= w.sess>=goal ? " Meta da semana batida 🎉" : ` Faltam ${goal-w.sess} para a meta.`;
    }
    nativeCall("updateWeeklyStats", "Seu resumo da semana 🌸", text);
  }catch(e){}
}
(function(){
  const tgl=$("#setWeekly"), note=$("#weeklyNote");
  if(!hasNative()){
    tgl.disabled=true;
    note.style.display="";
    return;
  }
  try{ tgl.checked = String(nativeCall("getWeeklySummary")||"")==="1"; }catch(e){}
  tgl.onchange=()=>{
    nativeCall("setWeeklySummary", !!tgl.checked);
    toast(tgl.checked ? "Resumo semanal ativado — até domingo! 📬" : "Resumo semanal desativado");
    if(tgl.checked) pushWeeklyStats();
  };
})();

/* ---------- Backup e restauração (v2) ---------- */
const BACKUP_KEYS=["history","totalSessions","totalReps","totalSeconds","best","planDone","levelDone",
  "custom","goalPerWeek","achievements","gameRecords","symptoms","sessionsLog","challenge","settings",
  "plans","tipIdx"];

function openImportBox(){
  const box=$("#importBox");
  box.style.display="";
  return $("#importArea");
}
function exportFallbackShow(json){
  const ta=openImportBox();
  ta.value=json;
  try{ ta.focus(); ta.select(); }catch(e){}
  toast("Copie o texto do backup abaixo 📋");
}
$("#btnExport").onclick=()=>{
  let json="";
  try{ json=JSON.stringify(DB); }catch(e){ toast("Não foi possível gerar o backup 😕"); return; }
  const assunto="Aperta & Solta — backup dos meus dados";
  if(hasNative() && typeof window.Native.shareText==="function"){
    try{ window.Native.shareText(assunto,json); return; }catch(e){}
  }
  try{
    if(navigator.share){
      navigator.share({title:assunto, text:json}).catch(()=>{});
      return;
    }
  }catch(e){}
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(json).then(
        ()=>toast("Backup copiado! Guarde em um lugar seguro 📋"),
        ()=>exportFallbackShow(json)
      );
      return;
    }
  }catch(e){}
  exportFallbackShow(json);
};
$("#btnImport").onclick=()=>{
  const box=$("#importBox");
  const showing=box.style.display!=="none";
  box.style.display=showing?"none":"";
  if(!showing){ try{ $("#importArea").focus(); }catch(e){} }
};
$("#btnImportGo").onclick=()=>{
  let obj=null;
  try{ obj=JSON.parse(($("#importArea").value||"").trim()); }catch(e){}
  if(!obj || typeof obj!=="object" || Array.isArray(obj) || !BACKUP_KEYS.some(k=>Object.prototype.hasOwnProperty.call(obj,k))){
    toast("Backup inválido 😕 Confira o texto colado.");
    return;
  }
  if(!confirm("Restaurar este backup? Os dados atuais serão substituídos.")) return;
  DB=Object.assign({}, JSON.parse(JSON.stringify(DEFAULTS)), obj);
  DB.settings=Object.assign({},DEFAULTS.settings,DB.settings);
  DB.custom=Object.assign({},DEFAULTS.custom,DB.custom);
  DB.challenge=Object.assign({active:false,days:{}},DB.challenge);
  DB.reminder=Object.assign({on:false,time:"20:00"},DB.reminder);
  DB.plans=Object.assign({active:"classico",progress:{}},DB.plans);
  if(typeof DB.plans.progress!=="object" || !DB.plans.progress) DB.plans.progress={};
  if(DB.planDone>0 && !DB.plans.progress.classico) DB.plans.progress.classico=DB.planDone;
  DB.onboarded=true;
  saveData();
  refreshSettingsUI();
  applyTheme();
  renderHome();
  $("#importArea").value="";
  $("#importBox").style.display="none";
  show("homeScreen");
  toast("Backup restaurado! Bem-vinda de volta 🌸");
};

/* sincroniza a UI de Ajustes com o DB (usado após importar/zerar) */
function refreshSettingsUI(){
  $("#setVoice").checked=DB.settings.voice;
  $("#setSound").checked=DB.settings.sound;
  $("#setVibe").checked=DB.settings.vibe;
  $("#setCount").checked=DB.settings.count;
  $("#setWarm").checked=DB.settings.warm;
  $("#setAuto").checked=DB.settings.auto;
  renderGoalSetting();
  renderThemeSeg();
  if(!hasNative()){
    $("#setReminder").checked=false;
  } else {
    $("#setReminder").checked=!!(DB.reminder&&DB.reminder.on);
    $("#reminderTime").value=(DB.reminder&&DB.reminder.time)||"20:00";
  }
}

/* treino personalizado */
document.querySelectorAll('.stepper .ctl button').forEach(b=>{
  b.onclick=()=>{
    const k=b.dataset.k, d=parseInt(b.dataset.d,10);
    const [mn,mx]=CUSTOM_LIMITS[k];
    DB.custom[k]=Math.max(mn,Math.min(mx,DB.custom[k]+d));
    saveData(); renderCustomVals();
  };
});
$("#btnCustom").onclick=()=>startProgram(customProgram());

/* avaliação de esforço na conclusão */
document.querySelectorAll("#effort button").forEach(b=>{
  b.onclick=()=>{
    document.querySelectorAll("#effort button").forEach(x=>x.classList.remove("on"));
    b.classList.add("on");
    if(lastLog){ lastLog.rpe=parseInt(b.dataset.rpe,10); saveData(); }
  };
});

/* ---------- Boas-vindas (onboarding) ---------- */
let wIdx=0;
const wslides=document.querySelectorAll(".wslide");
function renderDots(){
  const dots=$("#wdots"); dots.innerHTML="";
  wslides.forEach((_,i)=>{
    const d=document.createElement("div");
    d.className="dot"+(i===wIdx?" on":"");
    dots.appendChild(d);
  });
}
function showSlide(i){
  wIdx=i;
  wslides.forEach((s,si)=>s.classList.toggle("active",si===i));
  $("#btnWelcome").textContent = i===wslides.length-1 ? "Começar 🌸" : "Próximo";
  renderDots();
}
$("#btnWelcome").onclick=()=>{
  if(wIdx<wslides.length-1){ showSlide(wIdx+1); }
  else{
    $("#welcomeScreen").classList.remove("active");
    DB.onboarded=true; saveData();
  }
};

/* ---------- Rodapé de versão (v2) ---------- */
(function(){
  try{
    let txt=`Aperta & Solta v${APP_VERSION} · feito com carinho 🌸`;
    const nv=nativeCall("getAppVersion");
    if(nv && String(nv)!==APP_VERSION) txt=`Aperta & Solta v${APP_VERSION} · app ${nv} · feito com carinho 🌸`;
    $("#versionInfo").textContent=txt;
  }catch(e){}
})();

/* ---------- Service Worker (PWA) — só fora do WebView ---------- */
try{
  if("serviceWorker" in navigator &&
     location.protocol==="https:" &&
     location.hostname!=="appassets.androidplatform.net"){
    navigator.serviceWorker.register("sw.js").catch(()=>{});
  }
}catch(e){}

/* ---------- Início ---------- */
applyTheme();
refreshSettingsUI();
if(!DB.onboarded){
  $("#welcomeScreen").classList.add("active");
  showSlide(0);
}
renderHome();
pushWeeklyStats();   // (v2.1) mantém o resumo semanal nativo atualizado
