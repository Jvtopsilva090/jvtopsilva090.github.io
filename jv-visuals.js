'use strict';
// Efeitos locais. Nenhuma imagem ou preferência é enviada a serviços externos.
let wallpaperFrame=0,wallpaperStamp=0,castleCleanup=null;
const wallpaperEffects={
 'northern':'aurora','neon':'rain','valley':'mist','glass':'glass',
 city:'mist',aurora:'aurora',midnight:'glass',sunset:'mist'
};
function pauseWallpaperMotion(){cancelAnimationFrame(wallpaperFrame);wallpaperFrame=0;const video=document.getElementById('wallVideo');if(video)video.pause()}
function syncWallpaperMotion(){
 const videoActive=syncVideoWall();
 const canvas=document.getElementById('wallFX');
 if(!canvas)return;
 cancelAnimationFrame(wallpaperFrame);wallpaperFrame=0;
 const motion=prefs.wallMotion==='animated'&&motionEnabled();
 document.documentElement.dataset.motion=motion?'animated':'static';
 canvas.hidden=!motion||videoActive;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 if(!motion||videoActive)return;
 const resize=()=>{canvas.width=Math.max(1,Math.min(innerWidth,1600));canvas.height=Math.max(1,Math.round(canvas.width*innerHeight/innerWidth))};
 resize();
 const points=Array.from({length:85},(_,i)=>({
  x:((i*73+19)%997)/997,y:((i*137+61)%991)/991,
  speed:.4+((i*37)%100)/100,size:1+((i*13)%30)/10
 }));
 const effect=wallpaperEffects[prefs.wall]||'glass';
 function frame(t){
  if(document.hidden){wallpaperFrame=requestAnimationFrame(frame);return}
  if(t-wallpaperStamp<40){wallpaperFrame=requestAnimationFrame(frame);return}
  wallpaperStamp=t;
  const w=canvas.width,h=canvas.height,sec=t/1000;
  ctx.clearRect(0,0,w,h);
  if(effect==='rain'){
   ctx.strokeStyle='rgba(153,218,255,.36)';ctx.lineWidth=1;
   ctx.beginPath();for(const p of points){let y=((p.y+sec*.12*p.speed)%1)*h,x=p.x*w;ctx.moveTo(x,y);ctx.lineTo(x-4,y+13*p.speed)}ctx.stroke();
  }else if(effect==='aurora'||effect==='mist'){
   const isAurora=effect==='aurora';
   for(let i=0;i<3;i++){
    const x=w*(.2+i*.3+Math.sin(sec*.17+i)*.06),y=h*(isAurora ? .23 : .64)+Math.sin(sec*.23+i)*h*.025;
    const g=ctx.createRadialGradient(x,y,0,x,y,w*.32);
    g.addColorStop(0,isAurora?'rgba(81,255,203,.075)':'rgba(255,198,117,.065)');g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   }
   for(const p of points.slice(0,28)){
    const x=((p.x+sec*.003*p.speed)%1)*w,y=p.y*h*.72;
    ctx.fillStyle='rgba(220,249,255,'+(.12+.16*Math.sin(sec*.5+p.x*20))+')';
    ctx.beginPath();ctx.arc(x,y,p.size*.35,0,Math.PI*2);ctx.fill();
   }
  }else{
   for(const p of points.slice(0,22)){
    const alpha=Math.max(0,Math.sin(sec*.48+p.x*25))*.32;
    ctx.fillStyle='rgba(189,181,255,'+alpha+')';ctx.beginPath();
    ctx.arc(p.x*w,p.y*h,p.size*.55,0,Math.PI*2);ctx.fill();
   }
  }
  wallpaperFrame=requestAnimationFrame(frame);
 }
 wallpaperFrame=requestAnimationFrame(frame);
}
function coverImage(ctx,img,w,h){
 const ratio=Math.max(w/img.naturalWidth,h/img.naturalHeight);
 const iw=img.naturalWidth*ratio,ih=img.naturalHeight*ratio;
 ctx.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih);
}
// A mesma função desenha a cena e aparece no terminal da entrada.
function buildCastleFrame(ctx,pixel,w,h,p){
 const sky=ctx.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'#101d32');sky.addColorStop(1,'#30465d');
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 const cols=38,rows=23,tw=w/cols,th=h/rows;
 ctx.save();ctx.beginPath();
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const threshold=((rows-1-row)+((col*17+row*31)%23)/23*.85)/rows;
  if(p>=threshold)ctx.rect(Math.floor(col*tw),Math.floor(row*th),Math.ceil(tw)+1,Math.ceil(th)+1);
 }
 ctx.clip();ctx.imageSmoothingEnabled=false;ctx.drawImage(pixel,0,0,w,h);ctx.restore();
}
const castleSource=buildCastleFrame.toString();
let castleCharCount=-1;
function renderCastleCode(progress){
 const el=document.getElementById('castleCodeText'),label=document.getElementById('castleProgress');
 if(!el||!label)return;
 const p=Math.max(0,Math.min(1,progress)),n=Math.floor(castleSource.length*p);
 label.textContent=Math.round(p*100)+'%';
 if(n===castleCharCount)return;
 castleCharCount=n;
 const tokens=castleSource.slice(0,n).split(/(\b(?:function|const|let|for|if|new|return)\b|'[^'\n]*'?)/g);
 el.innerHTML=tokens.map((token,i)=>i%2?'<span class="'+(token.startsWith("'")?'code-string':'code-keyword')+'">'+escapeHTML(token)+'</span>':escapeHTML(token)).join('');
}
function playCastleBuild(lock,onReady){
 if(castleCleanup)castleCleanup();
 const canvas=document.getElementById('castleBuild');
 if(!canvas||!motionEnabled()){onReady();return}
 const ctx=canvas.getContext('2d');
 if(!ctx){onReady();return}
 let frame=0,cancelled=false,start=0,last=0,loaded=false;
 const img=new Image(),pixel=document.createElement('canvas'),pixelCtx=pixel.getContext('2d');
 function cleanup(){
  cancelled=true;cancelAnimationFrame(frame);window.removeEventListener('resize',prepare);canvas.style.opacity='';
  lock.classList.remove('building-pixels');ctx.clearRect(0,0,canvas.width,canvas.height);
 }
 castleCleanup=cleanup;
 function prepare(){
  canvas.width=Math.max(1,Math.min(innerWidth,1600));
  canvas.height=Math.max(1,Math.round(canvas.width*innerHeight/innerWidth));
  pixel.width=Math.max(48,Math.round(canvas.width/9));
  pixel.height=Math.max(32,Math.round(pixel.width*canvas.height/canvas.width));
  const w=pixel.width,h=pixel.height;
  // Cena pixelada local disponível mesmo antes de a imagem terminar de carregar.
  pixelCtx.fillStyle='#172c48';pixelCtx.fillRect(0,0,w,h);
  pixelCtx.fillStyle='#df9d75';pixelCtx.fillRect(0,h*.38,w,h*.34);
  pixelCtx.fillStyle='#33485c';pixelCtx.fillRect(0,h*.72,w,h*.28);
  pixelCtx.fillStyle='#29384d';
  pixelCtx.fillRect(w*.29,h*.49,w*.42,h*.26);
  for(const x of [.27,.42,.58,.73]){
   pixelCtx.fillRect(w*(x-.035),h*.34,w*.07,h*.41);
   for(let j=0;j<3;j++)pixelCtx.fillRect(w*(x-.04+j*.03),h*.30,w*.018,h*.06);
  }
  if(loaded)coverImage(pixelCtx,img,w,h);
 }
 img.onload=()=>{if(!cancelled){loaded=true;coverImage(pixelCtx,img,pixel.width,pixel.height)}};
 img.onerror=()=>{};
 prepare();window.addEventListener('resize',prepare);
 lock.classList.add('building-pixels');img.src='assets/castle-dawn.webp';
 function draw(t){
  if(cancelled)return;
  if(!start)start=t;
  const elapsed=Math.min(1,(t-start)/7200);
  // Pausas curtas entre fundação, paredes, torres e acabamento.
  const stages=[[0,0],[.22,.24],[.26,.24],[.49,.50],[.53,.50],[.75,.76],[.79,.76],[1,1]];
  let p=1;
  for(let i=1;i<stages.length;i++){
   const [t1,p1]=stages[i],[t0,p0]=stages[i-1];
   if(elapsed<=t1){p=p0+(p1-p0)*(elapsed-t0)/(t1-t0);break}
  }
  renderCastleCode(p);
  if(t-last>=32||p===1){
   last=t;
   const w=canvas.width,h=canvas.height,cols=38,rows=23,tw=w/cols,th=h/rows;
   buildCastleFrame(ctx,pixel,w,h,p);
   if(loaded&&p>.77){ctx.save();ctx.globalAlpha=Math.min(1,(p-.77)/.23);ctx.imageSmoothingEnabled=true;coverImage(ctx,img,w,h);ctx.restore()}
  }
  if(p<1)frame=requestAnimationFrame(draw);
  else{cleanup();lock.classList.add('castle-ready');onReady()}
 }
 frame=requestAnimationFrame(draw);
}
function stopCastleBuild(){
 if(castleCleanup){castleCleanup();castleCleanup=null}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){document.getElementById('wallVideo')?.pause();pauseWallpaperMotion()}else syncWallpaperMotion()});
window.addEventListener('resize',()=>{
 if(prefs.wallMotion==='animated')syncWallpaperMotion();
});

if(typeof matchMedia==='function')matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{
 if(prefs.motionMode==='system'){applyPrefs();syncWallpaperMotion()}
});
