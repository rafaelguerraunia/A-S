/* ============================================================
   PranaAudio — motor de som sintetizado (WebAudio, sem assets)
   ------------------------------------------------------------
   Sons meditativos e acolhedores para o treino de pranayama:
     sfx.in()         sino suave ascendente (inspiração)
     sfx.out()        sino suave descendente (expiração)
     sfx.hold()       nota serena, tigela tibetana curta (retenção)
     sfx.tick()       toque percussivo curto (metrônomo rápido)
     sfx.transition() sino duplo suave (troca de técnica)
     sfx.gong()       gongo rico, decaimento longo (~3s, final)
     ambience.start() paisagem calma de ondas/vento (fade-in ~2s)
     ambience.stop()  fade-out ~1.5s

   Tudo passa por um GainNode mestre + compressor suave para
   nunca clipar quando sons coincidem. Todas as chamadas são
   protegidas com try/catch (WebView Android).

   Integração: window.PranaAudio.ensure() deve ser chamada num
   gesto do usuário; o gating de configurações (som on/off) é
   responsabilidade do chamador.
   ============================================================ */
(function () {
  'use strict';

  let ctx = null;      // AudioContext
  let master = null;   // ganho mestre (tudo passa por aqui)
  let amb = null;      // instância corrente do som ambiente

  const MASTER_LEVEL = 0.9;

  /* ---------- infraestrutura ---------- */

  function ensure() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();

        // Compressor suave como "rede de segurança" contra clipping
        // quando vários sons coincidem (gong + tick + ambiente).
        const comp = ctx.createDynamicsCompressor();
        try {
          comp.threshold.value = -14;
          comp.knee.value = 24;
          comp.ratio.value = 4;
          comp.attack.value = 0.003;
          comp.release.value = 0.25;
        } catch (e) { /* parâmetros read-only em impl. antigas */ }

        master = ctx.createGain();
        master.gain.value = MASTER_LEVEL;
        master.connect(comp);
        comp.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') {
        const p = ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(function () { });
      }
    } catch (e) { ctx = null; master = null; }
  }

  // Garante contexto pronto; retorna false se indisponível.
  function ready() {
    if (!ctx) ensure();
    return !!(ctx && master);
  }

  /* ---------- vozes sintetizadas ---------- */

  /**
   * Uma "batida de sino": conjunto de parciais senoidais com
   * ataque macio e decaimento exponencial.
   * partials: [{ ratio, gain, decay, detune?, glide? }]
   *   ratio : múltiplo da fundamental
   *   gain  : amplitude relativa do parcial
   *   decay : tempo de decaimento (s)
   *   glide : fator de deslize de frequência (ex.: 1.12 sobe ~2 semitons)
   */
  function strike(f0, partials, opts) {
    if (!ready()) return;
    try {
      const o = opts || {};
      const t0 = ctx.currentTime + (o.delay || 0.005);
      const attack = (o.attack != null) ? o.attack : 0.03;
      const level = (o.level != null) ? o.level : 0.22;

      const bus = ctx.createGain();
      bus.gain.value = level;
      bus.connect(master);

      let maxEnd = 0;
      for (let i = 0; i < partials.length; i++) {
        const p = partials[i];
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';

        const f = f0 * p.ratio + (p.detune || 0);
        osc.frequency.setValueAtTime(f, t0);
        if (p.glide && p.glide !== 1) {
          // deslize suave de altura (sugere "ar entrando/saindo")
          osc.frequency.exponentialRampToValueAtTime(
            Math.max(20, f * p.glide), t0 + p.decay * 0.7);
        }

        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(p.gain, t0 + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + p.decay);

        osc.connect(g);
        g.connect(bus);
        const end = t0 + attack + p.decay + 0.08;
        if (end > maxEnd) maxEnd = end;
        osc.start(t0);
        osc.stop(end);
        osc.onended = function () {
          try { osc.disconnect(); g.disconnect(); } catch (e) { }
        };
      }
      // libera o bus depois que tudo terminou
      setTimeout(function () {
        try { bus.disconnect(); } catch (e) { }
      }, Math.max(200, (maxEnd - ctx.currentTime) * 1000 + 300));
    } catch (e) { }
  }

  /* ---------- efeitos ---------- */

  // Início da inspiração: chime suave ASCENDENTE.
  // Fundamental (C5) com leve deslize para cima + parcial de oitava.
  function sfxIn() {
    strike(523.25, [
      { ratio: 1, gain: 0.55, decay: 0.8, glide: 1.122 },  // sobe ~2 semitons
      { ratio: 2, gain: 0.16, decay: 0.55, glide: 1.122 }
    ], { attack: 0.03, level: 0.24 });
  }

  // Início da expiração: chime DESCENDENTE, decaimento mais longo.
  function sfxOut() {
    strike(659.25, [
      { ratio: 1, gain: 0.55, decay: 1.05, glide: 0.84 },  // desce ~3 semitons
      { ratio: 2, gain: 0.14, decay: 0.7, glide: 0.84 }
    ], { attack: 0.035, level: 0.24 });
  }

  // Retenção: nota única e serena, tigela tibetana curta.
  // Parciais quase harmônicos levemente desafinados dão o "shimmer".
  function sfxHold() {
    strike(392, [
      { ratio: 1, gain: 0.5, decay: 1.3 },
      { ratio: 2.005, gain: 0.2, decay: 0.9 },
      { ratio: 3.02, gain: 0.07, decay: 0.6 }
    ], { attack: 0.05, level: 0.2 });
  }

  // Metrônomo: toque curto tipo bloco de madeira / gota d'água.
  // Ping senoidal com queda rápida de altura + sopro filtrado curtíssimo.
  function sfxTick() {
    if (!ready()) return;
    try {
      const t0 = ctx.currentTime + 0.003;

      const bus = ctx.createGain();
      bus.gain.value = 0.5;
      bus.connect(master);

      // corpo: "gota" — sine com pitch caindo rápido
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1250, t0);
      osc.frequency.exponentialRampToValueAtTime(760, t0 + 0.07);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.5, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
      osc.connect(g); g.connect(bus);
      osc.start(t0); osc.stop(t0 + 0.1);

      // "toc": transiente de ruído bem curto, filtrado (madeira)
      const nDur = 0.03;
      const buf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * nDur)), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1900;
      bp.Q.value = 4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.25, t0);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + nDur);
      src.connect(bp); bp.connect(ng); ng.connect(bus);
      src.start(t0); src.stop(t0 + nDur + 0.01);

      osc.onended = function () {
        try { osc.disconnect(); g.disconnect(); src.disconnect(); bp.disconnect(); ng.disconnect(); bus.disconnect(); } catch (e) { }
      };
    } catch (e) { }
  }

  // Troca de técnica: dois sinos suaves em sequência (quinta acima).
  function sfxTransition() {
    const bellPartials = function () {
      return [
        { ratio: 1, gain: 0.5, decay: 1.1 },
        { ratio: 2.01, gain: 0.16, decay: 0.8 },
        { ratio: 3.0, gain: 0.05, decay: 0.5 }
      ];
    };
    strike(523.25, bellPartials(), { attack: 0.025, level: 0.2, delay: 0.005 });          // C5
    strike(784.0, bellPartials(), { attack: 0.025, level: 0.18, delay: 0.4 });            // G5
  }

  // Gongo final: parciais inharmônicas + leve batimento, ~3s.
  function sfxGong() {
    strike(196, [
      { ratio: 1, gain: 0.5, decay: 3.0 },
      { ratio: 1, gain: 0.28, decay: 2.8, detune: 1.7 },   // batimento lento (~1.7 Hz)
      { ratio: 2.32, gain: 0.24, decay: 2.4 },              // inharmônica
      { ratio: 3.01, gain: 0.13, decay: 1.9 },
      { ratio: 4.16, gain: 0.07, decay: 1.3 },              // inharmônica
      { ratio: 5.43, gain: 0.035, decay: 0.9 }              // brilho inicial
    ], { attack: 0.04, level: 0.26 });
  }

  /* ---------- som ambiente: ondas do mar / vento ---------- */

  function buildNoiseBuffer(seconds) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    // ruído "rosado" barato: média móvel de ruído branco (menos áspero)
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = 0.985 * last + 0.015 * w;
      d[i] = w * 0.35 + last * 12;   // mistura branco + grave acumulado
    }
    // normaliza para pico ~1 (evita surpresas de amplitude)
    let peak = 0;
    for (let i = 0; i < len; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; }
    if (peak > 0) { const k = 1 / peak; for (let i = 0; i < len; i++) d[i] *= k; }
    return buf;
  }

  function ambienceStart() {
    if (!ready()) return;
    if (amb) return;   // idempotente: já tocando (ou em fade-in)
    try {
      const t0 = ctx.currentTime;
      const LEVEL = 0.055;   // volume mestre BAIXO — não compete com a voz

      // saída do ambiente (controla fade-in/fade-out)
      const out = ctx.createGain();
      out.gain.value = 0.0001;   // valor-base seguro (getter antes do 1º quantum)
      out.gain.setValueAtTime(0.0001, t0);
      out.gain.linearRampToValueAtTime(LEVEL, t0 + 2.0);   // fade-in ~2s
      out.connect(master);

      // --- camada de "mar/vento": ruído -> lowpass -> ondulação lenta ---
      const noise = ctx.createBufferSource();
      noise.buffer = buildNoiseBuffer(5);
      noise.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 580;
      lp.Q.value = 0.4;

      // ganho de compensação (o lowpass tira muita energia do ruído)
      const makeup = ctx.createGain();
      makeup.gain.value = 3.2;

      // ondulação: ganho base + LFO lento (ondas chegando e recuando)
      const swell = ctx.createGain();
      swell.gain.value = 0.62;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09;              // ~11s por ciclo
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 0.34;              // 0.62 ± 0.34 (nunca fecha)
      lfo.connect(lfoDepth);
      lfoDepth.connect(swell.gain);

      // segundo LFO bem sutil no filtro (o "vento" muda de cor)
      const lfo2 = ctx.createOscillator();
      lfo2.type = 'sine';
      lfo2.frequency.value = 0.047;
      const lfo2Depth = ctx.createGain();
      lfo2Depth.gain.value = 140;              // 580 ± 140 Hz
      lfo2.connect(lfo2Depth);
      lfo2Depth.connect(lp.frequency);

      noise.connect(lp);
      lp.connect(makeup);
      makeup.connect(swell);
      swell.connect(out);

      // --- pad muito discreto: quinta grave, quase subliminar ---
      const padGain = ctx.createGain();
      padGain.gain.value = 0.16;
      padGain.connect(out);
      const padFreqs = [110, 110.35, 164.8];   // A2 (par com batimento) + E3
      const padOscs = [];
      for (let i = 0; i < padFreqs.length; i++) {
        const po = ctx.createOscillator();
        po.type = 'sine';
        po.frequency.value = padFreqs[i];
        const pg = ctx.createGain();
        pg.gain.value = (i === 2) ? 0.35 : 0.5;
        po.connect(pg);
        pg.connect(padGain);
        po.start(t0);
        padOscs.push(po);
      }

      noise.start(t0);
      lfo.start(t0);
      lfo2.start(t0);

      amb = {
        out: out,
        level: LEVEL,
        sources: [noise, lfo, lfo2].concat(padOscs)
      };
    } catch (e) { amb = null; }
  }

  function ambienceStop() {
    if (!amb || !ctx) { amb = null; return; }
    const a = amb;
    amb = null;   // permite novo start() imediatamente
    try {
      const t0 = ctx.currentTime;
      a.out.gain.cancelScheduledValues(t0);
      // parte do valor atual (pode estar no meio do fade-in)
      // nunca acima do nível nominal (getter pode devolver valor não computado)
      const cur = Math.min(a.level, Math.max(0.0001, a.out.gain.value || a.level));
      a.out.gain.setValueAtTime(cur, t0);
      a.out.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.5);  // fade-out ~1.5s
      const stopAt = t0 + 1.6;
      for (let i = 0; i < a.sources.length; i++) {
        try { a.sources[i].stop(stopAt); } catch (e) { }
      }
      setTimeout(function () {
        try { a.out.disconnect(); } catch (e) { }
      }, 1800);
    } catch (e) {
      // último recurso: derruba tudo imediatamente
      try { a.out.disconnect(); } catch (e2) { }
      for (let i = 0; i < a.sources.length; i++) {
        try { a.sources[i].stop(); } catch (e2) { }
      }
    }
  }

  /* ---------- API pública ---------- */

  window.PranaAudio = {
    ensure: ensure,
    sfx: {
      in: sfxIn,
      out: sfxOut,
      hold: sfxHold,
      tick: sfxTick,
      transition: sfxTransition,
      gong: sfxGong
    },
    ambience: {
      start: ambienceStart,
      stop: ambienceStop
    }
  };
})();
