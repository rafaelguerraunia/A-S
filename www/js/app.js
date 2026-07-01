"use strict";
/* ============================================================
   APERTA & SOLTA v2.0.0 — exercícios de assoalho pélvico (Kegel)
   App offline em pt-BR. Dados no localStorage.
   v2: ponte nativa Android (window.Native), modo escuro,
   lembrete diário, backup/restauração, tela ligada, PWA.
   ============================================================ */

var APP_VERSION = "2.0.0";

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
  { id:"iniciante", icon:"🌱", name:"Iniciante", badge:"Comece aqui",
    desc:"Contrações curtas para aprender o movimento. 2 min.",
    squeeze:3, hold:0, rest:3, reps:10 },
  { id:"resistencia", icon:"💪", name:"Resistência", badge:"Intermediário",
    desc:"Segure a contração por mais tempo. ~4 min.",
    squeeze:2, hold:5, rest:5, reps:12 },
  { id:"rapidas", icon:"⚡", name:"Contrações rápidas", badge:"Força",
    desc:"Apertos rápidos para reflexo e tônus. ~2 min.",
    squeeze:1, hold:0, rest:1, reps:20 },
  { id:"avancado", icon:"🔥", name:"Avançado", badge:"Desafio",
    desc:"Segura longa + resistência. ~6 min.",
    squeeze:3, hold:8, rest:5, reps:15 },
  { id:"relax", icon:"🌙", name:"Relaxamento", badge:"Calmaria",
    desc:"Respiração e soltura. Alivia a tensão pélvica.",
    squeeze:4, hold:0, rest:6, reps:8 },
  { id:"liberacao", icon:"🧘", name:"Liberação (tensão)", badge:"Hipertônus",
    desc:"Soltura longa e respiração para quem tem o assoalho tenso demais.",
    squeeze:2, hold:0, rest:10, reps:6 },
];

const PROG = Object.fromEntries(PROGRAMS.map(p=>[p.id,p]));

/* ---------- Plano de 4 semanas (28 dias) ----------
   "rest" = dia de descanso                              */
const PLAN = [
  { title:"Semana 1 · Fundação",        days:["iniciante","relax","iniciante","rest","iniciante","relax","rest"] },
  { title:"Semana 2 · Construindo força", days:["iniciante","resistencia","relax","resistencia","rest","iniciante","rest"] },
  { title:"Semana 3 · Resistência",     days:["resistencia","rapidas","relax","resistencia","rapidas","rest","relax"] },
  { title:"Semana 4 · Avançado",        days:["resistencia","avancado","rapidas","relax","avancado","resistencia","rest"] },
];
const PLAN_FLAT = PLAN.flatMap(w=>w.days); // 28 entradas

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
  settings:{voice:true,sound:true,vibe:true,count:true,warm:true,auto:true,theme:"auto"}
};
let DB = Object.assign({}, DEFAULTS, loadData());
// garante campos novos em dados antigos (migração)
for(const k in DEFAULTS){ if(DB[k]===undefined) DB[k]=DEFAULTS[k]; }
DB.settings = Object.assign({}, DEFAULTS.settings, DB.settings);
DB.custom = Object.assign({}, DEFAULTS.custom, DB.custom);
DB.challenge = Object.assign({active:false,days:{}}, DB.challenge);
DB.reminder = Object.assign({on:false,time:"20:00"}, DB.reminder);

/* ---------- Utilidades ---------- */
const $ = s => document.querySelector(s);
const todayKey = (d=new Date()) => d.toISOString().slice(0,10);

