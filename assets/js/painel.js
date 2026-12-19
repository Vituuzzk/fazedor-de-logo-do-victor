// Painel LED / Loop animado v6.2 — cada preset é uma CENA própria:
// composição, movimento, timing, fundo e logo final diferentes por estilo.
// Clássico LED (linhas repetidas) · Neon (letreiro tubo acendendo) ·
// Glitch (cortes/slices staccato) · Ouro (varredura lenta cinematográfica) ·
// Fogo (chamas + distorção de calor) · Chrome (giro 3D fake + grade synthwave) ·
// Laser (scan revelando as letras) · Confete (letras caindo + explosão) ·
// Minimal (tipografia editorial espaçada).
(function(){
var cv=document.getElementById('painel-canvas'); if(!cv) return;
var ctx=cv.getContext('2d');
var $=function(id){return document.getElementById(id)};
var state={nome:'ÍCARO MIRANDA',logo:'IM',anim:'deslize',fundo:'preto',cor1:'#ffffff',cor2:'#f5c518',cor3:'#e91e63',formato:'16:9',dur:6,vel:1,preset:'classico'};
try{var s=JSON.parse(localStorage.getItem('painel-loop-v1')||'null'); if(s) Object.assign(state,s);}catch(e){}
var epoch=performance.now();
function reiniciarCiclo(){epoch=performance.now()}
function save(){try{localStorage.setItem('painel-loop-v1',JSON.stringify(state))}catch(e){}}
function dims(){return state.formato==='9:16'?[720,1280]:state.formato==='1:1'?[1080,1080]:[1280,720]}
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
// ---- presets: cena + timing próprios (dur = duração do ciclo) ----
var PRESETS={
 classico:{cor1:'#ffffff',cor2:'#ffffff',cor3:'#ffffff',fundo:'preto',anim:'deslize',dur:9},
 neon:{cor1:'#00f6ff',cor2:'#ff2bd6',cor3:'#7c4dff',fundo:'preto',anim:'pulso',dur:6},
 glitch:{cor1:'#ffffff',cor2:'#ff004c',cor3:'#00e5ff',fundo:'preto',anim:'entrada',dur:4.5},
 ouro:{cor1:'#fff3c4',cor2:'#f5c518',cor3:'#b8860b',fundo:'preto',anim:'zoom',dur:8},
 fogo:{cor1:'#ffe9b0',cor2:'#ff8a00',cor3:'#ff2a00',fundo:'preto',anim:'entrada',dur:6},
 chrome:{cor1:'#e8f2ff',cor2:'#8fb6e8',cor3:'#3d5a8a',fundo:'gradiente',anim:'deslize',dur:6},
 laser:{cor1:'#d8ffe9',cor2:'#00ff88',cor3:'#00c2ff',fundo:'preto',anim:'deslize',dur:6},
 confete:{cor1:'#ffffff',cor2:'#ff2bd6',cor3:'#00c2ff',fundo:'gradiente',anim:'pulso',dur:6},
 minimal:{cor1:'#141414',cor2:'#141414',cor3:'#8a8378',fundo:'branco',anim:'entrada',dur:7}
};
document.querySelectorAll('[data-ppreset]').forEach(b=>b.onclick=()=>{
 var pr=PRESETS[b.dataset.ppreset]; if(!pr)return;
 state.preset=b.dataset.ppreset; Object.assign(state,pr); reiniciarCiclo(); sync(); save();
});
// ---- utilidades ----
function clamp01(x){return x<0?0:x>1?1:x}
function easeOutCubic(x){return 1-Math.pow(1-x,3)}
function easeInOut(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function easeOutBack(x){var c=1.70158*1.25;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}
function easeElastic(x){if(x===0||x===1)return x;var c=2*Math.PI/3;return Math.pow(2,-10*x)*Math.sin((x*10-.75)*c)+1}
function easeBounce(x){var n=7.5625,d=2.75;
 if(x<1/d)return n*x*x; if(x<2/d)return n*(x-=1.5/d)*x+.75;
 if(x<2.5/d)return n*(x-=2.25/d)*x+.9375; return n*(x-=2.625/d)*x+.984375}
function lerp(a,b,t){return a+(b-a)*t}
function rnd(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function hexRgb(h){h=String(h).replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');
 return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function mix(c1,c2,t){var a=hexRgb(c1),b=hexRgb(c2);
 return 'rgb('+Math.round(lerp(a[0],b[0],t))+','+Math.round(lerp(a[1],b[1],t))+','+Math.round(lerp(a[2],b[2],t))+')'}
function corFluida(i,t){var cs=[state.cor1,state.cor2,state.cor3];
 var pos=((t*0.14+i/3)%1+1)%1, seg=Math.floor(pos*3), f=easeInOut(pos*3-seg);
 return mix(cs[seg%3],cs[(seg+1)%3],f)}
var FONT='Anton, Arial Black, sans-serif';
function setFont(fs,weight){ctx.font=(weight||900)+' '+fs+'px '+FONT;ctx.textAlign='center';ctx.textBaseline='middle'}
// mede letras e devolve {letras,larguras,total}
function medir(nome,fs,esp){setFont(fs);var letras=nome.split('');
 var larguras=letras.map(ch=>ctx.measureText(ch).width+(esp||0));
 return {letras:letras,larguras:larguras,total:larguras.reduce((a,b)=>a+b,0)-(esp||0)}}
function fitFs(nome,W,frac){return Math.min(W*frac/(nome.length*.58),W*.30)}
// partículas genéricas pré-computadas
var parts=[];for(var pi=0;pi<170;pi++)parts.push({x:Math.random(),y:Math.random(),r:.6+Math.random()*2.4,
 sp:.008+Math.random()*.035,ph:Math.random()*7,drift:(Math.random()-.5)*.03});
function drawParts(t,W,H,alpha,n,cores){ctx.save();ctx.globalCompositeOperation='lighter';
 for(var i=0;i<(n||70);i++){var p=parts[i];
  var y=((p.y-t*p.sp)%1+1)%1, x=p.x+Math.sin(t*.7+p.ph)*.012+p.drift*Math.sin(t*.3+p.ph);
  var tw=.35+.65*Math.abs(Math.sin(t*1.6+p.ph));
  ctx.globalAlpha=alpha*tw*.75;ctx.fillStyle=cores?cores[i%cores.length]:corFluida(i%3,t);
  ctx.beginPath();ctx.arc(x*W,y*H,p.r,0,7);ctx.fill();
  ctx.globalAlpha=alpha*tw*.16;ctx.beginPath();ctx.arc(x*W,y*H,p.r*3.4,0,7);ctx.fill();}
 ctx.restore()}
function fundoBase(t,W,H,escuro){var breath=.5+.5*Math.sin(t*.55),g;
 if(state.fundo==='branco'&&!escuro){ctx.fillStyle='#f4f1ea';ctx.fillRect(0,0,W,H);return}
 if(state.fundo==='gradiente'){g=ctx.createLinearGradient(0,0,W,H);
  g.addColorStop(0,'#160038');g.addColorStop(.5+breath*.12,'#4a0080');g.addColorStop(1,'#000');ctx.fillStyle=g}
 else if(state.fundo==='cor'){g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,mix(state.cor3,'#000000',.25+breath*.2));g.addColorStop(1,'#000');ctx.fillStyle=g}
 else{g=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.75);
  g.addColorStop(0,'#101018');g.addColorStop(1,'#030303');ctx.fillStyle=g}
 ctx.fillRect(0,0,W,H);ctx.drawImage(grid,0,0);
 var v=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.72);
 v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,'+(.42+breath*.14)+')');
 ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
function gradMetal(fs,chrome,sweep){var g=ctx.createLinearGradient(0,-fs*.55,0,fs*.55);
 if(chrome){g.addColorStop(0,'#ffffff');g.addColorStop(.32,'#bcd6f5');g.addColorStop(.5,'#4a6ea8');
  g.addColorStop(.56,'#eaf4ff');g.addColorStop(.78,'#7d9cc4');g.addColorStop(1,'#2c4468')}
 else{var sh=sweep==null?.5:sweep;g.addColorStop(0,'#8a6400');
  g.addColorStop(Math.max(0,sh-.28),'#f5c518');g.addColorStop(clamp01(sh),'#fff6cf');
  g.addColorStop(Math.min(1,sh+.28),'#d99a06');g.addColorStop(1,'#7a5600')}
 return g}
// logo final genérica estilizada por preset (chamada na fase final de cada cena)
function logoFinal(t,ph,W,H,nome,estilo){
 var ini=estilo==='ouro'?.82:estilo==='minimal'?.84:.80;
 var lp=clamp01((ph-ini)/(1-ini-.02)); if(lp<=0)return;
 var cx=W/2,cy=H/2,R=Math.min(W,H)*.30,fade=clamp01(lp*1.8);
 if(estilo==='minimal'){ // canto inferior esquerdo, sem brilho
  ctx.save();ctx.globalAlpha=fade;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.fillStyle='#141414';ctx.font='900 '+Math.min(W,H)*.11+'px '+FONT;
  ctx.fillText(state.logo||'IM',W*.07,H*.82);
  ctx.fillRect(W*.07,H*.885,Math.min(W,H)*.16*easeOutCubic(lp),2);
  ctx.font='700 '+Math.min(W,H)*.026+'px Arial, sans-serif';ctx.fillStyle='#8a8378';
  ctx.fillText(nome.split('').join('  '),W*.07,H*.925);ctx.restore();return}
 if(estilo==='glitch'){ // sigla fatiada tremendo
  var q=Math.floor(t*16),jx=(rnd(q)-.5)*14;
  ctx.save();ctx.translate(cx+jx,cy);ctx.globalAlpha=fade;
  setFont(Math.min(W,H)*.34);
  ctx.fillStyle='#ff004c';ctx.fillText(state.logo||'IM',-7,0);
  ctx.fillStyle='#00e5ff';ctx.fillText(state.logo||'IM',7,0);
  ctx.fillStyle='#fff';ctx.fillText(state.logo||'IM',0,0);
  for(var i=0;i<4;i++){var y=(rnd(q+i*3)-.5)*R*1.6;
   try{ctx.drawImage(cv,0,cy+y,W,8,(rnd(q+i*7)-.5)*40,cy+y,W,8)}catch(e){}}
  ctx.restore();return}
 if(estilo==='neon'){ // letreiro: anel tubo + sigla piscando
  var flick=(Math.sin(t*31)>.93||rnd(Math.floor(t*9))>.92)?.35:1;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fade*flick;
  ctx.strokeStyle=state.cor2;ctx.lineWidth=5;ctx.shadowColor=state.cor2;ctx.shadowBlur=26;
  ctx.beginPath();ctx.arc(cx,cy,R*.95,0,7);ctx.stroke();
  ctx.strokeStyle=state.cor1;ctx.lineWidth=2;ctx.shadowColor=state.cor1;
  ctx.beginPath();ctx.arc(cx,cy,R*.95,0,7);ctx.stroke();
  setFont(Math.min(W,H)*.30);ctx.shadowBlur=30;ctx.shadowColor=state.cor2;
  ctx.strokeStyle=state.cor2;ctx.lineWidth=3;ctx.strokeText(state.logo||'IM',cx,cy);
  ctx.fillStyle='#fff';ctx.shadowBlur=12;ctx.fillText(state.logo||'IM',cx,cy);
  ctx.restore();return}
 if(estilo==='chrome'){ // moeda girando (scaleX cos)
  var rot=Math.cos(t*2.6),sx=Math.max(.08,Math.abs(rot));
  ctx.save();ctx.translate(cx,cy);ctx.scale(sx,1);ctx.globalAlpha=fade;
  ctx.beginPath();ctx.arc(0,0,R*.98,0,7);
  var g=ctx.createLinearGradient(-R,-R,R,R);
  g.addColorStop(0,'#f4faff');g.addColorStop(.5,'#5f83b4');g.addColorStop(1,'#16283f');
  ctx.fillStyle=g;ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#dcecff';ctx.stroke();
  setFont(Math.min(W,H)*.30);ctx.fillStyle=gradMetal(Math.min(W,H)*.30,true);
  ctx.fillText(state.logo||'IM',0,0);ctx.restore();return}
 if(estilo==='laser'){ // ponto laser desenhando o anel
  var ang=-Math.PI/2+Math.PI*2*easeInOut(lp);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fade;
  ctx.strokeStyle='#00ff88';ctx.lineWidth=3;ctx.shadowColor='#00ff88';ctx.shadowBlur=16;
  ctx.beginPath();ctx.arc(cx,cy,R*.95,-Math.PI/2,ang);ctx.stroke();
  var px=cx+Math.cos(ang)*R*.95,py=cy+Math.sin(ang)*R*.95;
  ctx.fillStyle='#eafff2';ctx.beginPath();ctx.arc(px,py,5,0,7);ctx.fill();
  ctx.shadowBlur=22;setFont(Math.min(W,H)*.30);ctx.fillStyle='#d8ffe9';
  ctx.globalAlpha=fade*clamp01((lp-.45)*2.4);ctx.fillText(state.logo||'IM',cx,cy);
  ctx.restore();return}
 if(estilo==='fogo'){ // anel de chamas
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fade;
  for(var i=0;i<42;i++){var a=i/42*Math.PI*2+t*.7;
   var fh=R*(.18+.16*Math.abs(Math.sin(t*6+i*1.7)));
   var x1=cx+Math.cos(a)*R*.95,y1=cy+Math.sin(a)*R*.95;
   ctx.strokeStyle=i%3?'rgba(255,122,0,.85)':'rgba(255,210,58,.9)';
   ctx.lineWidth=5;ctx.shadowColor='#ff6a00';ctx.shadowBlur=14;
   ctx.beginPath();ctx.moveTo(x1,y1);
   ctx.quadraticCurveTo(x1+Math.cos(a)*fh*.6-Math.sin(a)*10,y1+Math.sin(a)*fh*.6-fh*.5,
     x1+Math.cos(a)*fh,y1+Math.sin(a)*fh-fh*.8);ctx.stroke()}
  ctx.shadowBlur=26;ctx.shadowColor='#ff8a00';setFont(Math.min(W,H)*.30);
  var fg=ctx.createLinearGradient(0,cy-R*.4,0,cy+R*.4);
  fg.addColorStop(0,'#fff3c4');fg.addColorStop(.55,'#ff8a00');fg.addColorStop(1,'#ff2a00');
  ctx.fillStyle=fg;ctx.fillText(state.logo||'IM',cx,cy);ctx.restore();return}
 if(estilo==='confete'){ // pop elástico + explosão
  var pop=easeElastic(lp);
  ctx.save();ctx.translate(cx,cy);ctx.scale(Math.max(.01,pop),Math.max(.01,pop));
  ctx.globalAlpha=fade;setFont(Math.min(W,H)*.36);
  ctx.shadowColor=state.cor2;ctx.shadowBlur=24;ctx.fillStyle='#fff';
  ctx.fillText(state.logo||'IM',0,0);ctx.restore();
  explosaoConfete(clamp01(lp*1.15),W,H);return}
 // classico / ouro: cinematográfica (raios, anel, halo) — ouro mais lenta/sem raios
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(estilo!=='ouro'){ctx.save();ctx.translate(cx,cy);ctx.rotate(t*.22);ctx.globalAlpha=fade*.16;
  for(var r=0;r<12;r++){ctx.rotate(Math.PI/6);
   var rg=ctx.createLinearGradient(0,0,R*1.9,0);
   rg.addColorStop(0,corFluida(r%3,t));rg.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(0,0);
   ctx.lineTo(R*1.9,-R*.10);ctx.lineTo(R*1.9,R*.10);ctx.closePath();ctx.fill()}
  ctx.restore()}
 var halo=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.35);
 halo.addColorStop(0,mix(state.cor2,'#000000',.55));halo.addColorStop(1,'rgba(0,0,0,0)');
 ctx.globalAlpha=fade*.55;ctx.fillStyle=halo;
 ctx.beginPath();ctx.arc(cx,cy,R*1.45,0,7);ctx.fill();
 ctx.globalAlpha=fade;ctx.strokeStyle=estilo==='ouro'?'#f5c518':corFluida(1,t);
 ctx.lineWidth=Math.max(3,R*.022);ctx.shadowColor=state.cor2;ctx.shadowBlur=R*.12;
 ctx.beginPath();ctx.arc(cx,cy,R*.92,-Math.PI/2,-Math.PI/2+Math.PI*2*easeInOut(lp));ctx.stroke();
 ctx.shadowBlur=0;ctx.restore();
 var le=easeElastic(lp);
 ctx.save();ctx.translate(cx,cy-H*0.03+Math.sin(t*1.6)*H*.008);
 ctx.scale(Math.max(.01,le),Math.max(.01,le));ctx.globalAlpha=fade;
 setFont(Math.min(W,H)*0.34);ctx.shadowColor=state.cor2;ctx.shadowBlur=Math.min(W,H)*.05;
 ctx.fillStyle=estilo==='ouro'?gradMetal(Math.min(W,H)*.34,false,.5+.3*Math.sin(t*1.4)):state.cor2;
 ctx.fillText(state.logo||'IM',0,0);ctx.restore();
 var np=clamp01((lp-.35)/.55),ne=easeOutCubic(np);
 if(np>0){ctx.save();ctx.globalAlpha=ne;var nfs=Math.min(W,H)*0.048;
  ctx.font='700 '+nfs+'px Arial, sans-serif';ctx.textBaseline='middle';
  var esp=lerp(nfs*1.4,nfs*.42,ne),nl=nome.split('');
  var nw=nl.reduce((a,ch)=>a+ctx.measureText(ch).width+esp,0)-esp;
  var nx=cx-nw/2;ctx.fillStyle=state.cor1;ctx.textAlign='left';
  nl.forEach(ch=>{ctx.fillText(ch,nx,cy+H*0.185);nx+=ctx.measureText(ch).width+esp});
  ctx.restore()}
}
// confetes
var confetes=[];for(var ci=0;ci<110;ci++)confetes.push({x:Math.random(),y:Math.random(),w:5+Math.random()*8,
 h:3+Math.random()*5,sp:.05+Math.random()*.11,rot:Math.random()*7,vr:(Math.random()-.5)*6,ph:Math.random()*7,
 ang:Math.random()*Math.PI*2,vel:.25+Math.random()*.55});
var CORES_CONF=['#ff2bd6','#00c2ff','#f5c518','#39ff9a','#ff6a00','#ffffff'];
function explosaoConfete(p,W,H){if(p<=0)return;ctx.save();
 for(var i=0;i<confetes.length;i++){var c=confetes[i];
  var d=easeOutCubic(p)*c.vel*Math.min(W,H);
  var x=W/2+Math.cos(c.ang)*d, y=H/2+Math.sin(c.ang)*d+p*p*H*.22;
  ctx.save();ctx.translate(x,y);ctx.rotate(c.rot+p*c.vr*3);
  ctx.globalAlpha=.95*(1-p*.55);ctx.fillStyle=CORES_CONF[i%CORES_CONF.length];
  ctx.fillRect(-c.w/2,-c.h/2,c.w,c.h);ctx.restore()}
 ctx.restore()}
function confeteCaindo(t,W,H){ctx.save();
 for(var i=0;i<confetes.length;i++){var c=confetes[i];
  var y=((c.y+t*c.sp)%1)*H,x=c.x*W+Math.sin(t*1.7+c.ph)*22;
  ctx.save();ctx.translate(x,y);ctx.rotate(c.rot+t*c.vr);
  ctx.globalAlpha=.92;ctx.fillStyle=CORES_CONF[i%CORES_CONF.length];
  ctx.fillRect(-c.w/2,-c.h/2,c.w,c.h*Math.abs(Math.sin(t*3+c.ph))+.6);ctx.restore()}
 ctx.restore()}
// ================= CENAS =================
// ---- Clássico v2 fiel ao vídeo do painel: só branco, palavras empilhadas ----
var estrelas=[];for(var ei=0;ei<140;ei++)estrelas.push({x:rnd(ei*3+1),y:rnd(ei*3+2),r:.6+rnd(ei*3+3)*1.6,ph:rnd(ei*7)*6.28});
function fundoClassico(t,W,H,tint){
 var g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,'rgb('+tint[0]+','+tint[1]+','+tint[2]+')');
 g.addColorStop(1,'rgb('+Math.round(tint[0]*.4)+','+Math.round(tint[1]*.4)+','+Math.round(tint[2]*.4)+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='rgba(255,255,255,.055)';ctx.lineWidth=1;
 var passo=Math.max(32,W/20);
 for(var x=0;x<=W;x+=passo){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
 for(var y=0;y<=H;y+=passo){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 ctx.fillStyle='#fff';
 estrelas.forEach(function(st){ctx.globalAlpha=(70+90*(.5+.5*Math.sin(t*2+st.ph)))/255;
  ctx.beginPath();ctx.arc(st.x*W,st.y*H,st.r*(W/1280),0,7);ctx.fill()});
 ctx.globalAlpha=1;
}
function textoClassico(txt,fs){ctx.font='italic 900 '+fs+'px Arial, Helvetica, sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';return ctx.measureText(txt).width*1.18}
function desenhaPalavra(txt,cx,cy,fs,solid,alpha){
 ctx.save();ctx.translate(cx,cy);ctx.scale(1.18,1);ctx.globalAlpha=alpha;
 ctx.font='italic 900 '+fs+'px Arial, Helvetica, sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';
 if(solid){ctx.fillStyle='#f5f5fa';ctx.fillText(txt,0,0)}
 else{ctx.strokeStyle='#f5f5fa';ctx.lineWidth=Math.max(2,fs/72);ctx.strokeText(txt,0,0)}
 ctx.restore();
}
function cenaEmpilhada(palavra,t,inicio,W,H,alpha){
 fundoClassico(t,W,H,[38,34,52]);
 var p=easeOutCubic(clamp01((t-inicio)/.55));
 var fs=Math.min(H*.30,W*.92/(palavra.length*.72));
 var rows=[['outline',-1],['solid',1],['outline',-1]];
 rows.forEach(function(row,i){
  var cx=W/2+(i-1)*W*.028+row[1]*(1-p)*W*.75+Math.sin(t*.9+i*2)*W*.008;
  var cy=H*(.205+i*.285);
  desenhaPalavra(palavra,cx,cy,fs,row[0]==='solid',alpha);
 });
}
function cenaLogoClassica(t,inicio,W,H,nome,alpha){
 fundoClassico(t,W,H,[44,36,58]);
 var p=easeOutCubic(clamp01((t-inicio)/.8));
 // padrão diagonal de nomes pequenos repetidos
 ctx.save();ctx.globalAlpha=alpha;
 var fsP=Math.max(16,H*.042);
 ctx.font='italic 900 '+fsP+'px Arial, sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
 var pat=nome+'   ',pw=ctx.measureText(pat).width*1.05;
 var off=(t*W*.022)%pw;
 ctx.fillStyle='rgba(255,255,255,.20)';
 for(var row=0;row<9;row++){var y=row*H*.12-H*.028;
  for(var x=-pw;x<W+pw;x+=pw){ctx.save();ctx.translate(x-off+(row%2)*W*.09,y);ctx.scale(1.05,1);
   ctx.fillText(pat,0,0);ctx.restore()}}
 ctx.restore();
 // sigla minúscula limpa, blur->nítido + escala
 var sigla=(state.logo||'IM').toLowerCase();
 var fsS=H*.46,scale=.82+.18*p;
 ctx.save();ctx.globalAlpha=alpha;
 ctx.translate(W*.235-(1-p)*W*.047,H/2);ctx.scale(scale*1.0,scale);
 ctx.font='900 '+fsS+'px Arial, Helvetica, sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f8f8fc';
 if(p<1){ctx.shadowColor='rgba(248,248,252,.9)';ctx.shadowBlur=(1-p)*H*.045}
 ctx.fillText(sigla,0,0);ctx.restore();
 // nome ao lado, duas linhas
 var palavras=nome.split(' ').filter(Boolean);
 ctx.save();ctx.globalAlpha=alpha*p;
 palavras.slice(0,2).forEach(function(pal,i){
  var fs=Math.min(H*.103,W*.42/(pal.length*.72));
  var w=textoClassico(pal,fs);
  desenhaPalavra(pal,W*.425+w/2+(1-p)*W*.07,H*(.40+i*.122),fs,true,alpha*p);
 });
 ctx.restore();
}
function cenaClassico(t,ph,W,H,nome){
 var palavras=nome.split(' ').filter(Boolean);
 var primeira=palavras[0]||nome, segunda=palavras[1]||palavras[0]||nome;
 var tc=ph*9; // ciclo de 9s igual à referência
 if(tc<3.0){cenaEmpilhada(segunda,tc,0,W,H,1)}
 else if(tc<3.35){var a=easeOutCubic((tc-3.0)/.35);
  cenaEmpilhada(segunda,tc,0,W,H,1);cenaEmpilhada(primeira,tc,3.0,W,H,a)}
 else if(tc<6.0){cenaEmpilhada(primeira,tc,3.0,W,H,1)}
 else if(tc<6.4){var b=easeOutCubic((tc-6.0)/.4);
  cenaEmpilhada(primeira,tc,3.0,W,H,1);cenaLogoClassica(tc,6.0,W,H,nome,b)}
 else if(tc<8.55){cenaLogoClassica(tc,6.0,W,H,nome,1)}
 else{var c=easeOutCubic((tc-8.55)/.45);
  cenaLogoClassica(tc,6.0,W,H,nome,1);cenaEmpilhada(segunda,0,0,W,H,c)}
}
function cenaNeon(t,ph,W,H,nome){
 // fundo parede escura + moldura tubo; palavras empilhadas acendendo letra a letra
 var g=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.8);
 g.addColorStop(0,'#0b0618');g.addColorStop(1,'#020108');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 var saida=1-easeInOut(clamp01((ph-.76)/.08));
 var flickG=(rnd(Math.floor(t*11))>.94)?.45:1;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=saida*flickG;
 var mx=W*.045,my=H*.06,r=Math.min(W,H)*.05;
 ctx.strokeStyle=state.cor3;ctx.lineWidth=4;ctx.shadowColor=state.cor3;ctx.shadowBlur=24;
 ctx.beginPath();
 if(ctx.roundRect)ctx.roundRect(mx,my,W-2*mx,H-2*my,r);else ctx.rect(mx,my,W-2*mx,H-2*my);
 ctx.stroke();
 ctx.strokeStyle='#fff';ctx.lineWidth=1.4;ctx.shadowBlur=8;ctx.stroke();
 ctx.restore();
 var palavras=nome.split(' ').filter(Boolean);
 var maior=Math.max.apply(null,palavras.map(p=>p.length));
 var fs=Math.min(W*.86/(maior*.58),H*.62/Math.max(1,palavras.length));
 var cores=[state.cor1,state.cor2,state.cor3];
 var idx=0;
 palavras.forEach(function(pal,pi){
  var m=medir(pal,fs),y=H/2+(pi-(palavras.length-1)/2)*fs*1.18;
  var x=W/2-m.total/2;
  m.letras.forEach(function(ch,j){var cx=x+m.larguras[j]/2;x+=m.larguras[j];idx++;
   // ignição: cada letra acende com sputter (pisca até firmar)
   var acende=clamp01((ph*1.9-idx*.045)/.10);
   var sputter=acende<1?(rnd(Math.floor(t*24)+idx*13)>.45?1:.08):1;
   var falha=(rnd(Math.floor(t*7)+idx*29)>.965)?.25:1; // letra defeituosa ocasional
   var cor=cores[pi%3];
   ctx.save();ctx.translate(cx,y);ctx.globalCompositeOperation='lighter';
   ctx.globalAlpha=saida*acende*sputter*falha;
   setFont(fs);ctx.shadowColor=cor;ctx.shadowBlur=fs*.30;
   ctx.strokeStyle=cor;ctx.lineWidth=Math.max(2.4,fs/22);ctx.strokeText(ch,0,0);
   ctx.shadowBlur=fs*.16;ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(1.2,fs/44);
   ctx.strokeText(ch,0,0);
   ctx.shadowBlur=fs*.4;ctx.globalAlpha*=.35;ctx.strokeStyle=cor;
   ctx.lineWidth=Math.max(4,fs/13);ctx.strokeText(ch,0,0);
   ctx.restore()})});
 drawParts(t,W,H,.35,40,[state.cor1,state.cor2]);
 logoFinal(t,ph,W,H,nome,'neon');
}
function cenaGlitch(t,ph,W,H,nome){
 // timing staccato: tudo anda em passos quantizados, cortes e teleporte
 ctx.fillStyle='#050505';ctx.fillRect(0,0,W,H);
 var passo=Math.floor(t*12),q=passo;
 // scanlines + blocos aleatórios
 ctx.save();ctx.globalAlpha=.10;ctx.fillStyle='#fff';
 for(var y=0;y<H;y+=4)ctx.fillRect(0,y,W,1);
 ctx.restore();
 ctx.save();
 for(var b=0;b<7;b++){if(rnd(q*3+b)>.6){ctx.globalAlpha=.12+rnd(q+b)*.2;
  ctx.fillStyle=b%2?'#ff004c':'#00e5ff';
  ctx.fillRect(rnd(q*7+b)*W,rnd(q*11+b)*H,W*(.05+rnd(q+b*3)*.3),3+rnd(q+b*5)*20)}}
 ctx.restore();
 var saida=1-clamp01((ph-.74)/.05);
 if(saida>0){
  var fs=fitFs(nome,W,.92),m=medir(nome,fs);
  var salto=(rnd(q)>.78)?(rnd(q*3)-.5)*W*.05:0; // teleporte ocasional
  var tremor=(rnd(q*5)-.5)*6;
  var entra=clamp01(ph*3.2); // entra rápido, já cortado
  ctx.save();ctx.translate(W/2+salto,H/2+tremor);
  ctx.beginPath();ctx.rect(-W/2,-H/2,W*entra,H);ctx.clip(); // revelação em corte seco
  var split=fs*(.03+.05*Math.abs(Math.sin(passo*1.7)));
  [['#ff004c',-split,0],['#00e5ff',split,0],['#ffffff',0,0]].forEach(function(camada){
   ctx.globalAlpha=saida*(camada[2]===0&&camada[0]==='#ffffff'?1:.8);
   ctx.fillStyle=camada[0];setFont(fs);
   var x=-m.total/2;
   m.letras.forEach(function(ch,j){var cx=x+m.larguras[j]/2;x+=m.larguras[j];
    var jy=(rnd(q*13+j)>.82)?(rnd(q*17+j)-.5)*fs*.35:0; // letras pulam de linha
    ctx.fillText(ch,cx+camada[1],jy)})});
  ctx.restore();
  // slices: fatias da tela deslocadas
  if(rnd(q*19)>.45){ctx.save();ctx.globalAlpha=saida;
   for(var i=0;i<6;i++){var sy=rnd(q*23+i)*H,sh=4+rnd(q*29+i)*30,dx=(rnd(q*31+i)-.5)*W*.09;
    try{ctx.drawImage(cv,0,sy,W,sh,dx,sy,W,sh)}catch(e){}
    ctx.globalAlpha=saida*.25;ctx.fillStyle=i%2?'#ff004c':'#00e5ff';ctx.fillRect(0,sy,W,2);
    ctx.globalAlpha=saida}
   ctx.restore()}
  // código/tempo piscando nos cantos
  ctx.save();ctx.globalAlpha=saida*.8;ctx.fillStyle='#00e5ff';
  ctx.font='700 '+Math.min(W,H)*.028+'px monospace';ctx.textAlign='left';
  ctx.fillText('SIG_'+String(passo%1000).padStart(3,'0')+' // ERR',W*.04,H*.08);
  ctx.textAlign='right';ctx.fillStyle='#ff004c';
  ctx.fillText((ph*100).toFixed(1)+'%',W*.96,H*.92);ctx.restore();
 }
 logoFinal(t,ph,W,H,nome,'glitch');
}
function cenaOuro(t,ph,W,H,nome){
 // lento e cinematográfico: nome único, espaçamento abrindo, luz varrendo
 var g=ctx.createRadialGradient(W/2,H*.42,0,W/2,H/2,Math.max(W,H)*.85);
 g.addColorStop(0,'#1c1406');g.addColorStop(.55,'#0a0703');g.addColorStop(1,'#000');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 drawParts(t,W,H,.5,55,['#f5c518','#fff3c4','#b8860b']); // poeira dourada lenta
 var saida=1-easeInOut(clamp01((ph-.78)/.07));
 if(saida>0){
  var abre=easeInOut(clamp01(ph*1.7));
  var fs=fitFs(nome,W,.80),esp=lerp(fs*.34,fs*.10,abre);
  var m=medir(nome,fs,esp);
  // linhas finas expandindo acima/abaixo
  ctx.save();ctx.globalAlpha=saida*.85;ctx.fillStyle='#c99a2e';
  var lw=W*.62*abre;
  ctx.fillRect(W/2-lw/2,H/2-fs*.78,lw,1.6);ctx.fillRect(W/2-lw/2,H/2+fs*.78,lw,1.6);
  ctx.restore();
  // varredura de luz lenta atravessando as letras
  var sweep=clamp01((ph-.12)/.55); // 0→1 uma vez, devagar
  var x=-m.total/2;
  m.letras.forEach(function(ch,j){var cx=W/2+x+m.larguras[j]/2;x+=m.larguras[j];
   if(ch===' ')return;
   var e=easeInOut(clamp01((ph*2.1-j*.05)/.5));
   var brilhoLocal=clamp01(1-Math.abs((j/Math.max(1,m.letras.length-1))-sweep)*2.6);
   ctx.save();ctx.translate(cx,H/2+(1-e)*fs*.22);ctx.globalAlpha=saida*e;
   setFont(fs);ctx.shadowColor='#f5c518';ctx.shadowBlur=fs*(.06+brilhoLocal*.30);
   ctx.fillStyle=gradMetal(fs,false,.18+brilhoLocal*.64);
   ctx.fillText(ch,0,0);
   if(brilhoLocal>.55){ctx.globalAlpha=saida*e*(brilhoLocal-.55)*1.6;
    ctx.fillStyle='#fffbe8';ctx.fillText(ch,0,0)}
   ctx.restore()});
  // subtítulo espaçado surgindo
  var sub=easeOutCubic(clamp01((ph-.45)/.25));
  if(sub>0){ctx.save();ctx.globalAlpha=saida*sub*.9;ctx.fillStyle='#d8c690';
   ctx.font='700 '+Math.min(W,H)*.030+'px Arial, sans-serif';ctx.textAlign='center';
   ctx.fillText('A P R E S E N T A',W/2,H/2+fs*1.08);ctx.restore()}
 }
 logoFinal(t,ph,W,H,nome,'ouro');
}
function cenaFogo(t,ph,W,H,nome){
 var g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,'#0d0200');g.addColorStop(.6,'#1c0500');g.addColorStop(1,'#2e0800');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 var saida=1-easeInOut(clamp01((ph-.76)/.08));
 // línguas de fogo atrás, subindo do rodapé
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=saida;
 for(var i=0;i<34;i++){var fx=(i+.5)/34*W+Math.sin(t*2.2+i*1.9)*14;
  var fh=H*(.30+.24*Math.abs(Math.sin(t*3.1+i*2.3)))*clamp01(ph*2.4);
  var fg=ctx.createLinearGradient(0,H,0,H-fh);
  fg.addColorStop(0,'rgba(255,42,0,.55)');fg.addColorStop(.55,'rgba(255,122,0,.38)');
  fg.addColorStop(1,'rgba(255,210,58,0)');
  ctx.fillStyle=fg;ctx.beginPath();ctx.moveTo(fx-W*.022,H);
  ctx.quadraticCurveTo(fx-W*.012+Math.sin(t*5+i)*10,H-fh*.55,fx+Math.sin(t*4+i*2)*16,H-fh);
  ctx.quadraticCurveTo(fx+W*.012,H-fh*.55,fx+W*.022,H);ctx.closePath();ctx.fill()}
 ctx.restore();
 if(saida>0){
  var fs=fitFs(nome,W,.90),m=medir(nome,fs),x=W/2-m.total/2;
  m.letras.forEach(function(ch,j){var cx=x+m.larguras[j]/2;x+=m.larguras[j];
   if(ch===' ')return;
   // ignição de baixo pra cima + distorção de calor forte
   var e=clamp01((ph*2.6-j*.06)/.45),ee=easeOutCubic(e);
   var calor=Math.sin(t*10+j*1.9)*fs*.020+Math.sin(t*17+j*3.1)*fs*.010;
   var sobe=(1-ee)*H*.30;
   ctx.save();ctx.translate(cx+calor,H*.44+sobe);
   ctx.scale(1,1+Math.sin(t*8+j)*.03); // estica com o calor
   ctx.globalAlpha=saida*clamp01(e*1.7);setFont(fs);
   ctx.shadowColor='#ff6a00';ctx.shadowBlur=fs*.30;
   var lg=ctx.createLinearGradient(0,-fs*.55,0,fs*.55);
   lg.addColorStop(0,'#fff6cf');lg.addColorStop(.45,'#ffb300');
   lg.addColorStop(.78,'#ff6a00');lg.addColorStop(1,'#c21800');
   ctx.fillStyle=lg;ctx.fillText(ch,0,0);
   ctx.shadowBlur=0;ctx.globalAlpha=saida*e*.5;ctx.fillStyle='#fff';
   ctx.fillText(ch,calor*.4,-fs*.015);ctx.restore()});
 }
 // brasas densas
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(var k=0;k<150;k++){var p=parts[k];
  var y=((p.y-t*(p.sp*3.4))%1+1)%1,xx=p.x+Math.sin(t*3+p.ph)*.025;
  var tw=.4+.6*Math.abs(Math.sin(t*5+p.ph));
  ctx.globalAlpha=tw*.95;ctx.fillStyle=k%3?'#ff8a00':'#ffd23a';
  ctx.beginPath();ctx.arc(xx*W,y*H,p.r*1.3,0,7);ctx.fill();
  ctx.globalAlpha=tw*.20;ctx.fillStyle='#ff3d00';
  ctx.beginPath();ctx.arc(xx*W,y*H,p.r*4.2,0,7);ctx.fill()}
 ctx.restore();
 logoFinal(t,ph,W,H,nome,'fogo');
}
function cenaChrome(t,ph,W,H,nome){
 // céu synthwave + grade em perspectiva + nome girando em 3D fake
 var g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,'#0a1030');g.addColorStop(.55,'#2a0a4a');g.addColorStop(.72,'#12041f');g.addColorStop(1,'#05010d');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 var horizonte=H*.72;
 // sol listrado
 ctx.save();ctx.beginPath();ctx.arc(W/2,horizonte,Math.min(W,H)*.30,Math.PI,0);ctx.clip();
 var sg=ctx.createLinearGradient(0,horizonte-Math.min(W,H)*.3,0,horizonte);
 sg.addColorStop(0,'#ffe95a');sg.addColorStop(.6,'#ff7a00');sg.addColorStop(1,'#ff2bd6');
 ctx.fillStyle=sg;ctx.fillRect(0,0,W,horizonte);
 ctx.fillStyle='#12041f';
 for(var i=0;i<6;i++)ctx.fillRect(0,horizonte-Math.min(W,H)*.30+i*Math.min(W,H)*.055+((t*14)%(Math.min(W,H)*.055)),W,3+i*1.6);
 ctx.restore();
 // grade do chão em perspectiva andando
 ctx.save();ctx.strokeStyle='rgba(0,229,255,.55)';ctx.lineWidth=2;
 ctx.shadowColor='#00e5ff';ctx.shadowBlur=8;
 for(var v=-10;v<=10;v++){ctx.beginPath();ctx.moveTo(W/2+v*W*.035,horizonte);
  ctx.lineTo(W/2+v*W*.16,H);ctx.stroke()}
 for(var hLine=0;hLine<9;hLine++){var p=((hLine/9)+(t*.22)%(1/9));
  var yy=horizonte+Math.pow(p,2.1)*(H-horizonte);
  ctx.globalAlpha=.25+p*.75;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(W,yy);ctx.stroke()}
 ctx.restore();
 drawParts(t,W,H,.6,50,['#ffffff','#9fd8ff']);
 var saida=1-easeInOut(clamp01((ph-.76)/.08));
 if(saida>0){
  var fs=fitFs(nome,W,.88),m=medir(nome,fs);
  var giro=Math.cos(t*1.9),sx=Math.max(.14,Math.abs(giro)); // rotação Y fake
  var entra=easeOutBack(clamp01(ph*2.2));
  ctx.save();ctx.translate(W/2,H*.40+Math.sin(t*1.7)*H*.012);
  ctx.transform(sx*entra,Math.sin(t*1.9)*.06,0,entra,0,0); // skew = perspectiva
  ctx.globalAlpha=saida;setFont(fs);
  // extrusão 3D: camadas deslocadas
  for(var d=10;d>=1;d--){ctx.fillStyle=d%2?'#16283f':'#24405f';
   ctx.fillText(nome,d*fs*.012,d*fs*.016)}
  // frente cromada (letra a letra p/ gradiente acompanhar)
  var x=-m.total/2;
  m.letras.forEach(function(ch,j){var cx=x+m.larguras[j]/2;x+=m.larguras[j];
   if(ch===' ')return;
   ctx.save();ctx.translate(cx,0);ctx.shadowColor='#9fd8ff';ctx.shadowBlur=fs*.10;
   ctx.fillStyle=gradMetal(fs,true);ctx.fillText(ch,0,0);
   // brilho varrendo conforme gira
   ctx.shadowBlur=0;ctx.globalAlpha=saida*Math.max(0,giro)*.35;
   ctx.fillStyle='#fff';ctx.fillText(ch,0,-fs*.014);ctx.restore()});
  ctx.restore();
 }
 logoFinal(t,ph,W,H,nome,'chrome');
}
function cenaLaser(t,ph,W,H,nome){
 // blueprint escuro; feixe horizontal revela as letras por onde passa
 ctx.fillStyle='#020a06';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.strokeStyle='rgba(0,255,136,.10)';ctx.lineWidth=1;
 for(var gx=0;gx<W;gx+=44){ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,H);ctx.stroke()}
 for(var gy=0;gy<H;gy+=44){ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy);ctx.stroke()}
 ctx.restore();
 var saida=1-easeInOut(clamp01((ph-.76)/.08));
 var fs=fitFs(nome,W,.90),m=medir(nome,fs);
 // scan vai e volta; letras só aparecem atrás do feixe, brilhando na borda
 var ciclo=(ph*1.55)%1, scanP=ciclo<.5?ciclo*2:2-ciclo*2;
 var scanY=H*.16+scanP*H*.68;
 if(saida>0){
  // contorno fantasma (ainda não escaneado)
  ctx.save();ctx.globalAlpha=saida*.16;setFont(fs);
  ctx.strokeStyle='#00ff88';ctx.lineWidth=1.6;
  ctx.strokeText(nome,W/2,H/2);ctx.restore();
  // parte revelada: clip acima do feixe (ou abaixo na volta)
  ctx.save();ctx.beginPath();
  if(ciclo<.5)ctx.rect(0,0,W,scanY);else ctx.rect(0,scanY,W,H-scanY);
  ctx.clip();ctx.globalAlpha=saida;setFont(fs);
  ctx.shadowColor='#00ff88';ctx.shadowBlur=fs*.14;ctx.fillStyle='#d8ffe9';
  ctx.fillText(nome,W/2,H/2);ctx.restore();
  // letras acendendo na linha do feixe
  ctx.save();ctx.beginPath();ctx.rect(0,scanY-fs*.62,W,fs*1.24);ctx.clip();
  ctx.globalAlpha=saida;setFont(fs);ctx.shadowColor='#00ff88';ctx.shadowBlur=fs*.34;
  ctx.fillStyle='#ffffff';ctx.fillText(nome,W/2,H/2);ctx.restore();
 }
 // feixe + ponto brilhante correndo
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(saida,.0);
 var bg2=ctx.createLinearGradient(0,scanY-H*.08,0,scanY+H*.08);
 bg2.addColorStop(0,'rgba(0,255,136,0)');bg2.addColorStop(.5,'rgba(0,255,136,.22)');
 bg2.addColorStop(1,'rgba(0,255,136,0)');
 ctx.fillStyle=bg2;ctx.fillRect(0,scanY-H*.08,W,H*.16);
 ctx.shadowColor='#00ff88';ctx.shadowBlur=18;ctx.fillStyle='#eafff2';
 ctx.fillRect(0,scanY-1.6,W,3.2);
 var px=((t*.55)%1)*W;
 ctx.beginPath();ctx.arc(px,scanY,6,0,7);ctx.fill();
 ctx.shadowBlur=0;ctx.font='700 '+Math.min(W,H)*.026+'px monospace';
 ctx.fillStyle='rgba(0,255,136,.85)';ctx.textAlign='left';
 ctx.fillText('SCAN '+(scanP*100).toFixed(0)+'%',W*.04,H*.07);
 ctx.restore();
 logoFinal(t,ph,W,H,nome,'laser');
}
function cenaConfete(t,ph,W,H,nome){
 var g=ctx.createLinearGradient(0,0,W,H);
 g.addColorStop(0,'#2b0057');g.addColorStop(.55,'#6a00a8');g.addColorStop(1,'#ff2b8a');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // holofotes de festa girando
 ctx.save();ctx.globalCompositeOperation='lighter';
 [[W*.12,'rgba(0,194,255,'],[W*.88,'rgba(255,43,214,'],[W*.5,'rgba(245,197,24,']].forEach(function(f,i){
  var ang=Math.sin(t*1.3+i*2.1)*.55;
  ctx.save();ctx.translate(f[0],-10);ctx.rotate(ang);
  var fg=ctx.createLinearGradient(0,0,0,H);
  fg.addColorStop(0,f[1]+'.34)');fg.addColorStop(1,f[1]+'0)');
  ctx.fillStyle=fg;ctx.beginPath();ctx.moveTo(0,0);
  ctx.lineTo(-W*.13,H);ctx.lineTo(W*.13,H);ctx.closePath();ctx.fill();ctx.restore()});
 ctx.restore();
 var saida=1-easeInOut(clamp01((ph-.76)/.08));
 if(saida>0){
  var fs=fitFs(nome,W,.90),m=medir(nome,fs),x=W/2-m.total/2;
  m.letras.forEach(function(ch,j){var cx=x+m.larguras[j]/2;x+=m.larguras[j];
   if(ch===' ')return;
   // letras despencam com gravidade e quicam (bounce), girando
   var e=clamp01((ph*2.4-j*.055)/.55),queda=easeBounce(e);
   var y=lerp(-fs*1.4,H*.46,queda);
   var rot=(1-e)*(j%2?-.5:.5)+Math.sin(t*2.4+j)*.03*e;
   var squash=e>.92?1+Math.sin((e-.92)*40)*.06:1;
   ctx.save();ctx.translate(cx,y);ctx.rotate(rot);ctx.scale(2-squash,squash);
   ctx.globalAlpha=saida*clamp01(e*2);setFont(fs);
   ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=0;ctx.shadowOffsetY=fs*.05;
   ctx.fillStyle=CORES_CONF[j%CORES_CONF.length];ctx.fillText(ch,0,0);
   ctx.shadowOffsetY=0;ctx.lineWidth=Math.max(2,fs/30);ctx.strokeStyle='#fff';
   ctx.strokeText(ch,0,0);ctx.restore();
   // mini explosão quando a letra pousa
   var pouso=clamp01((e-.86)/.14);
   if(pouso>0&&pouso<1){ctx.save();
    for(var k=0;k<8;k++){var a=k/8*Math.PI*2+j;
     ctx.globalAlpha=saida*(1-pouso);ctx.fillStyle=CORES_CONF[(j+k)%CORES_CONF.length];
     ctx.beginPath();
     ctx.arc(cx+Math.cos(a)*pouso*fs*.55,H*.46+fs*.42+Math.sin(a)*pouso*fs*.3,3.2,0,7);ctx.fill()}
    ctx.restore()}});
 }
 confeteCaindo(t,W,H);
 logoFinal(t,ph,W,H,nome,'confete');
}
function cenaMinimal(t,ph,W,H,nome){
 // editorial: papel claro, nome alinhado à esquerda, régua, muito respiro
 ctx.fillStyle='#f4f1ea';ctx.fillRect(0,0,W,H);
 var margem=W*.08,saida=1-easeInOut(clamp01((ph-.80)/.08));
 if(saida<=0){logoFinal(t,ph,W,H,nome,'minimal');return}
 ctx.save();ctx.globalAlpha=saida;
 // topo: número + rótulo pequenos
 var topo=easeOutCubic(clamp01(ph*2.4));
 ctx.fillStyle='#8a8378';ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.font='700 '+Math.min(W,H)*.028+'px Arial, sans-serif';
 ctx.globalAlpha=saida*topo;
 ctx.fillText('01 — ARTISTA',margem,H*.14);
 ctx.textAlign='right';ctx.fillText('AO VIVO',W-margem,H*.14);
 // régua fina expandindo
 ctx.globalAlpha=saida;ctx.fillStyle='#141414';
 ctx.fillRect(margem,H*.20,(W-2*margem)*easeInOut(clamp01(ph*1.9)),2);
 // nome em duas linhas à esquerda, subindo por máscara, espaçado
 var palavras=nome.split(' ').filter(Boolean);
 var maior=Math.max.apply(null,palavras.map(p=>p.length));
 var fs=Math.min(W*.80/(maior*.60),H*.30);
 palavras.forEach(function(pal,pi){
  var e=easeOutCubic(clamp01((ph*1.9-.12-pi*.14)/.45));
  var y=H*.34+pi*fs*1.12;
  ctx.save();ctx.beginPath();ctx.rect(0,y-fs*.62,W,fs*1.24);ctx.clip();
  ctx.globalAlpha=saida*e;ctx.textAlign='left';setFont(fs);
  ctx.textAlign='left';ctx.fillStyle=pi%2?'#8a8378':'#141414';
  // letter-spacing manual largo
  var esp=fs*.06,x=margem;
  pal.split('').forEach(function(ch){ctx.fillText(ch,x+ctx.measureText(ch).width/2,
    y+(1-e)*fs*.85);x+=ctx.measureText(ch).width+esp});
  ctx.restore()});
 // rodapé editorial
 var rod=easeOutCubic(clamp01((ph-.55)/.3));
 ctx.globalAlpha=saida*rod;ctx.fillStyle='#8a8378';ctx.textAlign='left';
 ctx.font='700 '+Math.min(W,H)*.026+'px Arial, sans-serif';
 ctx.fillText(nome.split('').join('  '),margem,H*.90);
 ctx.fillRect(margem,H*.845,W*.10*rod,2);
 ctx.restore();
 logoFinal(t,ph,W,H,nome,'minimal');
}
var CENAS={classico:cenaClassico,neon:cenaNeon,glitch:cenaGlitch,ouro:cenaOuro,
 fogo:cenaFogo,chrome:cenaChrome,laser:cenaLaser,confete:cenaConfete,minimal:cenaMinimal};
