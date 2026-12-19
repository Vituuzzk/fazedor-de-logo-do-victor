// Painel LED / Loop animado — nome repetido outline/sólido, cores, logo final, export vídeo
(function(){
var cv=document.getElementById('painel-canvas'); if(!cv) return;
var ctx=cv.getContext('2d');
var $=function(id){return document.getElementById(id)};
var state={nome:'ÍCARO MIRANDA',logo:'IM',anim:'deslize',fundo:'preto',cor1:'#ffffff',cor2:'#f5c518',cor3:'#e91e63',formato:'16:9',dur:6,vel:1};
try{var s=JSON.parse(localStorage.getItem('painel-loop-v1')||'null'); if(s) Object.assign(state,s);}catch(e){}
function save(){try{localStorage.setItem('painel-loop-v1',JSON.stringify(state))}catch(e){}}
function dims(){return state.formato==='9:16'?[720,1280]:state.formato==='1:1'?[1080,1080]:[1280,720]}
function sync(){cv.width=dims()[0];cv.height=dims()[1];
 $('painel-nome').value=state.nome;$('painel-logo').value=state.logo;
 $('painel-cor1').value=state.cor1;$('painel-cor2').value=state.cor2;$('painel-cor3').value=state.cor3;
 document.querySelectorAll('[data-panim]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.panim===state.anim));
 document.querySelectorAll('[data-pfundo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pfundo===state.fundo));
 document.querySelectorAll('[data-pformato]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pformato===state.formato));
}
['nome','logo'].forEach(k=>$('painel-'+k).addEventListener('input',e=>{state[k]=e.target.value;save()}));
['cor1','cor2','cor3'].forEach(k=>$('painel-'+k).addEventListener('input',e=>{state[k]=e.target.value;save()}));
document.querySelectorAll('[data-panim]').forEach(b=>b.onclick=()=>{state.anim=b.dataset.panim;sync();save()});
document.querySelectorAll('[data-pfundo]').forEach(b=>b.onclick=()=>{state.fundo=b.dataset.pfundo;sync();save()});
document.querySelectorAll('[data-pformato]').forEach(b=>b.onclick=()=>{state.formato=b.dataset.pformato;sync();save()});
var cores=()=>[state.cor1,state.cor2,state.cor3];
function bg(t,W,H){var g;
 if(state.fundo==='gradiente'){g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#12002e');g.addColorStop(.5,'#3b0066');g.addColorStop(1,'#000');ctx.fillStyle=g}
 else if(state.fundo==='branco')ctx.fillStyle='#f4f4f4';
 else if(state.fundo==='cor'){g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,state.cor3);g.addColorStop(1,'#000');ctx.fillStyle=g}
 else ctx.fillStyle='#050505';
 ctx.fillRect(0,0,W,H);
 // grade LED sutil
 ctx.fillStyle='rgba(255,255,255,.045)';
 for(var x=0;x<W;x+=18)for(var y=0;y<H;y+=18)ctx.fillRect(x,y,2,2);
}
function ease(x){return 1-Math.pow(1-x,3)}
function draw(t){
 var W=cv.width,H=cv.height,ph=((t/1000*state.vel)%state.dur)/state.dur;
 bg(t,W,H);
 var nome=(state.nome||'ARTISTA').toUpperCase();
 var linhas=state.formato==='9:16'?7:5;
 var fs=Math.min(W/(nome.length*.62),H/(linhas*1.25));
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='900 '+fs+'px Anton, Arial Black, sans-serif';
 var fim=ph>0.82; // logo final
 for(var i=0;i<linhas;i++){
   var y=H*(i+0.5)/linhas, cor=cores()[i%3], solid=i%2===1;
   var off=0,scale=1,alpha=fim?Math.max(0,1-(ph-0.82)/0.08):1;
   var entrada=Math.min(1,Math.max(0,(ph*1.4-i*0.07)));
   if(state.anim==='deslize')off=(1-ease(entrada))*(i%2?W:-W)*0.7+Math.sin(t/900+i)*W*0.012;
   if(state.anim==='entrada')alpha*=ease(entrada);
   if(state.anim==='zoom')scale=0.6+0.4*ease(entrada)+Math.sin(t/600+i)*0.02;
   if(state.anim==='pulso')scale=1+Math.sin(t/280+i*0.8)*0.055;
   ctx.save();ctx.translate(W/2+off,y);ctx.scale(scale,scale);ctx.globalAlpha=alpha;
   if(solid){ctx.fillStyle=cor;ctx.fillText(nome,0,0)}
   else{ctx.strokeStyle=cor;ctx.lineWidth=Math.max(2,fs/28);ctx.strokeText(nome,0,0)}
   ctx.restore();
 }
 if(fim){var p=ease(Math.min(1,(ph-0.82)/0.1));
   ctx.save();ctx.translate(W/2,H/2);ctx.scale(p,p);ctx.globalAlpha=p;
   ctx.font='900 '+Math.min(W,H)*0.34+'px Anton, Arial Black, sans-serif';
   ctx.fillStyle=state.cor2;ctx.fillText(state.logo||'IM',0,-H*0.04);
   ctx.font='700 '+Math.min(W,H)*0.045+'px Arial, sans-serif';ctx.fillStyle=state.cor1;
   ctx.fillText(nome,0,H*0.16);ctx.restore();}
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
 // sequência de frames PNG (12) pra montar GIF onde quiser
 var n=0,btn=this;btn.disabled=true;
 var iv=setInterval(()=>{cv.toBlob(b=>download(b,'painel-frame-'+String(++n).padStart(2,'0')+'.png'),'image/png');
   if(n>=12){clearInterval(iv);btn.disabled=false}},state.dur*1000/12);
};
window.__painelDraw=draw;window.__painelState=state;
})();
