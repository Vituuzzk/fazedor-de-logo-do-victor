// Painel LED / Loop animado v5.9 — presets profissionais recriados (neon, glitch, ouro, fogo, chrome, laser, confete, minimal)
// v5.8 — movimento orgânico: easing elástico, stagger por letra,
// motion blur (fantasmas), glow LED, partículas, cores fluidas e logo final cinematográfica.
(function(){
var cv=document.getElementById('painel-canvas'); if(!cv) return;
var ctx=cv.getContext('2d');
var $=function(id){return document.getElementById(id)};
var state={nome:'ÍCARO MIRANDA',logo:'IM',anim:'deslize',fundo:'preto',cor1:'#ffffff',cor2:'#f5c518',cor3:'#e91e63',formato:'16:9',dur:6,vel:1,preset:'classico'};
try{var s=JSON.parse(localStorage.getItem('painel-loop-v1')||'null'); if(s) Object.assign(state,s);}catch(e){}
function save(){try{localStorage.setItem('painel-loop-v1',JSON.stringify(state))}catch(e){}}
function dims(){return state.formato==='9:16'?[720,1280]:state.formato==='1:1'?[1080,1080]:[1280,720]}
// grade LED pré-renderizada (performance mobile)
var grid=document.createElement('canvas');
function buildGrid(){grid.width=cv.width;grid.height=cv.height;var g=grid.getContext('2d');
 g.fillStyle='rgba(255,255,255,.05)';
 for(var x=0;x<grid.width;x+=18)for(var y=0;y<grid.height;y+=18){g.beginPath();g.arc(x,y,1.6,0,7);g.fill()}}
function sync(){cv.width=dims()[0];cv.height=dims()[1];buildGrid();
 $('painel-nome').value=state.nome;$('painel-logo').value=state.logo;
 $('painel-cor1').value=state.cor1;$('painel-cor2').value=state.cor2;$('painel-cor3').value=state.cor3;
 document.querySelectorAll('[data-panim]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.panim===state.anim));
 document.querySelectorAll('[data-pfundo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pfundo===state.fundo));
 document.querySelectorAll('[data-pformato]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pformato===state.formato));
 document.querySelectorAll('[data-ppreset]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ppreset===(state.preset||'classico')));
}
['nome','logo'].forEach(k=>$('painel-'+k).addEventListener('input',e=>{state[k]=e.target.value;save()}));
['cor1','cor2','cor3'].forEach(k=>$('painel-'+k).addEventListener('input',e=>{state[k]=e.target.value;save()}));
document.querySelectorAll('[data-panim]').forEach(b=>b.onclick=()=>{state.anim=b.dataset.panim;sync();save()});
document.querySelectorAll('[data-pfundo]').forEach(b=>b.onclick=()=>{state.fundo=b.dataset.pfundo;sync();save()});
document.querySelectorAll('[data-pformato]').forEach(b=>b.onclick=()=>{state.formato=b.dataset.pformato;sync();save()});
// ---- presets de estilo (1 toque: cores + fundo + animação + efeito) ----
var PRESETS={
 classico:{cor1:'#ffffff',cor2:'#f5c518',cor3:'#e91e63',fundo:'preto',anim:'deslize'},
 neon:{cor1:'#00f6ff',cor2:'#ff2bd6',cor3:'#7c4dff',fundo:'preto',anim:'pulso'},
 glitch:{cor1:'#ffffff',cor2:'#ff004c',cor3:'#00e5ff',fundo:'preto',anim:'entrada'},
 ouro:{cor1:'#fff3c4',cor2:'#f5c518',cor3:'#b8860b',fundo:'preto',anim:'zoom'},
 fogo:{cor1:'#ffe9b0',cor2:'#ff8a00',cor3:'#ff2a00',fundo:'preto',anim:'entrada'},
 chrome:{cor1:'#e8f2ff',cor2:'#8fb6e8',cor3:'#3d5a8a',fundo:'gradiente',anim:'deslize'},
 laser:{cor1:'#d8ffe9',cor2:'#00ff88',cor3:'#00c2ff',fundo:'preto',anim:'deslize'},
 confete:{cor1:'#ffffff',cor2:'#ff2bd6',cor3:'#00c2ff',fundo:'gradiente',anim:'pulso'},
 minimal:{cor1:'#141414',cor2:'#141414',cor3:'#8a8378',fundo:'branco',anim:'entrada'}
};
document.querySelectorAll('[data-ppreset]').forEach(b=>b.onclick=()=>{
 var pr=PRESETS[b.dataset.ppreset]; if(!pr)return;
 state.preset=b.dataset.ppreset; Object.assign(state,pr); sync(); save();
});
// ---- easing orgânico ----
function clamp01(x){return x<0?0:x>1?1:x}
function easeOutCubic(x){return 1-Math.pow(1-x,3)}
function easeInOut(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function easeOutBack(x){var c=1.70158*1.25;return 1+ (c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}
function easeElastic(x){if(x===0||x===1)return x;var c=2*Math.PI/3;return Math.pow(2,-10*x)*Math.sin((x*10-.75)*c)+1}
function lerp(a,b,t){return a+(b-a)*t}
// ---- cores fluidas ----
function hexRgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');
 return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function mix(c1,c2,t){var a=hexRgb(c1),b=hexRgb(c2);
 return 'rgb('+Math.round(lerp(a[0],b[0],t))+','+Math.round(lerp(a[1],b[1],t))+','+Math.round(lerp(a[2],b[2],t))+')'}
function corFluida(i,t){var cs=[state.cor1,state.cor2,state.cor3];
 var pos=((t*0.14+i/3)%1+1)%1, seg=Math.floor(pos*3), f=easeInOut(pos*3-seg);
 return mix(cs[seg%3],cs[(seg+1)%3],f)}
// ---- partículas de brilho (pré-computadas, leves) ----
var parts=[];for(var pi=0;pi<70;pi++)parts.push({x:Math.random(),y:Math.random(),r:.6+Math.random()*2.2,
 sp:.008+Math.random()*.03,ph:Math.random()*7,drift:(Math.random()-.5)*.02});
function drawParts(t,W,H,alpha){ctx.save();ctx.globalCompositeOperation='lighter';
 for(var i=0;i<parts.length;i++){var p=parts[i];
  var y=((p.y - t*p.sp)%1+1)%1, x=p.x+Math.sin(t*.7+p.ph)*.012+p.drift*Math.sin(t*.3+p.ph);
  var tw=.35+.65*Math.abs(Math.sin(t*1.6+p.ph));
  ctx.globalAlpha=alpha*tw*.75;ctx.fillStyle=corFluida(i%3,t);
  ctx.beginPath();ctx.arc(x*W,y*H,p.r,0,7);ctx.fill();
  ctx.globalAlpha=alpha*tw*.18;ctx.beginPath();ctx.arc(x*W,y*H,p.r*3.4,0,7);ctx.fill();}
 ctx.restore()}
function bg(t,W,H){var g,breath=.5+.5*Math.sin(t*.55);
 if(state.fundo==='gradiente'){g=ctx.createLinearGradient(0,0,W,H);
  g.addColorStop(0,'#160038');g.addColorStop(.5+breath*.12,'#4a0080');g.addColorStop(1,'#000');ctx.fillStyle=g}
 else if(state.fundo==='branco')ctx.fillStyle='#f4f4f4';
 else if(state.fundo==='cor'){g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,mix(state.cor3,'#000000',.25+breath*.2));g.addColorStop(1,'#000');ctx.fillStyle=g}
 else{g=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.75);
  g.addColorStop(0,'#101018');g.addColorStop(1,'#030303');ctx.fillStyle=g}
 ctx.fillRect(0,0,W,H);
 // vinheta respirando + grade LED
 ctx.drawImage(grid,0,0);
 var v=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.72);
 v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,'+(.42+breath*.14)+')');
 ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
}

// ---- efeitos dos presets ----
function gradMetal(fs,t,chrome){var g=ctx.createLinearGradient(0,-fs*.55,0,fs*.55);
 if(chrome){g.addColorStop(0,'#ffffff');g.addColorStop(.32,'#bcd6f5');g.addColorStop(.5,'#4a6ea8');
  g.addColorStop(.56,'#eaf4ff');g.addColorStop(.78,'#7d9cc4');g.addColorStop(1,'#2c4468')}
 else{var sh=.5+.28*Math.sin(t*1.8);g.addColorStop(0,'#8a6400');g.addColorStop(Math.max(0,sh-.25),'#f5c518');
  g.addColorStop(sh,'#fff6cf');g.addColorStop(Math.min(1,sh+.25),'#d99a06');g.addColorStop(1,'#7a5600')}
 return g}
var confetes=[];for(var ci=0;ci<90;ci++)confetes.push({x:Math.random(),y:Math.random(),w:5+Math.random()*8,
 h:3+Math.random()*5,sp:.05+Math.random()*.11,rot:Math.random()*7,vr:(Math.random()-.5)*6,ph:Math.random()*7});
function drawConfete(t,W,H){var cs=['#ff2bd6','#00c2ff','#f5c518','#39ff9a','#ff6a00','#ffffff'];
 ctx.save();for(var i=0;i<confetes.length;i++){var c=confetes[i];
  var y=((c.y+t*c.sp)%1)*H, x=c.x*W+Math.sin(t*1.7+c.ph)*22;
  ctx.save();ctx.translate(x,y);ctx.rotate(c.rot+t*c.vr);
  ctx.globalAlpha=.92;ctx.fillStyle=cs[i%cs.length];
  ctx.fillRect(-c.w/2,-c.h/2,c.w,c.h*Math.abs(Math.sin(t*3+c.ph))+.6);ctx.restore()}
 ctx.restore()}
function drawBrasas(t,W,H){ctx.save();ctx.globalCompositeOperation='lighter';
 for(var i=0;i<parts.length;i++){var q=parts[i];
  var y=((q.y-t*(q.sp*2.6))%1+1)%1, x=q.x+Math.sin(t*2.6+q.ph)*.02;
  var tw=.4+.6*Math.abs(Math.sin(t*4+q.ph));
  ctx.globalAlpha=tw*.9;ctx.fillStyle=i%3?'#ff8a00':'#ffd23a';
  ctx.beginPath();ctx.arc(x*W,y*H,q.r*1.25,0,7);ctx.fill();
  ctx.globalAlpha=tw*.22;ctx.fillStyle='#ff3d00';
  ctx.beginPath();ctx.arc(x*W,y*H,q.r*4,0,7);ctx.fill()}
 ctx.restore()}
function drawLaser(t,W,H){var y=((t*.16)%1.24-.12)*H;
 ctx.save();ctx.globalCompositeOperation='lighter';
 var g=ctx.createLinearGradient(0,y-H*.09,0,y+H*.09);
 g.addColorStop(0,'rgba(0,255,136,0)');g.addColorStop(.5,'rgba(0,255,136,.20)');g.addColorStop(1,'rgba(0,255,136,0)');
 ctx.fillStyle=g;ctx.fillRect(0,y-H*.09,W,H*.18);
 ctx.shadowColor='#00ff88';ctx.shadowBlur=18;ctx.fillStyle='#c8ffe2';ctx.fillRect(0,y-1.6,W,3.2);
 ctx.shadowBlur=0;ctx.fillStyle='rgba(0,255,136,.55)';ctx.fillRect(0,y-4,W,1.4);ctx.fillRect(0,y+3,W,1.4);
 ctx.restore()}
function drawGlitchSlices(t,W,H){var q=Math.floor(t*14);
 var rnd=function(n){var x=Math.sin(q*127.1+n*311.7)*43758.5453;return x-Math.floor(x)};
 if(rnd(1)>.55)return;ctx.save();
 for(var i=0;i<5;i++){var y=rnd(i+2)*H,h=4+rnd(i+7)*26,dx=(rnd(i+11)-.5)*W*.06;
  try{ctx.drawImage(cv,0,y,W,h,dx,y,W,h)}catch(e){}
  ctx.globalAlpha=.16;ctx.fillStyle=i%2?'#ff004c':'#00e5ff';ctx.fillRect(0,y,W,2)}
 ctx.restore()}
function draw(tms){
 var t=tms/1000*state.vel,W=cv.width,H=cv.height;
 var ph=((t%state.dur)+state.dur)%state.dur/state.dur;
 bg(t,W,H);
 var nome=(state.nome||'ARTISTA').toUpperCase();
 var linhas=state.formato==='9:16'?7:5;
 var fs=Math.min(W/(nome.length*.60),H/(linhas*1.22));
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='900 '+fs+'px Anton, Arial Black, sans-serif';
 var letras=nome.split(''), larguras=letras.map(ch=>ctx.measureText(ch).width);
 var total=larguras.reduce((a,b)=>a+b,0);
 // saída suave pras linhas (fade+blur simulado por fantasmas) antes da logo
 var saida=clamp01((ph-0.78)/0.09), alphaLinhas=1-easeInOut(saida);
 if(alphaLinhas>0.01){
  for(var i=0;i<linhas;i++){
   var yBase=H*(i+0.5)/linhas, solid=i%2===1, cor=corFluida(i,t);
   var dir=i%2?1:-1;
   // onda orgânica contínua da linha inteira
   var onda=Math.sin(t*1.15+i*1.3)*H*0.006;
   var deriva=Math.sin(t*.45+i*2.1)*W*0.008;
   var xCursor=W/2-total/2+deriva;
   for(var j=0;j<letras.length;j++){
    var ch=letras[j], lw=larguras[j], cx=xCursor+lw/2; xCursor+=lw;
    if(ch===' ')continue;
    // stagger por letra+linha, com easing elástico
    var atraso=i*0.055+j*0.016;
    var e=clamp01((ph*1.55-atraso)/0.30);
    var eb=easeOutBack(e), ee=easeElastic(e);
    var off=0,dy=0,scale=1,alpha=alphaLinhas*clamp01(e*1.6),rot=0;
    if(state.anim==='deslize'){off=(1-eb)*dir*W*0.55;dy=(1-e)*fs*.35*dir;rot=(1-eb)*dir*.06}
    else if(state.anim==='entrada'){dy=(1-ee)*fs*.9;scale=.55+.45*ee;rot=(1-ee)*.10*(j%2?1:-1)}
    else if(state.anim==='zoom'){scale=(.25+.75*eb)*(1+Math.sin(t*2+j*.55+i)*.018);dy=Math.sin(t*1.8+j*.7)*fs*.03}
    else if(state.anim==='pulso'){var pulso=Math.sin(t*3.1-j*.45-i*.9);
      scale=(.7+.3*eb)*(1+Math.max(0,pulso)*.10);dy=-Math.max(0,pulso)*fs*.07}
    // respiração viva depois de entrar
    dy+=Math.sin(t*1.7+j*.6+i*1.1)*fs*.016;
    if(state.preset==='fogo')dy+=Math.sin(t*9+j*1.7+i)*fs*.012;
    scale*=1+Math.sin(t*1.3+j*.4)*.008;
    var vel=Math.abs(1-e); // motion blur proporcional à velocidade de entrada
    ctx.save();ctx.translate(cx+off,yBase+onda+dy);ctx.rotate(rot);ctx.scale(scale,scale);
    // fantasmas de motion blur
    if(vel>0.04&&alpha>0.02){for(var gh=3;gh>=1;gh--){
      ctx.globalAlpha=alpha*.16*(1-gh/4);
      ctx.fillStyle=cor;ctx.strokeStyle=cor;ctx.lineWidth=Math.max(2,fs/26);
      var gx=-off*gh*.16,gy=-dy*gh*.16;
      if(solid)ctx.fillText(ch,gx,gy);else ctx.strokeText(ch,gx,gy);}}
    ctx.globalAlpha=alpha;
    var pr=state.preset||'classico';
    if(pr==='glitch'){var go=fs*.045*(0.6+0.4*Math.sin(t*17+j*3+i));
      ctx.globalAlpha=alpha*.85;ctx.fillStyle='#ff004c';ctx.fillText(ch,-go,0);
      ctx.fillStyle='#00e5ff';ctx.fillText(ch,go,0);ctx.globalAlpha=alpha;
      ctx.fillStyle='#ffffff';ctx.fillText(ch,0,0);}
    else if(pr==='minimal'){ctx.fillStyle=solid?'#141414':'rgba(20,20,20,0)';
      if(solid)ctx.fillText(ch,0,0);
      else{ctx.strokeStyle='#8a8378';ctx.lineWidth=Math.max(1.2,fs/60);ctx.strokeText(ch,0,0);}}
    else if(solid||pr==='ouro'||pr==='chrome'){
      // glow LED (só nas sólidas, barato) + neon/fogo mais forte
      var glow=pr==='neon'?fs*.34:pr==='fogo'?fs*.26:fs*.16;
      ctx.shadowColor=cor;ctx.shadowBlur=glow*(0.7+0.3*Math.sin(t*2.4+j));
      ctx.fillStyle=(pr==='ouro'||pr==='chrome')?gradMetal(fs,t,pr==='chrome'):cor;
      ctx.fillText(ch,0,0);
      if(pr==='chrome'){ctx.shadowBlur=0;ctx.globalAlpha=alpha*.5;ctx.fillStyle='#0a1428';
        ctx.fillText(ch,fs*.018,fs*.045);ctx.globalAlpha=alpha;
        ctx.fillStyle=gradMetal(fs,t,true);ctx.fillText(ch,0,0);}
      if(pr==='neon'){ctx.shadowBlur=glow*1.7;ctx.strokeStyle=cor;
        ctx.lineWidth=Math.max(1.4,fs/46);ctx.strokeText(ch,0,0);}
      ctx.shadowBlur=0;
      ctx.globalAlpha=alpha*.28;ctx.fillStyle='#ffffff';
      ctx.fillText(ch,0,-fs*.012);}
    else{ctx.strokeStyle=cor;ctx.lineWidth=Math.max(2,fs/26);
      ctx.shadowColor=cor;ctx.shadowBlur=fs*(pr==='neon'?.2:.07);ctx.strokeText(ch,0,0);ctx.shadowBlur=0;}
    ctx.restore();
   }
  }
 }
 var pr2=state.preset||'classico';
 if(pr2==='fogo')drawBrasas(t,W,H);
 else if(pr2==='confete'){drawParts(t,W,H,.45);drawConfete(t,W,H);}
 else if(pr2==='minimal'){}
 else drawParts(t,W,H,state.fundo==='branco'?.25:.9);
 if(pr2==='laser')drawLaser(t,W,H);
 if(pr2==='glitch')drawGlitchSlices(t,W,H);
 if(pr2==='neon'&&Math.sin(t*23)>.965){ctx.save();ctx.globalAlpha=.14;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.restore()}
 // ---- logo final cinematográfica ----
 var lp=clamp01((ph-0.80)/0.13);
 if(lp>0){
  var le=easeElastic(lp), lb=easeOutBack(lp), fade=clamp01(lp*1.8);
  var cx=W/2, cy=H/2, R=Math.min(W,H)*.30;
  ctx.save();ctx.globalCompositeOperation='lighter';
  // raios girando devagar atrás da logo
  ctx.save();ctx.translate(cx,cy);ctx.rotate(t*.22);ctx.globalAlpha=fade*.16;
  for(var r=0;r<12;r++){ctx.rotate(Math.PI/6);
   var rg=ctx.createLinearGradient(0,0,R*1.9,0);
   rg.addColorStop(0,corFluida(r%3,t));rg.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(0,0);
   ctx.lineTo(R*1.9,-R*.10);ctx.lineTo(R*1.9,R*.10);ctx.closePath();ctx.fill();}
  ctx.restore();
  // halo pulsante
  var halo=ctx.createRadialGradient(cx,cy,0,cx,cy,R*(1.25+.12*Math.sin(t*3)));
  halo.addColorStop(0,mix(state.cor2,'#000000',.55));halo.addColorStop(1,'rgba(0,0,0,0)');
  ctx.globalAlpha=fade*.55;ctx.fillStyle=halo;
  ctx.beginPath();ctx.arc(cx,cy,R*1.45,0,7);ctx.fill();
  // anel desenhando
  ctx.globalAlpha=fade;ctx.strokeStyle=corFluida(1,t);ctx.lineWidth=Math.max(3,R*.022);
  ctx.shadowColor=state.cor2;ctx.shadowBlur=R*.12;
  ctx.beginPath();ctx.arc(cx,cy,R*.92,-Math.PI/2,-Math.PI/2+Math.PI*2*easeInOut(lp));ctx.stroke();
  ctx.shadowBlur=0;ctx.restore();
  // sigla com entrada elástica + flutuação
  ctx.save();ctx.translate(cx,cy-H*0.03+Math.sin(t*1.6)*H*.008);
  ctx.scale(Math.max(.01,le),Math.max(.01,le));ctx.globalAlpha=fade;
  ctx.font='900 '+Math.min(W,H)*0.34+'px Anton, Arial Black, sans-serif';
  ctx.shadowColor=state.cor2;ctx.shadowBlur=Math.min(W,H)*.05;
  ctx.fillStyle=state.cor2;ctx.fillText(state.logo||'IM',0,0);
  ctx.shadowBlur=0;ctx.globalAlpha=fade*.35;ctx.fillStyle='#fff';
  ctx.fillText(state.logo||'IM',0,-Math.min(W,H)*.006);
  ctx.restore();
  // nome com letter-spacing abrindo (cinematográfico)
  var np=clamp01((ph-0.86)/0.10), ne=easeOutCubic(np);
  if(np>0){ctx.save();ctx.globalAlpha=ne;
   var nfs=Math.min(W,H)*0.048;
   ctx.font='700 '+nfs+'px Arial, sans-serif';
   var esp=lerp(nfs*1.4,nfs*.42,ne), nl=nome.split('');
   var nw=nl.reduce((a,ch)=>a+ctx.measureText(ch).width+esp,0)-esp;
   var nx=cx-nw/2;ctx.fillStyle=state.cor1;ctx.textAlign='left';
   nl.forEach(ch=>{ctx.fillText(ch,nx,cy+H*0.185);nx+=ctx.measureText(ch).width+esp});
   ctx.restore();}
  // flash de impacto na entrada
  var flash=clamp01(1-Math.abs(ph-0.815)/0.02);
  if(flash>0){ctx.save();ctx.globalAlpha=flash*.35;ctx.fillStyle='#fff';
   ctx.fillRect(0,0,W,H);ctx.restore();}
 }
 requestAnimationFrame(draw);
}
sync();requestAnimationFrame(draw);
function download(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('painel-frame').onclick=()=>cv.toBlob(b=>download(b,'painel-frame.png'),'image/png');
$('painel-video').onclick=function(){
 var btn=this;
 if(!cv.captureStream||!window.MediaRecorder){alert('Este navegador não grava vídeo do canvas. Use o botão de frame PNG ou tente no Chrome/Android.');return}
 var tipos=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'];
 var mime=tipos.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}});
 var rec=new MediaRecorder(cv.captureStream(30),mime?{mimeType:mime,videoBitsPerSecond:8000000}:undefined);
 var chunks=[];rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
 rec.onstop=()=>{var ext=(mime&&mime.includes('mp4'))?'mp4':'webm';
   download(new Blob(chunks,{type:mime||'video/webm'}),'painel-loop.'+ext);
   btn.disabled=false;btn.textContent='Exportar vídeo do loop';};
 btn.disabled=true;btn.textContent='Gravando um ciclo…';
 rec.start();setTimeout(()=>rec.stop(),state.dur*1000/state.vel);
};
$('painel-frames').onclick=function(){
 var n=0,btn=this;btn.disabled=true;
 var iv=setInterval(()=>{cv.toBlob(b=>download(b,'painel-frame-'+String(++n).padStart(2,'0')+'.png'),'image/png');
   if(n>=12){clearInterval(iv);btn.disabled=false}},state.dur*1000/12);
};
window.__painelDraw=draw;window.__painelState=state;
})();