function drawFrame(tms){
 var t=Math.max(0,(tms-epoch))/1000*state.vel,W=cv.width,H=cv.height;
 var dur=state.dur||6;
 var ph=((t%dur)+dur)%dur/dur;
 var nome=(state.nome||'ARTISTA').toUpperCase();
 (CENAS[state.preset]||cenaClassico)(t,ph,W,H,nome);
 return ph;
}
function draw(tms){drawFrame(tms);requestAnimationFrame(draw)}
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
   download(new Blob(chunks,{type:mime||'video/webm'}),'painel-'+(state.preset||'classico')+'-loop.'+ext);
   btn.disabled=false;btn.textContent='Exportar vídeo do loop';};
 btn.disabled=true;btn.textContent='Gravando um ciclo do estilo…';
 reiniciarCiclo();drawFrame(epoch);
 requestAnimationFrame(()=>{rec.start();setTimeout(()=>rec.stop(),(state.dur||6)*1000/state.vel)});
};
$('painel-frames').onclick=function(){
 var btn=this;btn.disabled=true;reiniciarCiclo();
 var durMs=(state.dur||6)*1000/state.vel;
 for(var i=0;i<12;i++)(function(i){setTimeout(function(){
   drawFrame(epoch+durMs*i/12);
   cv.toBlob(b=>download(b,'painel-'+(state.preset||'classico')+'-frame-'+String(i+1).padStart(2,'0')+'.png'),'image/png');
   if(i===11){reiniciarCiclo();btn.disabled=false}
 },durMs*i/12)})(i);
};
window.__painelDraw=drawFrame;window.__painelReiniciar=reiniciarCiclo;window.__painelState=state;window.__painelPresets=PRESETS;
})();
