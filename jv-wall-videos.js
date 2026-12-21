'use strict';
// As prévias JPG são exibidas enquanto o vídeo carrega.
const videoWalls={
 'cidade-neon':['Cidade neon','landscape'],
 'fitas-de-luz':['Fitas de luz','landscape'],
 'serra-por-do-sol':['Serra ao pôr do sol','landscape']
};
function videoWallPath(id,ext){return 'assets/wall-motion/'+id+'.'+ext+'?v=4.1.0'}
let wallPlaybackRequest=0,wallPlaybackBound=false;
function wallStatus(message){
 document.querySelectorAll('.wall-status').forEach(el=>el.textContent=message);
}
function syncVideoWall(){
 const video=document.getElementById('wallVideo'),poster=document.getElementById('wallPoster'),back=document.getElementById('videoBackdrop');
 if(!video||!poster||!back)return false;
 const entry=Object.hasOwn(videoWalls,prefs.wall)?videoWalls[prefs.wall]:null,root=document.documentElement;
 const enabled=!!entry,portrait=enabled&&entry[1]==='portrait';
 root.dataset.videoWall=enabled?(portrait?'portrait':'landscape'):'none';
 back.hidden=!portrait;
 const playing=enabled&&prefs.wallMotion==='animated'&&motionEnabled()&&!document.hidden;
 const request=++wallPlaybackRequest;
 const showPoster=()=>{root.dataset.videoReady='false';video.hidden=true;poster.hidden=!enabled};
 const showVideo=()=>{if(playing&&request===wallPlaybackRequest){root.dataset.videoReady='true';video.hidden=false;poster.hidden=true}};
 if(!wallPlaybackBound){
  wallPlaybackBound=true;
  video.addEventListener('playing',()=>{
   if(Object.hasOwn(videoWalls,prefs.wall)&&prefs.wallMotion==='animated'&&!document.hidden&&motionEnabled()){
    root.dataset.videoReady='true';root.dataset.videoError='false';video.hidden=false;poster.hidden=true;wallStatus('Vídeo em reprodução.');
   }
  });
  video.addEventListener('error',()=>{
   root.dataset.videoReady='false';video.hidden=true;poster.hidden=!Object.hasOwn(videoWalls,prefs.wall);
   root.dataset.videoError='true';wallStatus('Falha ao carregar o vídeo. Tente reproduzir novamente.');
  });
  // Retoma a reprodução após interação se o navegador bloquear autoplay.
  const resume=()=>{if(root.dataset.videoReady!=='true'&&Object.hasOwn(videoWalls,prefs.wall)&&prefs.wallMotion==='animated'&&motionEnabled())syncVideoWall()};
  document.addEventListener('pointerdown',resume,{passive:true});
  document.addEventListener('keydown',resume);
 }
 if(enabled){
  const jpg=videoWallPath(prefs.wall,'jpg');
  if(poster.getAttribute('src')!==jpg)poster.src=jpg;
  back.style.backgroundImage='url("'+jpg+'")';
 }
 if(playing){
  const src=videoWallPath(prefs.wall,'mp4');
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=true;video.preload='auto';
  if(video.getAttribute('src')!==src){showPoster();video.src=src;video.load()}
  // Keep the element rendered during playback so desktop browsers can decode it.
  video.hidden=false;
  const attempt=video.play();
  if(attempt?.then)attempt.then(showVideo).catch(()=>{if(request===wallPlaybackRequest){showPoster();wallStatus('Reprodução pausada pelo navegador. Use Reproduzir novamente.')}});
  else if(video.readyState>=2)showVideo();
 }else{
  video.pause();showPoster();
  if(!enabled&&video.hasAttribute('src')){video.removeAttribute('src');video.load()}
 }
 return enabled;
}
function videoWallCards(){
 return '<div class="wall-cards video-wall-cards">'+Object.entries(videoWalls).map(([id,[name,shape]])=>'<button class="wall-card video-wall-card '+(prefs.wall===id?'selected':'')+'" data-wall="'+id+'" aria-pressed="'+(prefs.wall===id)+'"><img src="'+videoWallPath(id,'jpg')+'" alt="" loading="lazy"><b>'+name+'</b><small>'+(shape==='portrait'?'Vertical':'Horizontal')+'</small></button>').join('')+'</div>';
}
