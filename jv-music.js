'use strict';
// Biblioteca local e reprodução pelo player oficial do YouTube.
const musicCatalog=[
 {id:'pAgnJDJN4VA',title:'Back In Black',artist:'AC/DC'},
 {id:'v2AC41dglnM',title:'Thunderstruck',artist:'AC/DC'},
 {id:'8SbUC-UaAxE',title:'November Rain',artist:"Guns N’ Roses"},
 {id:'1w7OgIMMRc4',title:"Sweet Child O’ Mine",artist:"Guns N’ Roses"},
 {id:'o1tj2zJ2Wvg',title:'Welcome to the Jungle',artist:"Guns N’ Roses"},
 {id:'CD-E-LDc384',title:'Enter Sandman',artist:'Metallica'},
 {id:'fJ9rUzIMcZQ',title:'Bohemian Rhapsody',artist:'Queen'},
 {id:'HgzGwKwLmgM',title:"Don't Stop Me Now",artist:'Queen'}
];
const musicCollections=[
 {id:'guns',name:"Guns N’ Roses",description:'Clássicos do rock',artist:"Guns N’ Roses"},
 {id:'acdc',name:'AC/DC',description:'Guitarras e clássicos',artist:'AC/DC'},
 {id:'metallica',name:'Metallica',description:'Metal clássico',artist:'Metallica'},
 {id:'queen',name:'Queen',description:'Hinos do rock',artist:'Queen'},
 {id:'rock',name:'Rock essencial',description:'Uma seleção de todos os artistas'}
];
const musicConfig=window.JV_MUSIC_CONFIG||{};
function musicNormalize(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function musicCollectionTracks(id){
 const c=musicCollections.find(x=>x.id===id);
 return c?musicCatalog.filter(t=>!c.artist||t.artist===c.artist):[];
}
function musicDedup(list){
 const ids=new Set(),names=new Set();
 return list.filter(t=>{
  if(!t||!(/^[\w-]{11}$/).test(t.id)||ids.has(t.id))return false;
  const name=musicNormalize((t.artist||'')+' '+(t.title||''));
  if(names.has(name))return false;
  ids.add(t.id);names.add(name);return true;
 });
}
function musicVideoId(value){
 const v=String(value||'').trim();
 if(/^[\w-]{11}$/.test(v)&&/[0-9_-]/.test(v))return v;
 try{
  const u=new URL(v),host=u.hostname.toLowerCase();
  if(!['https:','http:'].includes(u.protocol))return '';
  let id='';
  if(host==='youtu.be')id=u.pathname.split('/')[1];
  else if(['youtube.com','www.youtube.com','music.youtube.com','m.youtube.com'].includes(host)){
   const parts=u.pathname.split('/');
   id=parts[1]==='shorts'||parts[1]==='embed'?parts[2]:u.searchParams.get('v');
  }
  return /^[\w-]{11}$/.test(id||'')?id:'';
 }catch{return ''}
}
const musicStorageKey='jv-music-library-v1';
function musicRead(){
 try{return JSON.parse(localStorage.getItem(musicStorageKey)||'{}')||{}}catch{return {}}
}
const musicSaved=musicRead();
const musicState={
 view:'home',favorites:Array.isArray(musicSaved.favorites)?musicSaved.favorites:[],
 library:Array.isArray(musicSaved.library)?musicSaved.library:[],
 recent:Array.isArray(musicSaved.recent)?musicSaved.recent:[],
 queue:[],current:null,player:null,ready:false,playing:false,shuffle:false,repeat:false,
 volume:Math.max(0,Math.min(100,Number.isFinite(musicSaved.volume)?musicSaved.volume:70)),
 results:[],query:'',searchSeq:0,interval:0,requested:false,playerPromise:null,token:'',accountPlaylists:[],accountTracks:[],authBusy:false,accountSeq:0,playlistNext:'',trackNext:'',accountId:'',accountTitle:''
};
function musicStoredTrack(t){return t?.apiData?{id:t.id,title:'Vídeo '+t.id,artist:'YouTube',apiData:true}:t}
function musicSave(){
 try{localStorage.setItem(musicStorageKey,JSON.stringify({favorites:musicState.favorites,library:musicState.library.map(musicStoredTrack),recent:musicState.recent.map(musicStoredTrack),volume:musicState.volume}))}catch{}
}
function musicUnique(list){return [...new Map(list.filter(x=>x&&/^[\w-]{11}$/.test(x.id)).map(x=>[x.id,x])).values()]}
function musicAll(){return musicDedup([...musicState.library,...musicCatalog])}
function musicArt(t){return 'https://i.ytimg.com/vi/'+t.id+'/mqdefault.jpg'}
function musicClock(n){
 if(!Number.isFinite(n)||n<0)return '0:00';
 return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
}
function musicIcon(name){
 const p={
  play:'<path d="m8 5 11 7-11 7z" fill="currentColor"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  next:'<path d="m5 5 11 7-11 7zM19 5v14"/>',
  prev:'<path d="m19 5-11 7 11 7zM5 5v14"/>',
  heart:'<path d="M20 8c0 5-8 11-8 11S4 13 4 8a4 4 0 0 1 8-1 4 4 0 0 1 8 1z"/>',
  queue:'<path d="M3 6h13M3 12h13M3 18h8m7-6v8m-4-4h8"/>',
  shuffle:'<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 4-3 6-6s4-6 6-6h3m-4-4 4 4-4 4"/>',
  repeat:'<path d="M4 8h14l-3-3m3 3-3 3M20 16H6l3 3m-3-3 3-3"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>'
 };
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(p[name]||'')+'</svg>';
}
function musicButton(action,label,icon,extra=''){
 return '<button type="button" class="jm-icon '+extra+'" data-jm-action="'+action+'" aria-label="'+escapeHTML(label)+'" title="'+escapeHTML(label)+'">'+musicIcon(icon)+'</button>';
}
function musicRows(list,empty){
 return list.length?'<div class="jm-tracks">'+list.map(t=>
  '<article class="jm-track '+(musicState.current?.id===t.id?'current':'')+'">'+
  '<button class="jm-track-main" data-jm-play="'+t.id+'"><img loading="lazy" src="'+musicArt(t)+'" alt=""><span><b>'+escapeHTML(t.title)+'</b><small>'+escapeHTML(t.artist||'YouTube')+'</small></span></button>'+
  '<button class="jm-icon '+(musicState.favorites.includes(t.id)?'active':'')+'" data-jm-fav="'+t.id+'" aria-label="Alternar favorito" title="Favorito">'+musicIcon('heart')+'</button>'+
  '<button class="jm-icon" data-jm-queue="'+t.id+'" aria-label="Adicionar à fila" title="Adicionar à fila">'+musicIcon('queue')+'</button></article>'
 ).join('')+'</div>':'<p class="jm-empty">'+escapeHTML(empty)+'</p>';
}
function musicView(){
 const s=musicState;
 if(s.view==='collections')return '<h2>Playlists</h2><p>Seleções organizadas por artista.</p><div class="jm-collections">'+musicCollections.map(c=>{
  const tracks=musicCollectionTracks(c.id);
  return '<button class="jm-collection" data-jm-collection="'+c.id+'"><img loading="lazy" alt="" src="'+musicArt(tracks[0])+'"><b>'+escapeHTML(c.name)+'</b><small>'+tracks.length+' faixas · '+escapeHTML(c.description)+'</small></button>';
 }).join('')+'</div>';
 if(s.view.startsWith('collection:')){
  const id=s.view.slice(11),c=musicCollections.find(x=>x.id===id),tracks=musicCollectionTracks(id);
  if(!c)return '';
  return '<button class="action secondary" data-jm-view="collections">← Playlists</button><h2>'+escapeHTML(c.name)+'</h2><p>'+escapeHTML(c.description)+'</p><button class="action" data-jm-play-all="'+id+'">▶ Tocar playlist</button>'+musicRows(tracks,'Playlist vazia.');
 }
 if(s.view==='account'){
  const auth=window.JVMusicAuth?.state;
  return '<h2>Conta YouTube</h2><p>Entre com Google para consultar suas playlists com acesso somente de leitura.</p>'+
   (auth?.user?'<p>Conectado como '+escapeHTML(auth.user.email||'usuário')+'</p><button class="action secondary" data-jm-action="sign-out">Sair</button>':
    '<button class="action" data-jm-action="sign-in" '+(!auth?.ready||s.authBusy?'disabled':'')+'>Conectar com Google</button>')+
   (auth?.error?'<p>'+escapeHTML(auth.error)+'</p>':'')+
   (auth?.user?(auth.providerToken?'<h3>Suas playlists</h3><div class="jm-tracks">'+s.accountPlaylists.map(p=>'<button class="jm-account-list" data-jm-account-list="'+escapeHTML(p.id)+'">'+escapeHTML(p.title)+'</button>').join('')+'</div>'+
    (s.playlistNext?'<button class="action secondary" data-jm-action="more-playlists">Mais playlists</button>':''):
    '<p>A autorização do YouTube precisa ser renovada nesta aba.</p><button class="action" data-jm-action="sign-in">Reconectar YouTube</button>'):'');
 }
 if(s.view==='account-tracks')return '<button class="action secondary" data-jm-view="account">← Suas playlists</button><h2>'+escapeHTML(s.accountTitle||'Playlist')+'</h2>'+musicRows(s.accountTracks,'Nenhuma faixa disponível.')+
  (s.trackNext?'<button class="action secondary" data-jm-action="more-tracks">Mais faixas</button>':'');
 if(s.view==='library')return '<h2>Minha biblioteca</h2><p>Favoritos e links salvos neste navegador.</p><h3>Salvas</h3>'+musicRows(musicDedup([...s.library,...musicAll().filter(t=>s.favorites.includes(t.id))]),'Sua biblioteca está vazia.')+'<div class="jm-section-head"><h3>Ouvidas recentemente</h3><button data-jm-action="clear-recent">Limpar histórico</button></div>'+musicRows(musicDedup(s.recent),'Nenhuma música recente.');
 if(s.view==='queue')return '<h2>Próximas músicas</h2>'+musicRows(s.queue,'A fila está vazia.');
 if(s.view==='search')return '<h2>Resultados</h2><p>'+escapeHTML(s.query)+'</p>'+musicRows(s.results,'Nenhum resultado na biblioteca. Cole um link ou pesquise no YouTube Music.')+
 '<p><a href="https://music.youtube.com/search?q='+encodeURIComponent(s.query)+'" target="_blank" rel="noopener noreferrer">Pesquisar no YouTube Music ↗</a></p>';
 return '<div class="jm-hero"><span>JV MUSIC</span><h2>Ouça sua seleção</h2><p>Explore a biblioteca ou conecte sua conta Google para buscar no YouTube.</p><button class="action" data-jm-play="'+musicCatalog[0].id+'">▶ Tocar seleção</button></div><div class="jm-section-head"><h3>Seleção inicial</h3><button data-jm-view="collections">Ver playlists →</button></div>'+musicRows(musicCatalog,'');
}
function musicShell(){
 return '<div class="jm-app"><header class="jm-head"><div class="jm-brand">'+svg('music')+'<span>JV Music</span></div>'+
 '<form id="jmSearchForm" class="jm-search">'+musicIcon('search')+'<input id="jmSearch" aria-label="Buscar música ou colar link" placeholder="Buscar música ou colar link" required><button type="submit">Buscar</button></form></header>'+
 '<nav class="jm-nav" aria-label="Música">'+[['home','Início'],['library','Biblioteca'],['collections','Playlists'],['queue','Fila'],['account','Conta YouTube']].map(([id,label])=>'<button data-jm-view="'+id+'" class="'+(musicState.view===id?'selected':'')+'">'+label+'</button>').join('')+'</nav>'+
 '<div class="jm-content"><section id="jmView">'+musicView()+'</section><aside class="jm-now"><div class="jm-stage" id="jmStage"><div id="jmPlayerHost" class="jm-placeholder">'+svg('music')+'<span>Selecione uma música</span></div></div>'+
 '<div class="jm-now-title"><b id="jmTitle">Nada tocando</b><small id="jmArtist">JV Music</small></div>'+
 '<div class="jm-progress"><input id="jmSeek" type="range" min="0" max="100" value="0" aria-label="Posição da música"><div><span id="jmElapsed">0:00</span><span id="jmDuration">0:00</span></div></div>'+
 '<div class="jm-controls">'+musicButton('shuffle','Aleatório','shuffle')+musicButton('prev','Anterior','prev')+musicButton('toggle','Reproduzir ou pausar','play','primary')+musicButton('next','Próxima','next')+musicButton('repeat','Repetir','repeat')+'</div>'+
 '<label class="jm-volume">Volume <input id="jmVolume" type="range" min="0" max="100" value="'+musicState.volume+'"></label>'+
 '<p id="jmStatus" role="status">Reprodução pelo YouTube.</p><a id="jmExternal" target="_blank" rel="noopener noreferrer" hidden>Abrir no YouTube ↗</a></aside></div><footer class="jm-legal"><a href="jv-music.html" target="_blank" rel="noopener">Sobre JV Music</a> · <a href="privacidade.html" target="_blank" rel="noopener">Privacidade</a> · <a href="termos.html" target="_blank" rel="noopener">Termos</a></footer></div>';
}
function musicRoot(){return document.querySelector('.jm-app')}
function musicStatus(msg){const el=document.getElementById('jmStatus');if(el)el.textContent=msg}
function musicRefresh(){
 const root=musicRoot();if(!root)return;
 root.querySelector('#jmView').innerHTML=musicView();
 root.querySelectorAll('[data-jm-view]').forEach(b=>b.classList.toggle('selected',b.dataset.jmView===musicState.view));
 const s=musicState,t=s.current;
 root.querySelector('#jmTitle').textContent=t?.title||'Nada tocando';
 root.querySelector('#jmArtist').textContent=t?.artist||'JV Music';
 const toggle=root.querySelector('[data-jm-action="toggle"]');
 toggle.innerHTML=musicIcon(s.playing?'pause':'play');
 toggle.setAttribute('aria-label',s.playing?'Pausar':'Reproduzir');
 for(const k of ['shuffle','repeat'])root.querySelector('[data-jm-action="'+k+'"]').classList.toggle('active',s[k]);
 const link=root.querySelector('#jmExternal');link.hidden=!t;if(t)link.href='https://www.youtube.com/watch?v='+t.id;
}
function musicTick(){
 const s=musicState,p=s.player;if(!s.ready||!p)return;
 try{
  const duration=p.getDuration()||0,time=p.getCurrentTime()||0,seek=document.getElementById('jmSeek');
  if(!seek)return;
  seek.max=String(Math.max(1,duration));
  if(document.activeElement!==seek)seek.value=String(time);
  document.getElementById('jmElapsed').textContent=musicClock(time);
  document.getElementById('jmDuration').textContent=musicClock(duration);
 }catch{}
}
let musicApiPromise;
function musicApi(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 if(musicApiPromise)return musicApiPromise;
 musicApiPromise=new Promise((resolve,reject)=>{
  const previous=window.onYouTubeIframeAPIReady;
  const timer=setTimeout(()=>{musicApiPromise=null;reject(Error('Tempo de carregamento esgotado.'))},15000);
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);if(typeof previous==='function')previous();resolve(window.YT)};
  const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';
  script.onerror=()=>{clearTimeout(timer);script.remove();musicApiPromise=null;reject(Error('Não foi possível carregar o player.'))};
  document.head.appendChild(script);
 });
 return musicApiPromise;
}
function musicNext(direction=1){
 const s=musicState,list=s.queue.length?s.queue:musicAll();if(!list.length)return;
 let i=list.findIndex(t=>t.id===s.current?.id);
 if(s.shuffle&&list.length>1){do{i=Math.floor(Math.random()*list.length)}while(list[i].id===s.current?.id)}
 else i=(i+direction+list.length)%list.length;
 musicPlay(list[i<0?0:i],false);
}
function musicPlay(track,replaceQueue=true){
 if(!track)return;
 const s=musicState;s.current=track;s.requested=true;
 if(!track.sessionOnly){s.recent=musicDedup([track,...s.recent]).slice(0,30);musicSave();}
 if(replaceQueue){const list=s.view.startsWith('collection:')?musicCollectionTracks(s.view.slice(11)):s.view==='account-tracks'?s.accountTracks:s.view==='search'?s.results:s.view==='library'?musicDedup([...s.library,...musicAll().filter(t=>s.favorites.includes(t.id))]):musicAll();s.queue=musicDedup([track,...list])}
 musicRefresh();
 if(s.ready&&s.player){s.player.loadVideoById(track.id);return}
 if(s.player||s.playerPromise)return;
 musicStatus('Carregando player do YouTube…');
 s.playerPromise=musicApi().then(YT=>{
  const host=document.getElementById('jmPlayerHost');
  if(!host||!s.current||!s.requested)return;
  host.className='';
  const initialId=s.current.id;
  s.player=new YT.Player(host,{width:'100%',height:'200',videoId:initialId,
   playerVars:{playsinline:1,controls:1,origin:location.origin},
   events:{
    onReady:e=>{s.ready=true;e.target.setVolume(s.volume);if(s.requested){if(s.current?.id!==initialId)e.target.loadVideoById(s.current.id);else e.target.playVideo();}clearInterval(s.interval);s.interval=setInterval(musicTick,500);musicStatus('Player conectado ao YouTube.');},
    onStateChange:e=>{
     s.playing=e.data===YT.PlayerState.PLAYING;
     if(e.data===YT.PlayerState.ENDED){if(s.repeat)e.target.seekTo(0,true);else musicNext(1)}
     if(s.playing)musicStatus('Reproduzindo.');
     musicRefresh();
    },
    onError:()=>{s.playing=false;musicStatus('Este vídeo não está disponível para reprodução incorporada. Use o link do YouTube.');musicRefresh()},
    onAutoplayBlocked:()=>{musicStatus('Pressione reproduzir no player do YouTube.')}
   }
  });
 }).catch(e=>{musicStatus(e.message);}).finally(()=>{s.playerPromise=null});
}
function musicClose(){
 const s=musicState;clearInterval(s.interval);
 if(s.player){try{s.player.destroy()}catch{}}
 s.player=null;s.ready=false;s.playing=false;s.requested=false;s.playerPromise=null;s.current=null;
}
// Personal playlists require a Google OAuth token. Public search uses the server key.
async function musicGoogleRequest(path,params){
 const token=window.JVMusicAuth?.state.providerToken;
 if(!token)throw Error('Reconecte o YouTube para consultar suas playlists.');
 let response;
 try{response=await fetch('https://www.googleapis.com/youtube/v3/'+path+'?'+new URLSearchParams(params),{
  headers:{Authorization:'Bearer '+token},cache:'no-store'
 });}catch{throw Error('Não foi possível acessar o YouTube.');}
 if(response.status===401){
  if(window.JVMusicAuth?.state.providerToken===token)window.JVMusicAuth.state.providerToken='';
  musicClearAccount();musicRefresh();
  throw Error('Autorização do YouTube expirada. Reconecte a conta.');
 }
 if(!response.ok)throw Error(response.status===403?'Acesso ao YouTube negado ou cota esgotada.':'YouTube indisponível. Tente novamente.');
 return response.json();
}
let musicHydrating=false;
async function musicHydrate(){
 if(musicHydrating||!window.JVMusicAuth?.state.user)return;
 const tracks=[...musicState.library,...musicState.recent].filter(t=>t?.apiData&&t.title==='Vídeo '+t.id);
 const ids=[...new Set(tracks.map(t=>t.id))].filter(id=>/^[A-Za-z0-9_-]{11}$/.test(id));
 if(!ids.length)return;
 musicHydrating=true;
 try{
  const items=await window.JVMusicAuth.videos(ids.slice(0,50));
  const byId=new Map(items.map(t=>[t.id,t]));
  for(const t of tracks){const fresh=byId.get(t.id);if(fresh)Object.assign(t,fresh);}
  if(musicState.view==='library')musicRefresh();
 }catch{/* Saved video IDs remain usable when the service is unavailable. */}
 finally{musicHydrating=false;}
}
async function musicSearch(q){
 const s=musicState,id=musicVideoId(q),seq=++s.searchSeq;
 if(id){
  const found=musicAll().find(t=>t.id===id)||{id,title:'Vídeo '+id,artist:'YouTube'};
  s.library=musicDedup([found,...s.library]);musicSave();s.results=[found];s.query=q;s.view='search';musicRefresh();return;
 }
 s.query=q;s.view='search';const words=musicNormalize(q).split(' ').filter(Boolean);
 s.results=musicAll().filter(t=>words.every(w=>musicNormalize(t.title+' '+t.artist).includes(w)));musicRefresh();
 if(!window.JVMusicAuth?.state.user){musicStatus('Busca local. Entre com Google para pesquisar online.');return;}
 musicStatus('Buscando músicas no YouTube…');
 try{
  const items=await window.JVMusicAuth.search(q);
  if(seq!==s.searchSeq||s.view!=='search')return;
  s.results=musicDedup(items.filter(t=>t&&typeof t.title==='string').map(t=>({...t,apiData:true})));
  musicRefresh();musicStatus(s.results.length?'Resultados carregados.':'Nenhum resultado encontrado.');
 }catch(e){if(seq===s.searchSeq)musicStatus(e.message||'Busca indisponível.');}
}
async function musicSignIn(){
 const s=musicState;if(s.authBusy)return;
 s.authBusy=true;musicRefresh();
 try{await window.JVMusicAuth.signIn();}catch(e){musicStatus(e.message);}
 finally{s.authBusy=false;musicRefresh();}
}
async function musicPlaylists(more=false){
 const s=musicState,token=window.JVMusicAuth?.state.providerToken,seq=++s.accountSeq;
 if(!token)return;
 musicStatus('Carregando playlists…');
 try{
  const params={part:'snippet',mine:'true',maxResults:'50'};
  if(more&&s.playlistNext)params.pageToken=s.playlistNext;
  const data=await musicGoogleRequest('playlists',params);
  if(seq!==s.accountSeq||window.JVMusicAuth?.state.providerToken!==token)return;
  const lists=(data.items||[]).filter(p=>/^[\w-]+$/.test(p.id||'')).map(p=>({id:p.id,title:p.snippet?.title||'Playlist'}));
  s.accountPlaylists=more?[...s.accountPlaylists,...lists]:lists;
  s.playlistNext=data.nextPageToken||'';musicRefresh();musicStatus('Playlists carregadas.');
 }catch(e){if(seq===s.accountSeq){musicRefresh();musicStatus(e.message);}}
}
async function musicAccountList(id,more=false){
 const s=musicState,token=window.JVMusicAuth?.state.providerToken;
 if(!token||!s.accountPlaylists.some(p=>p.id===id))return;
 const seq=++s.accountSeq;musicStatus('Carregando playlist…');
 try{
  const params={part:'snippet,contentDetails',playlistId:id,maxResults:'50'};
  if(more&&s.trackNext)params.pageToken=s.trackNext;
  const data=await musicGoogleRequest('playlistItems',params);
  if(seq!==s.accountSeq||window.JVMusicAuth?.state.providerToken!==token)return;
  s.accountId=id;s.accountTitle=s.accountPlaylists.find(p=>p.id===id)?.title;
  const tracks=(data.items||[]).map(p=>({id:p.contentDetails?.videoId,title:p.snippet?.title||'Vídeo',artist:p.snippet?.videoOwnerChannelTitle||'YouTube',sessionOnly:true}));
  s.accountTracks=musicDedup(more?[...s.accountTracks,...tracks]:tracks);
  s.trackNext=data.nextPageToken||'';s.view='account-tracks';musicRefresh();musicStatus('Playlist carregada.');
 }catch(e){if(seq===s.accountSeq){musicRefresh();musicStatus(e.message);}}
}
function musicClearAccount(){
 const s=musicState;++s.accountSeq;++s.searchSeq;
 s.accountPlaylists=[];s.accountTracks=[];s.accountTitle='';s.accountId='';s.playlistNext='';s.trackNext='';
 s.queue=s.queue.filter(t=>!t.sessionOnly);
 if(s.current?.sessionOnly){
  musicClose();const stage=document.getElementById('jmStage');
  if(stage)stage.innerHTML='<div id="jmPlayerHost" class="jm-placeholder">'+svg('music')+'<span>Selecione uma música</span></div>';
 }
 if(s.view==='account-tracks')s.view='account';
}
window.addEventListener?.('jv-music-auth',()=>{
 const auth=window.JVMusicAuth.state;
 if(!auth.user||(!auth.providerToken&&musicState.accountPlaylists.length))musicClearAccount();
 if(auth.user&&auth.providerToken){
  try{if(sessionStorage.getItem('jv-music-oauth-return')){
   sessionStorage.removeItem('jv-music-oauth-return');
   if(typeof openWin==='function'){openWin('music');musicState.view='account';}
  }}catch{}
  if(musicState.view==='account'&&!musicState.accountPlaylists.length)musicPlaylists();
 }
 musicRefresh();
});
const musicPreviousRender=renderApp,musicPreviousBind=bindApp,musicPreviousClose=closeWin;
renderApp=function(id,w){return id==='music'?musicShell():musicPreviousRender(id,w)};
bindApp=function(id,w){if(id!=='music')return musicPreviousBind(id,w)};
closeWin=function(id){if(id==='music')musicClose();return musicPreviousClose(id)};
document.addEventListener('submit',e=>{
 if(e.target.id==='jmSearchForm'){e.preventDefault();const q=document.getElementById('jmSearch').value.trim();if(q)musicSearch(q)}

});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-jm-view],[data-jm-play],[data-jm-fav],[data-jm-queue],[data-jm-action],[data-jm-collection],[data-jm-play-all],[data-jm-account-list]');if(!b||!b.closest('.jm-app'))return;
 const s=musicState,all=musicUnique([...s.results,...s.queue,...s.accountTracks,...musicAll(),...(s.current?[s.current]:[])]);
 const find=id=>all.find(t=>t.id===id);
 if(b.dataset.jmCollection){s.view='collection:'+b.dataset.jmCollection;musicRefresh();return}
 if(b.dataset.jmPlayAll){const tracks=musicCollectionTracks(b.dataset.jmPlayAll);if(tracks.length)musicPlay(tracks[0]);return}
 if(b.dataset.jmAccountList){musicAccountList(b.dataset.jmAccountList);return}
 if(b.dataset.jmView){
  s.view=b.dataset.jmView;musicRefresh();
  if(s.view==='account'&&window.JVMusicAuth?.state.providerToken&&!s.accountPlaylists.length)musicPlaylists();
  if(s.view==='library')musicHydrate();
  return
 }
 if(b.dataset.jmPlay){musicPlay(find(b.dataset.jmPlay));return}
 if(b.dataset.jmFav){
  const id=b.dataset.jmFav,t=find(id);
  if(t?.sessionOnly){musicStatus('Faixas da conta ficam disponíveis apenas nesta sessão.');return}
  if(s.favorites.includes(id))s.favorites=s.favorites.filter(x=>x!==id);
  else{s.favorites.push(id);if(t)s.library=musicUnique([t,...s.library])}
  musicSave();musicRefresh();return
 }
 if(b.dataset.jmQueue){const t=find(b.dataset.jmQueue);if(t){s.queue.push(t);musicStatus('Adicionada à fila.')}return}
 switch(b.dataset.jmAction){
  case 'toggle':if(s.ready&&s.player){if(s.playing)s.player.pauseVideo();else s.player.playVideo()}else musicPlay(s.current||musicCatalog[0]);break;
  case 'next':musicNext(1);break;
  case 'prev':if(s.ready&&s.player?.getCurrentTime()>3)s.player.seekTo(0,true);else musicNext(-1);break;
  case 'shuffle':s.shuffle=!s.shuffle;musicRefresh();break;
  case 'repeat':s.repeat=!s.repeat;musicRefresh();break;
  case 'clear-recent':s.recent=[];musicSave();musicRefresh();break;
  case 'sign-in':musicSignIn();break;
  case 'more-playlists':musicPlaylists(true);break;
  case 'more-tracks':musicAccountList(s.accountId,true);break;
  case 'sign-out':
   window.JVMusicAuth.signOut().then(()=>{musicClearAccount();musicStatus('Conta desconectada.');musicRefresh();}).catch(e=>musicStatus(e.message));break;
 }
});
document.addEventListener('input',e=>{
 const s=musicState;
 if(e.target.id==='jmVolume'){s.volume=+e.target.value;if(s.ready)s.player.setVolume(s.volume);musicSave()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='jmSeek'&&musicState.ready)musicState.player.seekTo(+e.target.value,true);
});
