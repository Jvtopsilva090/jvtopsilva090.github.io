'use strict';
// Aplicativos e atalhos adicionais do JV Desktop.
apps.music='Música';
apps.trash='Versões';
paths.music='<path d="M9 18V5l11-2v13M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>';
paths.trash='<path d="M6 3v12m0-7c0 5 12 3 12 9"/><circle cx="6" cy="3" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="19" r="2"/>';
function profileAge(date=new Date()){
 return date.getFullYear()-2004-(date.getMonth()===0&&date.getDate()<9?1:0);
}
const originalRenderApp=renderApp;
renderApp=function(id,w){
 if(id==='photos')return '<div class="app-content">'+eyebrow('Galeria')+'<h1>Fotos</h1><div class="hero-card">'+portrait('large')+'<div><h2>Retrato de perfil</h2><p>Enquadramento aproximado de João Vitor.</p></div></div><img class="focused-photo" src="assets/joao-vitor-portrait-v2.webp" alt="Retrato de João Vitor"></div>';
 if(id==='music')return '<div class="app-content music-app">'+eyebrow('YouTube Music')+'<h1>Música</h1><p>Player de música do JV Desktop.</p><div class="music-player"><div class="music-art">'+svg('music')+'</div><div><h2>Back In Black</h2><p>AC/DC · vídeo oficial</p><button class="action" data-music-play>▶ Reproduzir</button></div></div><div id="musicFrame"></div><form id="musicForm" class="music-form"><label for="musicUrl">Link de vídeo do YouTube</label><div><input class="field" id="musicUrl" type="url" placeholder="https://youtube.com/watch?v=…" required><button class="action" type="submit">Abrir</button></div></form><a class="action secondary" href="https://music.youtube.com/search?q=AC%2FDC%20Back%20In%20Black" target="_blank" rel="noopener noreferrer">Explorar YouTube Music ↗</a><p><small>O player depende da disponibilidade e das permissões de reprodução do YouTube.</small></p></div>';
 if(id==='trash')return '<div class="app-content">'+eyebrow('JV Desktop')+'<h1>Versões</h1><p>Histórico público de alterações do portfólio.</p><div id="versionList" role="status">Carregando histórico…</div><a class="action secondary" href="'+ghURL+'/jvtopsilva090.github.io/commits/main" target="_blank" rel="noopener noreferrer">Histórico no GitHub ↗</a></div>';
 const html=originalRenderApp(id,w);
 if(id==='finder'&&w.page==='about')return html.replace('<h1>João Vitor</h1>','<h1>João Vitor</h1><p class="hero-meta">'+profileAge()+' anos · Formado em ADS pela PUC Goiás</p>');
 return html;
};
const originalBindApp=bindApp;
bindApp=function(id,w){
 originalBindApp(id,w);
 if(id==='trash'){
  const list=$('versionList');
  ghGet('/repos/'+ghUser+'/jvtopsilva090.github.io/commits?per_page=12').then(items=>{
   if(!list?.isConnected)return;
   list.innerHTML=items.map(c=>'<article class="version-row"><b>'+escapeHTML(c.commit.message.split('\n')[0])+'</b><small>'+escapeHTML(c.sha.slice(0,7))+' · '+escapeHTML(new Date(c.commit.author.date).toLocaleDateString('pt-BR'))+'</small></article>').join('')||'Nenhuma versão encontrada.';
  }).catch(()=>{if(list?.isConnected)list.textContent='Não foi possível carregar o histórico. Tente o link do GitHub.'});
 }
 if(id==='music'){
  const root=w.el;
  const play=id=>{root.querySelector('#musicFrame').innerHTML='<iframe title="Player do YouTube" src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>'};
  root.querySelector('[data-music-play]').onclick=()=>play('pAgnJDJN4VA');
  root.querySelector('#musicForm').onsubmit=e=>{
   e.preventDefault();let id='';
   try{const u=new URL(root.querySelector('#musicUrl').value);
    if(['youtube.com','www.youtube.com','music.youtube.com'].includes(u.hostname))id=u.searchParams.get('v')||'';
    if(u.hostname==='youtu.be')id=u.pathname.slice(1);
   }catch{}
   if(/^[\w-]{11}$/.test(id))play(id);
   else root.querySelector('#musicFrame').textContent='Informe um link válido de vídeo do YouTube.';
  };
 }
};
document.addEventListener('keydown',e=>{
 if(active!=='calculator'||e.target.matches?.('input,textarea,select,[contenteditable]'))return;
 const map={'*':'×','/':'÷','-':'−','Enter':'=','Backspace':'⌫','Escape':'C',',':'.'};
 const k=map[e.key]||e.key;
 if(/^[0-9.+%=]$/.test(k)||['×','÷','−','⌫','C'].includes(k)){
  e.preventDefault();const w=wins.get('calculator');if(w)calcKey(k,w);
 }
});