function streak(){
  let s=0; let d=new Date();
  // se ainda não treinou hoje, começa a contar de ontem
  if(!DB.history[todayKey(d)]) d.setDate(d.getDate()-1);
  while(DB.history[todayKey(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}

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
  return {id:"lvl"+n, icon:"⭐", name:"Nível "+n, level:n,
    squeeze:L.squeeze, hold:L.hold, rest:L.rest, reps:L.reps};
}
function customProgram(){
  const c=DB.custom;
  return {id:"custom", icon:"🎚️", name:"Meu treino",
    squeeze:c.squeeze, hold:c.hold, rest:c.rest, reps:c.reps};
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
  {id:"plan",   em:"📅", nm:"Plano completo",  test:()=>DB.planDone>=28},
  {id:"lvl6",   em:"🥈", nm:"Nível 6",         test:()=>DB.levelDone>=6},
  {id:"lvl12",  em:"🥇", nm:"Mestra Kegel",    test:()=>DB.levelDone>=12},
  {id:"allgames",em:"🎮",nm:"Todos os jogos",  test:()=>GAMES.every(g=>(DB.gameRecords[g.id]||0)>0)},
  {id:"diary",  em:"📔", nm:"Diário iniciado", test:()=>Object.keys(DB.symptoms).length>=1},
  {id:"chal",   em:"🏆", nm:"Desafio 28 dias", test:()=>challengeCount()>=28},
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
  $("#stStreak").textContent = streak();
  $("#stTotal").textContent  = DB.totalSessions;
  $("#stReps").textContent   = DB.totalReps;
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
    const rec=DB.gameRecords[g.id]||0;
    const recHtml=rec?`<span class="badge gold">🏆 ${rec}</span>`:"";
    const div=document.createElement("div");
    div.className="program";
    div.setAttribute("role","button");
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
    list.appendChild(div);
  });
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

function nextPhase(){
  const p=session.p;
  // ---- Aquecimento inicial ----
  if(session.phase==="ready" && session.doWarm){
    session.phase="warmup"; session.remaining=12;
    $("#ringWrap").className="ring-wrap";
    $("#phaseWord").textContent="RESPIRE";
    $("#hint").textContent="Aquecimento — inspire e expire fundo";
    speak("Vamos aquecer. Respire fundo."); updateCount(); return;
  }
  if(session.phase==="ready" || session.phase==="warmup" || session.phase==="rest"){
    // próxima contração... ou fim
    if(session.rep>=p.reps){
      if(session.doWarm){ // ---- Desaquecimento ----
        session.phase="cooldown"; session.remaining=12;
        $("#ringWrap").className="ring-wrap phase-rest";
        $("#phaseWord").textContent="RELAXE";
        $("#hint").textContent="Desaquecimento — solte tudo e respire";
        speak("Muito bem. Agora relaxe e respire."); updateCount(); return;
      }
      return finishSession();
    }
    session.rep++;
    session.phase="squeeze";
    session.remaining=p.squeeze;
    session.repGood=0; session.repTotal=0; // reinicia sincronia da repetição
    $("#ringWrap").className="ring-wrap";
    $("#phaseWord").textContent="APERTA";
    $("#hint").textContent="Contraia o assoalho pélvico";
    beep(660,0.15); vibrate(120); speak("Aperta");
  } else if(session.phase==="squeeze"){
    if(p.hold>0){
      session.phase="hold";
      session.remaining=p.hold;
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
  const p=session.p;
  session.phase="rest";
  session.remaining=p.rest;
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
  const p=session.p;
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
  const pulse=$("#pulse");
  pulse.style.transform = session.phase==="rest" ? "scale(0.82)" : "scale(1.08)";

  session.remaining--;
  updateCount();
  if(session.remaining<=0){
    // pequena pausa visual antes da próxima fase
    setTimeout(()=>{ if(session && !session.paused) nextPhase(); }, 150);
  }
}

function togglePause(){
  if(!session) return;
  if(session.phase==="ready"){
    session.paused=false;
    nextPhase();
    $("#btnPause").textContent="Pausar";
    if(!timer) timer=setInterval(tick,1000);
    return;
  }
  session.paused=!session.paused;
  $("#btnPause").textContent=session.paused?"Continuar":"Pausar";
  if(session.paused) $("#hint").textContent="Pausado";
}

let lastLog=null;   // entrada do log p/ avaliação de esforço
function finishSession(){
  clearInterval(timer); timer=null;
  keepScreenOn(false);                    // (v2) libera a tela
  const p=session.p;
  const k=todayKey();
  const isGame=!!session.game, gameId=p.id, score=session.score;
  const sync = session.sessTotal>0 ? Math.round(100*session.sessGood/session.sessTotal) : null;

  // registra estatísticas
  DB.history[k]=(DB.history[k]||0)+p.reps;
  DB.totalSessions++;
  DB.totalReps+=p.reps;
  DB.totalSeconds+=session.elapsed;
  if(session.planMode && DB.planDone<PLAN_FLAT.length) DB.planDone++;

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

  stopGame();
  session=null;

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

/* ---------- Plano ---------- */
function renderPlan(){
  const total=PLAN_FLAT.length;
  const done=Math.min(DB.planDone,total);
  const pct=Math.round(done/total*100);
  $("#planFill").style.width=pct+"%";
  $("#planPct").textContent=pct+"%";

  const card=$("#todayCard");
  if(done>=total){
    $("#planDayLabel").textContent="Plano concluído!";
    card.innerHTML=`<div class="tag">Parabéns 🎉</div>
      <h3>Você completou as 4 semanas!</h3>
      <p>Continue com treinos avulsos ou recomece o plano quando quiser.</p>
      <button class="btn btn-ghost btn-block" id="btnRestartPlan">Recomeçar plano</button>`;
    $("#btnRestartPlan").onclick=()=>{ if(confirm("Recomeçar o plano do dia 1?")){ DB.planDone=0; saveData(); renderPlan(); } };
  } else {
    $("#planDayLabel").textContent=`Dia ${done+1} de ${total}`;
    const id=PLAN_FLAT[done];
    if(id==="rest"){
      card.innerHTML=`<div class="tag">Hoje</div>
        <h3>😴 Dia de descanso</h3>
        <p>Seus músculos se fortalecem no descanso. Aproveite!</p>
        <button class="btn btn-primary btn-block" id="btnRest">Marcar como concluído</button>`;
      $("#btnRest").onclick=()=>{ DB.planDone++; saveData(); vibrate(80); renderPlan(); };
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
  PLAN.forEach((w,wi)=>{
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
  renderChart(); renderSpark(); renderDiary(); renderBadges(); renderRecords();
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

/* ---------- Backup e restauração (v2) ---------- */
const BACKUP_KEYS=["history","totalSessions","totalReps","totalSeconds","best","planDone","levelDone",
  "custom","goalPerWeek","achievements","gameRecords","symptoms","sessionsLog","challenge","settings"];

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
