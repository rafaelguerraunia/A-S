"use strict";
/* ============================================================
   APERTA & SOLTA v2.0.0 — renderizadores dos mini-jogos (canvas)
   Portado fielmente do original. As funções de RENDER usam a
   variável global `session` (definida em app.js) em tempo de
   execução — este arquivo é carregado antes de app.js.
   ============================================================ */

/* helpers de desenho */
function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath(); ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}
function cloud(ctx,x,y,r){
  ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.arc(x+r,y+4,r*0.8,0,7);
  ctx.arc(x-r,y+4,r*0.8,0,7); ctx.arc(x+r*0.4,y-r*0.5,r*0.7,0,7); ctx.fill();
}
function flower(ctx,x,y,r,hue,open){
  ctx.save(); ctx.translate(x,y);
  for(let k=0;k<6;k++){ ctx.rotate(Math.PI/3);
    ctx.fillStyle=`hsl(${hue},78%,70%)`;
    ctx.beginPath(); ctx.ellipse(0,-r*open,r*0.5*open,r*open,0,0,7); ctx.fill();
  }
  ctx.fillStyle="#ffd45e"; ctx.beginPath(); ctx.arc(0,0,r*0.45,0,7); ctx.fill();
  ctx.restore();
}

const RENDER={
  balao(ctx,W,H,L,t){
    ctx.fillStyle="rgba(255,255,255,.9)";
    for(let i=0;i<3;i++){
      const cx=((t*12+i*130)%(W+120))-60, cy=55+i*72;
      cloud(ctx,cx,cy,24+i*4);
    }
    const bx=W/2+Math.sin(t*1.2)*8, by=H*0.82-L*(H*0.58), r=26+L*24;
    ctx.strokeStyle="#c9a9b6"; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.moveTo(bx,by+r); ctx.lineTo(bx,by+r+20); ctx.stroke();
    ctx.fillStyle="#b07b4f"; roundRect(ctx,bx-8,by+r+20,16,12,3); ctx.fill();
    const g=ctx.createRadialGradient(bx-r*0.3,by-r*0.35,r*0.2,bx,by,r);
    g.addColorStop(0,"#ff9ec4"); g.addColorStop(1,"#d65a8e");
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(bx,by,r*0.92,r,0,0,7); ctx.fill();
    ctx.fillStyle="#d65a8e"; ctx.beginPath();
    ctx.moveTo(bx-4,by+r-2); ctx.lineTo(bx+4,by+r-2); ctx.lineTo(bx,by+r+5); ctx.fill();
    ctx.fillStyle="rgba(255,255,255,.55)";
    ctx.beginPath(); ctx.ellipse(bx-r*0.35,by-r*0.4,r*0.15,r*0.24,-0.5,0,7); ctx.fill();
  },
  jardim(ctx,W,H,L,t){
    ctx.fillStyle="#8fd07a"; ctx.fillRect(0,H-46,W,46);
    ctx.fillStyle="#7cc266"; ctx.fillRect(0,H-46,W,6);
    session.blooms.forEach((b,i)=>{
      const x=22+i*30; if(x>W-12) return;
      ctx.strokeStyle="#3fa34d"; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(x,H-46); ctx.lineTo(x,H-62); ctx.stroke();
      flower(ctx,x,H-66,9,b.hue,1);
    });
    const baseX=W/2, baseY=H-46, stemH=26+L*150, topY=baseY-stemH;
    ctx.strokeStyle="#3fa34d"; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(baseX,baseY);
    ctx.quadraticCurveTo(baseX-8,(baseY+topY)/2,baseX,topY); ctx.stroke();
    ctx.fillStyle="#4caf50";
    ctx.beginPath(); ctx.ellipse(baseX-10,(baseY+topY)/2,10,5,0.6,0,7); ctx.fill();
    flower(ctx,baseX,topY,12+L*7,335,0.3+L*0.7);
  },
  foguete(ctx,W,H,L,t){
    ctx.fillStyle="#1b1740"; ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#fff";
    for(let i=0;i<28;i++){
      const x=(i*53)%W, y=(i*97)%H, tw=0.5+0.5*Math.sin(t*3+i);
      ctx.globalAlpha=0.25+tw*0.5; ctx.fillRect(x,y,2,2);
    }
    ctx.globalAlpha=1;
    ctx.strokeStyle=L>0.85?"#7CFFB0":"rgba(255,255,255,.45)"; ctx.lineWidth=4;
    ctx.beginPath(); ctx.ellipse(W/2,52,34,12,0,0,7); ctx.stroke();
    const rx=W/2, ry=H*0.8-L*(H*0.58);
    const fl=(0.3+L)*20*(0.85+Math.random()*0.3);
    ctx.save(); ctx.translate(rx,ry);
    if(L>0.05){
      ctx.fillStyle="#ffb24d"; ctx.beginPath();
      ctx.moveTo(-7,16); ctx.lineTo(7,16); ctx.lineTo(0,16+fl); ctx.fill();
      ctx.fillStyle="#ff7a3c"; ctx.beginPath();
      ctx.moveTo(-4,16); ctx.lineTo(4,16); ctx.lineTo(0,16+fl*0.6); ctx.fill();
    }
    ctx.fillStyle="#d65a8e";
    ctx.beginPath(); ctx.moveTo(-8,4); ctx.lineTo(-16,16); ctx.lineTo(-8,16); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8,4); ctx.lineTo(16,16); ctx.lineTo(8,16); ctx.fill();
    ctx.fillStyle="#fff"; roundRect(ctx,-9,-18,18,34,9); ctx.fill();
    ctx.fillStyle="#e8537e"; ctx.beginPath();
    ctx.moveTo(-9,-12); ctx.quadraticCurveTo(0,-36,9,-12); ctx.fill();
    ctx.fillStyle="#7ec8ff"; ctx.beginPath(); ctx.arc(0,-2,5,0,7); ctx.fill();
    ctx.strokeStyle="#cfe9ff"; ctx.lineWidth=1.5; ctx.stroke();
    ctx.restore();
  },
  aquario(ctx,W,H,L,t){
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,"#2aa9c9"); g.addColorStop(1,"#0d5b78");
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    // bolhas subindo
    ctx.fillStyle="rgba(255,255,255,.5)";
    for(let i=0;i<14;i++){
      const bx=(i*53%W)+10, by=H-((t*30+i*40)%(H+20)), br=2+(i%3);
      ctx.beginPath(); ctx.arc(bx,by,br,0,7); ctx.fill();
    }
    // areia + algas
    ctx.fillStyle="#e8d59a"; ctx.beginPath();
    ctx.moveTo(0,H); ctx.lineTo(0,H-22);
    for(let x=0;x<=W;x+=30) ctx.lineTo(x,H-22+Math.sin(x*0.1)*4);
    ctx.lineTo(W,H); ctx.fill();
    ctx.strokeStyle="#2f9e6b"; ctx.lineWidth=5; ctx.lineCap="round";
    [40,90,250,265].forEach((x,i)=>{
      ctx.beginPath(); ctx.moveTo(x,H-20);
      ctx.quadraticCurveTo(x+Math.sin(t*1.5+i)*12,H-55,x+Math.sin(t+i)*6,H-90); ctx.stroke();
    });
    // peixinho
    const fx=W/2+Math.sin(t*1.6)*10, fy=H*0.82-L*(H*0.55);
    ctx.save(); ctx.translate(fx,fy);
    ctx.fillStyle="#ff8a3d"; ctx.beginPath();
    ctx.moveTo(14,0); ctx.lineTo(24,-9+Math.sin(t*8)*2); ctx.lineTo(24,9+Math.sin(t*8)*2); ctx.fill();
    const fg=ctx.createRadialGradient(-4,-4,3,0,0,16);
    fg.addColorStop(0,"#ffd06b"); fg.addColorStop(1,"#ff7a2f");
    ctx.fillStyle=fg; ctx.beginPath(); ctx.ellipse(0,0,16,11,0,0,7); ctx.fill();
    ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(-7,-3,3,0,7); ctx.fill();
    ctx.fillStyle="#222"; ctx.beginPath(); ctx.arc(-8,-3,1.4,0,7); ctx.fill();
    ctx.restore();
  },
  fogos(ctx,W,H,L,t){
    ctx.fillStyle="#10183a"; ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#fff";
    for(let i=0;i<24;i++){
      const x=(i*61)%W, y=(i*89)%(H*0.7), tw=0.5+0.5*Math.sin(t*2+i);
      ctx.globalAlpha=0.2+tw*0.4; ctx.fillRect(x,y,2,2);
    }
    ctx.globalAlpha=1;
    // skyline simples
    ctx.fillStyle="#060a1f";
    for(let x=0;x<W;x+=22){ const bh=18+((x*7)%30); ctx.fillRect(x,H-bh,18,bh); }
    // faísca carregando durante o aperto
    const active=session.phase==="squeeze"||session.phase==="hold";
    if(active && L>0.05){
      const sy=H*0.85-L*(H*0.62);
      ctx.strokeStyle="rgba(255,220,120,.5)"; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(150,H*0.85); ctx.lineTo(150,sy); ctx.stroke();
      ctx.fillStyle="#fff6c9";
      ctx.beginPath(); ctx.arc(150,sy,3+L*2,0,7); ctx.fill();
    }
    // partículas dos fogos
    session.fw.forEach(f=>{
      ctx.globalAlpha=Math.max(0,f.life);
      ctx.fillStyle=f.color;
      ctx.beginPath(); ctx.arc(f.x,f.y,2.4,0,7); ctx.fill();
    });
    ctx.globalAlpha=1;
  }
};
