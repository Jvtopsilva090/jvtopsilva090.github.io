'use strict';
// Arquivos locais, sem áudio. As prévias também servem como papel estático.
const videoWalls={
 'astronauta':['Astronauta','portrait'],
 'querubim':['Querubim','portrait'],
 'estatua-dourada':['Estátua dourada','portrait'],
 'olho-rubro':['Olho rubro','portrait'],
 'olho-de-fogo':['Olho de fogo','portrait'],
 'horizonte-de-fogo':['Horizonte de fogo','portrait'],
 'metropole-neon':['Metrópole neon','landscape'],
 'aurora-lago':['Aurora no lago','landscape'],
 'fitas-violetas':['Fitas violetas','landscape'],
 'vale-amanhecer':['Vale ao amanhecer','landscape'],
 'cidade-futurista':['Cidade futurista','landscape']
};
function videoWallPath(id,ext){return 'assets/wall-motion/'+id+'.'+ext}
function syncVideoWall(){
 const video=document.getElementById('wallVideo'),poster=document.getElementById('wallPoster'),back=document.getElementById('videoBackdrop');
 if(!video||!poster||!back)return false;
 const entry=videoWalls[prefs.wall],root=document.documentElement;
 const enabled=!!entry,portrait=enabled&&entry[1]==='portrait';
 root.dataset.videoWall=enabled?(portrait?'portrait':'landscape'):'none';
 back.hidden=!portrait;
 poster.hidden=!enabled;
 const playing=enabled&&prefs.wallMotion==='animated'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.getElementById('lock')?.hidden&&!document.hidden;
 video.hidden=!playing;poster.hidden=!enabled||playing;
 if(enabled){
  const jpg=videoWallPath(prefs.wall,'jpg');
  if(poster.getAttribute('src')!==jpg)poster.src=jpg;
  back.style.backgroundImage='url("'+jpg+'")';
 }
 if(playing){
  const src=videoWallPath(prefs.wall,'mp4');
  if(video.getAttribute('src')!==src){video.src=src;video.load()}
  video.muted=true;
  const attempt=video.play();
  if(attempt?.catch)attempt.catch(()=>{if(video.getAttribute('src')===src){video.hidden=true;poster.hidden=false}});
 }else{
  video.pause();
  if(video.hasAttribute('src')){video.removeAttribute('src');video.load()}
 }
 return enabled;
}
function videoWallCards(){
 return '<details class="video-wall-group" '+(Object.hasOwn(videoWalls,prefs.wall)?'open':'')+'><summary>Vídeos enviados · '+Object.keys(videoWalls).length+' fundos</summary><div class="wall-cards">'+Object.entries(videoWalls).map(([id,[name,shape]])=>'<button class="wall-card video-wall-card '+(prefs.wall===id?'selected':'')+'" data-wall="'+id+'" aria-pressed="'+(prefs.wall===id)+'"><img src="'+videoWallPath(id,'jpg')+'" alt="" loading="lazy"><b>'+name+'</b><small>'+(shape==='portrait'?'Vertical':'Horizontal')+'</small></button>').join('')+'</div></details>';
}
