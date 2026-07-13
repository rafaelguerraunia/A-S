/* ============================================================================
 *  MicroAço 1045 — Laboratório Virtual de Gráficos (canvas puro)
 *  Dois gráficos:
 *   1) Tensão–Deformação Verdadeira (Voce / Hollomon / Ludwik; Norm × Rec)
 *   2) Kocks–Mecking: θ = dσ/dε  ×  (σ − σy), com Estágios III e IV
 * ==========================================================================*/
const LAB = (function(){

  const COLW = "#AAB6C6", GRID = "#28303c", AXIS = "#4a5768";

  // ---- modelos (σ verdadeira em função de ε) ----
  function voce(p, e){ return p.ss - (p.ss - p.si) * Math.exp(-p.nv * e); }
  function hollomon(p, e){ return e <= 0 ? 0 : p.K * Math.pow(e, p.n); }
  function ludwik(p, e){ return e <= 0 ? p.s0 : p.s0 + p.K * Math.pow(e, p.n); }

  function setupCanvas(cv, h){
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = cv.clientWidth || cv.parentElement.clientWidth;
    cv.width = w * dpr; cv.height = h * dpr;
    cv.style.height = h + "px";
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return { ctx, w, h };
  }

  function axes(ctx, m, W, H, xlab, ylab, xmax, ymax, xticks, yticks){
    ctx.clearRect(0,0,W,H);
    // grid + ticks
    ctx.font = "11px system-ui, sans-serif"; ctx.fillStyle = COLW;
    ctx.strokeStyle = GRID; ctx.lineWidth = 1;
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for(let i=0;i<=yticks;i++){
      const v = ymax*i/yticks, y = m.b - (m.b-m.t)*(v/ymax);
      ctx.beginPath(); ctx.moveTo(m.l,y); ctx.lineTo(W-m.r,y); ctx.stroke();
      ctx.fillText(Math.round(v), m.l-7, y);
    }
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    for(let i=0;i<=xticks;i++){
      const v = xmax*i/xticks, x = m.l + (W-m.r-m.l)*(v/xmax);
      ctx.beginPath(); ctx.moveTo(x,m.t); ctx.lineTo(x,m.b); ctx.strokeStyle=GRID; ctx.stroke();
      ctx.fillText((xmax<=1? v.toFixed(2): Math.round(v)), x, m.b+7);
    }
    // eixos
    ctx.strokeStyle = AXIS; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(m.l,m.t); ctx.lineTo(m.l,m.b); ctx.lineTo(W-m.r,m.b); ctx.stroke();
    // rótulos
    ctx.fillStyle = COLW; ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign="center"; ctx.textBaseline="alphabetic";
    ctx.fillText(xlab, m.l + (W-m.r-m.l)/2, H-4);
    ctx.save(); ctx.translate(12, m.t + (m.b-m.t)/2); ctx.rotate(-Math.PI/2);
    ctx.fillText(ylab, 0, 0); ctx.restore();
  }

  function line(ctx, m, W, H, fn, xmax, ymax, color, opts){
    opts = opts || {};
    ctx.strokeStyle = color; ctx.lineWidth = opts.w || 2.4;
    if(opts.dash) ctx.setLineDash(opts.dash); else ctx.setLineDash([]);
    ctx.beginPath();
    let first = true;
    const N = 120;
    for(let i=0;i<=N;i++){
      const e = xmax*i/N;
      let v = fn(e);
      if(v==null || isNaN(v)) continue;
      v = Math.max(0, Math.min(ymax, v));
      const x = m.l + (W-m.r-m.l)*(e/xmax);
      const y = m.b - (m.b-m.t)*(v/ymax);
      if(first){ ctx.moveTo(x,y); first=false; } else ctx.lineTo(x,y);
    }
    ctx.stroke(); ctx.setLineDash([]);
  }

  function dot(ctx, m, W, H, ex, sy, xmax, ymax, color, label){
    const x = m.l + (W-m.r-m.l)*(ex/xmax);
    const y = m.b - (m.b-m.t)*(sy/ymax);
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x,y,4.5,0,7); ctx.fill();
    ctx.strokeStyle = "#0F1216"; ctx.lineWidth=1.5; ctx.stroke();
    if(label){
      ctx.fillStyle = color; ctx.font="700 11px system-ui"; ctx.textAlign="left"; ctx.textBaseline="bottom";
      ctx.fillText(label, x+7, y-2);
    }
  }

  /* ---------- 1) Curva Tensão–Deformação Verdadeira ---------- */
  function drawTrue(cv, state){
    const {ctx,w,h} = setupCanvas(cv, 300);
    const m = { l:46, r:16, t:14, b:h-40 };
    const L = APP.lab;
    const xmax = state.extrapolate ? 0.60 : 0.44;
    const ymax = 1400;
    axes(ctx, m, w, h, "Deformação verdadeira ε", "Tensão verdadeira σ (MPa)", xmax, ymax, 6, 7);

    // região de saturação (didático)
    ["normalizado","recozido"].forEach(k=>{
      if(!state.cond[k]) return;
      const d = L[k];
      if(state.model==="voce" || state.model==="all")
        line(ctx,m,w,h, e=>voce(d.voce,e), xmax, ymax, d.cor, {w:2.8});
      if(state.model==="hollomon" || state.model==="all")
        line(ctx,m,w,h, e=>hollomon(d.hollomon,e), xmax, ymax, d.cor, {w:1.9, dash:[6,4]});
      if(state.model==="ludwik" || state.model==="all")
        line(ctx,m,w,h, e=>ludwik(d.ludwik,e), xmax, ymax, d.cor, {w:1.9, dash:[2,3]});
      // ponto de LRT (dado real do estudo)
      dot(ctx,m,w,h, d.epsUTS, d.sigmaUTS, xmax, ymax, d.cor, (d.sigmaUTS)+" MPa");
    });

    // legenda de traços
    ctx.textAlign="left"; ctx.textBaseline="middle"; ctx.font="11px system-ui";
    let ly = m.t+6;
    const key = [];
    if(state.model==="all"){ key.push(["Voce",[]]); key.push(["Hollomon",[6,4]]); key.push(["Ludwik",[2,3]]); }
    key.forEach(([lab,dash],i)=>{
      const x = w-m.r-96, y = ly + i*15;
      ctx.strokeStyle=COLW; ctx.lineWidth=2; ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+22,y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=COLW; ctx.fillText(lab, x+28, y);
    });
  }

  /* ---------- 2) Kocks–Mecking ---------- */
  function drawKM(cv, state){
    const {ctx,w,h} = setupCanvas(cv, 300);
    const m = { l:52, r:16, t:14, b:h-40 };
    const xmax = 1000, ymax = 4800;
    axes(ctx, m, w, h, "Tensão efetiva  σ − σy  (MPa)", "θ = dσ/dε (MPa)", xmax, ymax, 5, 4);

    ["normalizado","recozido"].forEach(k=>{
      if(!state.cond[k]) return;
      const d = APP.lab[k], km = d.km;
      // Estágio III: linear de (0, theta0) até (sxEff, ~theta0*0.06)
      const thIVstart = km.theta0 * 0.06;   // patamar baixo
      const fnIII = (x)=> km.theta0 * (1 - x/km.sxEff);
      // desenha Estágio III
      ctx.strokeStyle = d.cor; ctx.lineWidth = 2.8; ctx.setLineDash([]);
      ctx.beginPath();
      const x0 = m.l + (w-m.r-m.l)*(150/xmax);           // começa ~150 MPa
      const p0y = m.b-(m.b-m.t)*(fnIII(150)/ymax);
      ctx.moveTo(x0, p0y);
      const xEnd = m.l + (w-m.r-m.l)*(km.sxEff/xmax);
      const yEnd = m.b-(m.b-m.t)*(thIVstart/ymax);
      ctx.lineTo(xEnd, yEnd);
      // Estágio IV: patamar quase plano até stageIV_x
      const xIV = m.l + (w-m.r-m.l)*(km.stageIV_x/xmax);
      const yIV = m.b-(m.b-m.t)*((thIVstart*0.55)/ymax);
      ctx.lineTo(xIV, yIV);
      ctx.stroke();
      // marcador início de estricção (Considère aprox.) fim do Estágio IV
      dot(ctx,m,w,h, km.stageIV_x, thIVstart*0.55, xmax, ymax, d.cor, "");
    });

    // faixas de estágio (anotação)
    ctx.setLineDash([3,4]); ctx.strokeStyle="#55627340"; ctx.lineWidth=1;
    const xline = m.l + (w-m.r-m.l)*(800/xmax);
    ctx.beginPath(); ctx.moveTo(xline,m.t); ctx.lineTo(xline,m.b); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle="#7d8a9b"; ctx.font="700 11px system-ui"; ctx.textAlign="center";
    ctx.fillText("Estágio III", m.l+(xline-m.l)/2, m.t+12);
    ctx.fillText("Estágio IV", xline+(w-m.r-xline)/2, m.t+12);
  }

  return { drawTrue, drawKM };
})();
