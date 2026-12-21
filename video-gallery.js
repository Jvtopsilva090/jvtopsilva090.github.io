'use strict';
const gallery=document.getElementById('gallery');
for(const [id,[name,shape]] of Object.entries(videoWalls)){
 const card=document.createElement('article');card.className='card';
 const video=document.createElement('video');video.controls=true;video.playsInline=true;video.preload='none';
 video.poster=videoWallPath(id,'jpg');video.src=videoWallPath(id,'mp4');video.setAttribute('aria-label','Prévia de '+name);
 const body=document.createElement('div');body.className='body';
 const title=document.createElement('h2');title.textContent=name;
 const detail=document.createElement('small');detail.textContent=shape==='portrait'?'Vertical':'Horizontal';
 const link=document.createElement('a');link.className='download';link.href=videoWallPath(id,'mp4');link.download=id+'.mp4';link.textContent='Baixar vídeo';
 body.append(title,detail,document.createElement('br'),link);card.append(video,body);gallery.append(card);
 video.addEventListener('play',()=>{for(const other of gallery.querySelectorAll('video'))if(other!==video)other.pause()});
}
