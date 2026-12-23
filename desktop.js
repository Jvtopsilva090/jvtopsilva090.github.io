'use strict';
const $=id=>document.getElementById(id);
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 linkedin:'<path d="M5 9v11M5 5h.01M10 20V9m0 5q0-5 5-5t5 5v6"/>',instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',notifications:'<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 20h4"/>',
 finder:'<path d="M3 5h7l2 3h9v12H3z"/>',
 launchpad:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 browser:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>',
 github:'<path d="M8 19c-5 1-5-3-7-3m15 6v-4q0-2-2-3c5 0 7-3 7-7q0-2-2-4l-1-3-4 2q-2-1-5 0L5 1 4 5Q2 7 2 9c0 4 3 6 7 6q-2 1-2 4v3"/>',
 terminal:'<path d="m3 6 7 6-7 6m10 0h8"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 7 9-7"/>',
 notes:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 8h16M8 12h8m-8 4h6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
 calculator:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M8 6h8m-8 5h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2"/>',
 settings:'<circle cx="12" cy="12" r="4"/><path d="m9 2 1 3h4l1-3 4 3-1 3 3 2v4l-3 2 1 3-4 3-1-3h-4l-1 3-4-3 1-3-3-2v-4l3-2-1-3z"/>',
 documents:'<path d="M5 2h10l5 5v15H5zM14 2v6h6M8 13h9m-9 4h9"/>',
 award:'<circle cx="12" cy="8" r="6"/><path d="m8 13-2 9 6-3 6 3-2-9"/>',
 projects:'<path d="M3 6h7l2 3h9v11H3zM3 6V4h7l2 2h7v3"/>',
 photos:'<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 18 6-6 4 4 4-6 5 8"/>',
 code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-16-4 20"/>',
 assistant:'<rect x="3" y="7" width="18" height="14" rx="4"/><path d="M12 7V3m-5 11h1m8 0h1m-8 4h6"/>',
 trash:'<path d="M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
 bell:'<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 20h4"/>',
 controls:'<path d="M3 6h12m4 0h2M3 12h3m4 0h11M3 18h12m4 0h2"/><circle cx="17" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'
};
const svg=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[id]||paths.finder)+'</svg>';
const apps={
 finder:'Finder',launchpad:'Aplicativos',browser:'Safari',github:'GitHub',terminal:'Terminal',mail:'Mail',notes:'Notas',calendar:'Calendário',clock:'Relógio',calculator:'Calculadora',settings:'Ajustes',documents:'Documentos',award:'Certificados',photos:'Fotos',code:'Código aberto',assistant:'Assistente JV',trash:'Lixo',linkedin:'LinkedIn',instagram:'Instagram',notifications:'Notificações'
};
const icon=id=>'<span class="app-icon ic-'+id+'">'+svg(id)+'</span>';
const portrait=(size='')=>'<span class="portrait '+size+'"><img src="assets/joao-vitor-portrait-v2.webp?v=3.4.0" alt="" onerror="this.remove()"></span>';
const stateKey='jv-desktop-v2';
let prefs={theme:'light',wall:'cidade-neon',brightness:100,volume:35,clockStyle:'analog',menuSeconds:false,portrait:'focused',wallMotion:'animated',motionMode:'full'},wins=new Map(),active=null,z=20,restoring=false,bootTimer;
function readState(){try{return JSON.parse(localStorage.getItem(stateKey)||'null')}catch{return null}}
function save(){
 if(restoring)return;
 try{if(wins.has('mail'))localStorage.setItem('jv-mail-data',JSON.stringify(wins.get('mail').data))}catch{}
 const list=[...wins].map(([id,w])=>({id,page:w.page,hidden:w.el.hidden,left:w.el.style.left,top:w.el.style.top,width:w.el.style.width,height:w.el.style.height,max:w.el.classList.contains('maximized'),data:w.data,history:w.history,hi:w.hi,scroll:w.scroll||0,innerScroll:w.innerScroll||0,z:+w.el.style.zIndex}));
 try{localStorage.setItem(stateKey,JSON.stringify({layoutVersion:2,prefs,windows:list,active}))}catch{}
}
function motionEnabled(){
 return prefs.motionMode==='full'||(prefs.motionMode!=='reduced'&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function applyPrefs(){
 const r=document.documentElement;r.dataset.uiMotion=motionEnabled()?'full':'reduce';r.dataset.theme=prefs.theme;r.dataset.wall=(Object.hasOwn(walls,prefs.wall)||Object.hasOwn(videoWalls,prefs.wall))?prefs.wall:'city';r.dataset.portrait=prefs.portrait==='focused'?'focused':'original';r.style.setProperty('--brightness',Math.max(.55,prefs.brightness/100));
 if(Object.hasOwn(videoWalls,prefs.wall))r.style.setProperty('--wall','url("'+videoWallPath(prefs.wall,'jpg')+'")');else r.style.removeProperty('--wall');
}
function setPref(key,value){prefs[key]=value;applyPrefs();if(key==='wall'||key==='wallMotion'||key==='motionMode')syncWallpaperMotion();save()}
function toast(title,message){
 const el=document.createElement('div');el.className='toast';el.innerHTML='<b>'+escapeHTML(title)+'</b>'+escapeHTML(message);$('toastStack').append(el);setTimeout(()=>{el.classList.add('leaving');setTimeout(()=>el.remove(),250)},2800);
}
function chime(){
 if(!prefs.volume)return;
 try{const ctx=new (window.AudioContext||window.webkitAudioContext)(),o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=740;g.gain.setValueAtTime(prefs.volume/100*.10,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.22);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.23);o.onended=()=>ctx.close()}catch{}
}
function dock(){
 const ids=['finder','launchpad','browser','terminal','mail','music','settings','github'];
 $('dock').innerHTML=ids.map(id=>'<button data-open="'+id+'" title="'+apps[id]+'" aria-label="'+apps[id]+'">'+icon(id)+'</button>').join('');
 const bar=$('dock');
 bar.onpointermove=e=>{
  if(e.pointerType==='touch')return;
  bar.querySelectorAll('button').forEach(b=>{
   const rect=b.getBoundingClientRect(),distance=Math.abs(e.clientX-(rect.left+rect.width/2));
   b.style.setProperty('--magnify',String(1+Math.max(0,1-distance/92)*.36));
  });
 };
 bar.onpointerleave=()=>bar.querySelectorAll('button').forEach(b=>b.style.removeProperty('--magnify'));
 updateDock();
}
function updateDock(){document.querySelectorAll('#dock [data-open]').forEach(b=>b.classList.toggle('running',wins.has(b.dataset.open)))}
function focusWin(id,doSave=true){
 const w=wins.get(id);if(!w)return;
 w.el.hidden=false;w.el.style.zIndex=++z;active=id;$('activeApp').textContent=apps[id];
 wins.forEach((v,k)=>v.el.classList.toggle('inactive',k!==id));if(doSave)save();
}
function nextActive(){
 const list=[...wins].filter(([,w])=>!w.el.hidden).sort((a,b)=>+b[1].el.style.zIndex- +a[1].el.style.zIndex);
 if(list.length)focusWin(list[0][0],false);else{active=null;$('activeApp').textContent='Finder'}save();
}
function closeWin(id){const w=wins.get(id);if(!w)return;w.el.remove();wins.delete(id);updateDock();nextActive()}
function minimizeWin(id){const w=wins.get(id);if(w){w.el.hidden=true;nextActive()}}
function renderWin(id){
 const w=wins.get(id);if(!w)return;const body=w.el.querySelector('.window-body');
 body.innerHTML=renderApp(id,w);bindApp(id,w);
 const inner=body.querySelector('.content');
 body.scrollTop=w.scroll||0;if(inner)inner.scrollTop=w.innerScroll||0;
 body.onscroll=()=>{w.scroll=body.scrollTop;save()};
 if(inner)inner.onscroll=()=>{w.innerScroll=inner.scrollTop;save()};
}
function navigate(id,page,record=true){
 const w=wins.get(id);if(!w){openWin(id,page);return}
 if(record&&page!==w.page){w.history=w.history.slice(0,w.hi+1);w.history.push(page);w.hi++}
 w.page=page;w.scroll=0;w.innerScroll=0;renderWin(id);focusWin(id);save();
}
function historyMove(id,delta){const w=wins.get(id);if(!w)return;const i=w.hi+delta;if(i<0||i>=w.history.length)return;w.hi=i;navigate(id,w.history[i],false)}
function localAppData(id){
 try{
  if(id==='notes')return {text:localStorage.getItem('jv-desktop-note')||''};
  if(id==='mail')return JSON.parse(localStorage.getItem('jv-mail-data')||'{}');
 }catch{}
 return {};
}
function openWin(id,page,restore){
 if(!apps[id])return;
 closePanels();
 if(wins.has(id)){if(page&&page!==wins.get(id).page)navigate(id,page);else focusWin(id);return}
 const el=document.createElement('section');el.className='window';el.setAttribute('aria-label',apps[id]);
 const p=page||defaultPage(id),offset=(wins.size%5)*9;
 const area=$('workspace'),aw=area.clientWidth,ah=area.clientHeight;
 el.style.left=Math.max(5,Math.min(Math.max(5,aw-Math.min(800,aw-24)-5),(aw-Math.min(800,aw-24))/2+offset))+'px';
 el.style.top=Math.max(5,Math.min(Math.max(5,ah-Math.min(580,ah-16)-5),(ah-Math.min(580,ah-16))/2+offset))+'px';
 const w={el,page:p,scroll:restore?.scroll||0,innerScroll:restore?.innerScroll||0,data:restore?.data||localAppData(id),history:restore?.history||[p],hi:restore?.hi||0};wins.set(id,w);
 el.innerHTML='<div class="titlebar"><div class="traffic"><button class="close" title="Fechar" aria-label="Fechar">×</button><button class="min" title="Minimizar" aria-label="Minimizar">−</button><button class="max" title="Maximizar" aria-label="Maximizar">+</button></div><strong>'+apps[id]+'</strong></div><div class="window-body"></div>';
 area.append(el);
 if(restore){
  for(const k of ['left','top','width','height'])if(restore[k])el.style[k]=restore[k];
  el.classList.toggle('maximized',!!restore.max);
 }
 el.addEventListener('pointerdown',()=>{if(active!==id)focusWin(id)});
 el.querySelector('.close').onclick=()=>closeWin(id);
 el.querySelector('.min').onclick=()=>minimizeWin(id);
 el.querySelector('.max').onclick=()=>{el.classList.toggle('maximized');save()};
 const bar=el.querySelector('.titlebar');
 bar.addEventListener('dblclick',e=>{if(!e.target.closest('button')){el.classList.toggle('maximized');save()}});
 bar.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||el.classList.contains('maximized')||innerWidth<=620)return;
  const x=e.clientX,y=e.clientY,l=parseFloat(el.style.left)||0,t=parseFloat(el.style.top)||0;
  bar.setPointerCapture(e.pointerId);
  const move=ev=>{el.style.left=Math.max(0,Math.min(area.clientWidth-100,l+ev.clientX-x))+'px';el.style.top=Math.max(0,Math.min(area.clientHeight-43,t+ev.clientY-y))+'px'};
  const end=()=>{bar.removeEventListener('pointermove',move);bar.removeEventListener('pointerup',end);bar.removeEventListener('pointercancel',end);save()};
  bar.addEventListener('pointermove',move);bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
 });
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>save()).observe(el);
 renderWin(id);focusWin(id,!restore);if(restore)el.hidden=!!restore.hidden;updateDock();
}
function closePanels(){for(const id of ['menuPanel','controlPanel','searchPanel'])$(id).hidden=true;document.querySelectorAll('[aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'))}
const menuItems={
 mobile:[['Sobre mim','finder','about'],['Projetos','finder','projects'],['Currículo','documents','resume'],['Contato','mail'],['Aplicativos','launchpad'],['Ajustes','settings']],
 brand:[['Sobre este portfólio','finder','about'],['Ajustes','settings'],['Reproduzir introdução','!boot'],['Tela de entrada','!lock'],['Versão clássica','!classic']],
 file:[['Documentos','documents'],['Currículo','documents','resume'],['Fechar janela','!close']],
 edit:[['Notas','notes'],['Buscar','!search']],
 view:[['Tema claro / escuro','!theme'],['Papel de parede','settings','appearance'],['Tela cheia','!fullscreen']],
 go:[['Sobre mim','finder','about'],['Projetos','finder','projects'],['Aplicativos','launchpad'],['Terminal','terminal'],['GitHub','github']],
 window:[['Minimizar','!min'],['Maximizar','!max'],['Mostrar aplicativos','launchpad']],
 help:[['Ajuda do portfólio','finder','help'],['Terminal','terminal'],['Assistente JV','assistant']]
};
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>toast('Tela cheia','O navegador não permitiu esta ação.'))}
function runAction(id,page){
 if(!id.startsWith('!')){openWin(id,page);return}
 closePanels();
 if(id==='!boot')startBoot(true);
 if(id==='!lock')startBoot(true);
 if(id==='!classic')location.href='classic.html';
 if(id==='!search')showSearch();
 if(id==='!theme'){setPref('theme',prefs.theme==='dark'?'light':'dark');toast('Aparência','Tema alterado.')}
 if(id==='!fullscreen')fullscreen();
 if(id==='!seconds'){setPref('menuSeconds',!prefs.menuSeconds);updateTime();renderControl();$('controlPanel').hidden=false}
 if(id==='!close'&&active)closeWin(active);
 if(id==='!min'&&active)minimizeWin(active);
 if(id==='!max'&&active){wins.get(active).el.classList.toggle('maximized');save()}
}
function showMenu(key,button){
 const p=$('menuPanel');if(!p.hidden&&p.dataset.key===key){closePanels();return}
 closePanels();p.dataset.key=key;p.innerHTML=menuItems[key].map(([label,id,page],i)=>'<button data-menu-item="'+i+'">'+svg(({'!theme':'moon','!fullscreen':'controls','!close':'trash','!search':'search','!boot':'code','!lock':'settings','!classic':'browser'}[id]||id))+'<span>'+label+'</span></button>').join('');
 p.style.left=Math.max(5,Math.min(button.getBoundingClientRect().left,innerWidth-220))+'px';p.hidden=false;button.setAttribute('aria-expanded','true');
}
function showSearch(){$('controlPanel').hidden=true;$('menuPanel').hidden=true;$('searchPanel').hidden=false;$('searchInput').value='';searchResults('');$('searchInput').focus()}
function searchResults(q){
 const term=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const entries=Object.entries(apps).filter(([id,n])=>(id+' '+n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(term));
 $('searchResults').innerHTML=entries.slice(0,8).map(([id,n])=>'<button data-open="'+id+'">'+icon(id)+n+'</button>').join('')||'<p>Nenhum aplicativo encontrado.</p>';
}
function showControl(){
 const p=$('controlPanel');if(!p.hidden){closePanels();return}closePanels();p.hidden=false;renderControl();
}
const walls={northern:'Aurora polar',neon:'Cidade neon',valley:'Vale dourado',glass:'Vidro violeta',city:'Goiânia',aurora:'Aurora clássica',midnight:'Noturno',sunset:'Pôr do sol'};
let wallLibrary='animated';
function wallCards(){
 const images='<div class="wall-cards">'+Object.entries(walls).map(([id,n])=>'<button class="wall-card '+(prefs.wall===id?'selected':'')+'" data-wall="'+id+'" aria-pressed="'+(prefs.wall===id)+'"><span class="wall-thumb" data-preview="'+id+'"></span><b>'+n+'</b><small>Imagem estática</small></button>').join('')+'</div>';
 const tabs='<div class="wall-library-tabs" aria-label="Tipo de papel de parede">'+[['static','Estáticos'],['animated','Animados']].map(([id,label])=>'<button data-wall-library="'+id+'" aria-pressed="'+(wallLibrary===id)+'" class="'+(wallLibrary===id?'selected':'')+'">'+label+'</button>').join('')+'</div>';
 return tabs+'<div '+(wallLibrary==='animated'?'':'hidden')+'>'+videoWallCards()+'<p class="wall-status">'+(document.documentElement?.dataset?.videoReady==='true'?'Vídeo em reprodução.':'Selecione um vídeo para reproduzir.')+'</p><button class="action secondary" data-wall-retry>Reproduzir novamente</button></div><div '+(wallLibrary==='static'?'':'hidden')+'>'+images+'</div>';
}
// Compatibilidade com a tela de ajustes. O tipo é escolhido na galeria.
function motionOptions(){return ''}
function birthday(month,day){return month===0&&day===9}
function refreshWidgetClock(){
 const el=$('widgetClock');if(!el)return;
 el.innerHTML=prefs.clockStyle==='digital'?'<strong class="widget-digital" data-widget-digital></strong>':dial(new Date());
 el.closest('button').setAttribute('aria-label','Abrir relógio '+(prefs.clockStyle==='digital'?'digital':'analógico'));
}
async function loadDesktopStats(){
 const el=$('desktopGitStats');if(!el)return;
 try{
  const r=await fetch('https://api.github.com/users/'+ghUser,{headers:{Accept:'application/vnd.github+json'}});
  if(!r.ok)throw Error('GitHub indisponível');
  const data=await r.json();
  el.textContent=data.public_repos+' repositórios · '+data.followers+' seguidores';
 }catch{el.textContent='Abrir perfil no GitHub';}
}
function clockControls(){
 return '<div class="control-section"><label>Relógio</label><div class="motion-options">'+[['analog','Analógico'],['digital','Digital']].map(([id,label])=>'<button data-clock-style="'+id+'" aria-pressed="'+(prefs.clockStyle===id)+'" class="'+(prefs.clockStyle===id?'selected':'')+'">'+label+'</button>').join('')+'</div><button class="action secondary" data-action="!seconds">'+(prefs.menuSeconds?'Ocultar segundos na barra':'Mostrar segundos na barra')+'</button></div>';
}
function renderControl(){
 const scroll=$('controlPanel').scrollTop;
 const tile=(label,detail,ic,action)=>'<button class="control-tile" data-action="'+action+'">'+svg(ic)+'<b>'+label+'</b><span>'+detail+'</span></button>';
 $('controlPanel').innerHTML='<div class="control-heading"><b>Central de controle</b><small>JV Desktop</small></div><div class="control-grid"><div class="control-tile">'+svg('wifi')+'<b>Rede</b><span>'+(navigator.onLine?'Conectado':'Sem conexão')+'</span></div>'+tile('Aparência',prefs.theme==='dark'?'Escura':'Clara','moon','!theme')+tile('Tela cheia',document.fullscreenElement?'Ativa':'Alternar','controls','!fullscreen')+'<button class="control-tile" data-open="settings">'+svg('settings')+'<b>Ajustes</b><span>Personalizar</span></button></div>'+clockControls()+'<div class="control-section"><label>Animações</label><div class="motion-options">'+[['full','Ativas'],['system','Sistema'],['reduced','Reduzidas']].map(([id,label])=>'<button data-ui-motion="'+id+'" class="'+(prefs.motionMode===id?'selected':'')+'" aria-pressed="'+(prefs.motionMode===id)+'">'+label+'</button>').join('')+'</div></div><div class="control-section"><label>Brilho do fundo</label><input aria-label="Brilho do fundo" type="range" min="55" max="120" value="'+prefs.brightness+'" data-pref="brightness"></div><div class="control-section"><label>Volume dos avisos</label><input aria-label="Volume dos avisos" type="range" min="0" max="100" value="'+prefs.volume+'" data-pref="volume"><button class="action secondary" data-action="!chime">Testar som</button></div><div class="control-section"><label>Papel de parede</label>'+wallCards()+'<a class="wall-guide-link" href="wallpaper-guide.html" target="_blank" rel="noopener">Imagens e prompts para Gemini ↗</a></div>';
 $('controlPanel').scrollTop=scroll;
}
function startBoot(replay=false){
 clearTimeout(bootTimer);stopCastleBuild();pauseWallpaperMotion();
 $('boot').hidden=true;
 const lock=$('lock');lock.hidden=false;$('desktop').inert=true;syncWallpaperMotion();
 lock.classList.remove('constructing','castle-ready','building-pixels');
 renderCastleCode(0);
 if(motionEnabled()){
  void lock.offsetWidth;lock.classList.add('constructing');
  playCastleBuild(lock,()=>{renderCastleCode(1);lock.classList.remove('constructing');lock.classList.add('castle-ready')});
 }else{renderCastleCode(1);lock.classList.add('castle-ready')}
 $('unlock').focus({preventScroll:true});
}
function unlockDesktop(){
 clearTimeout(bootTimer);stopCastleBuild();$('lock').classList.remove('constructing','castle-ready');$('lock').hidden=true;
 $('desktop').inert=false;$('desktop').hidden=false;syncWallpaperMotion();
 const url=new URL(location.href);
 if(url.searchParams.get('app')==='music'){
  url.searchParams.delete('app');history.replaceState(null,'',url);openWin('music');
 }
 const target=active&&wins.get(active);if(target&&!target.el.hidden)target.el.querySelector('.close')?.focus({preventScroll:true});
 
}
function updateTime(){
 const d=new Date(),time=new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit'}).format(d);
 document.querySelectorAll('[data-widget-time]').forEach(el=>el.textContent=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}));
 document.querySelectorAll('[data-widget-date]').forEach(el=>el.textContent=d.toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'}));
 const menuTime=prefs.menuSeconds?d.toLocaleTimeString('pt-BR'):time;
 const month=$('widgetMonth');if(month&&month.dataset.key!==d.getFullYear()+'-'+d.getMonth()){
  month.dataset.key=d.getFullYear()+'-'+d.getMonth();month.textContent=d.toLocaleDateString('pt-BR',{month:'long'}).toUpperCase();
  const first=(new Date(d.getFullYear(),d.getMonth(),1).getDay()+6)%7,days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  let cells=['S','T','Q','Q','S','S','D'].map(x=>'<span>'+x+'</span>').join('')+'<span></span>'.repeat(first);
  for(let i=1;i<=days;i++)cells+='<span class="'+(i===d.getDate()?'today':birthday(d.getMonth(),i)?'birthday':'')+'" title="'+(birthday(d.getMonth(),i)?'Aniversário de João Vitor':'Dia '+i)+'">'+(birthday(d.getMonth(),i)?'🎂':i)+'</span>';
  $('miniCalendar').className='mini-grid';$('miniCalendar').innerHTML=cells;
 }
 $('dateButton').innerHTML='<span class="menu-date">'+new Intl.DateTimeFormat('pt-BR',{weekday:'short',day:'numeric',month:'short'}).format(d)+'</span><span class="menu-time">'+menuTime+'</span>';
 $('lockTime').textContent=time;$('lockDate').textContent=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long'}).format(d);
 updateClocks(d);
}
function init(){
 const saved=readState();if(saved?.prefs){
  prefs={...prefs,...saved.prefs};
  if(!['full','system','reduced'].includes(prefs.motionMode))prefs.motionMode='full';
  prefs.portrait='focused';
  if(['astronauta','querubim','estatua-dourada','olho-rubro','olho-de-fogo','horizonte-de-fogo','aurora-lago','cidade-futurista','metropole-neon'].includes(prefs.wall))prefs.wall='cidade-neon';
  if(prefs.wall==='fitas-violetas')prefs.wall='fitas-de-luz';
  if(prefs.wall==='vale-amanhecer')prefs.wall='serra-por-do-sol';
  if(!Object.hasOwn(walls,prefs.wall)&&!Object.hasOwn(videoWalls,prefs.wall))prefs.wall='city';
  if(!saved.prefs.clockStyle&&saved.windows?.some(w=>w.id==='clock'&&w.data?.mode==='digital'))prefs.clockStyle='digital';
 }
 try{
  const oldNotes=saved?.windows?.find(w=>w.id==='notes')?.data?.text;
  if(oldNotes&&!localStorage.getItem('jv-desktop-note'))localStorage.setItem('jv-desktop-note',oldNotes);
  const oldMail=saved?.windows?.find(w=>w.id==='mail')?.data;
  if(oldMail&&!localStorage.getItem('jv-mail-data'))localStorage.setItem('jv-mail-data',JSON.stringify(oldMail));
 }catch{}
 wallLibrary=Object.hasOwn(videoWalls,prefs.wall)?'animated':'static';
 prefs.wallMotion=wallLibrary;
 applyPrefs();syncWallpaperMotion();dock();
 restoring=true;
 openWin('finder','about');
 restoring=false;save();
 refreshWidgetClock();updateTime();setInterval(updateTime,1000);
 loadDesktopStats();
 window.addEventListener('resize',()=>{
  if(innerWidth<=700)return;
  const area=$('workspace');
  wins.forEach(w=>{
   const el=w.el;if(el.hidden||el.classList.contains('maximized'))return;
   const maxLeft=Math.max(4,area.clientWidth-el.offsetWidth-4),maxTop=Math.max(4,area.clientHeight-el.offsetHeight-4);
   el.style.left=Math.max(4,Math.min(parseFloat(el.style.left)||4,maxLeft))+'px';
   el.style.top=Math.max(4,Math.min(parseFloat(el.style.top)||4,maxTop))+'px';
  });save();
 });
 $('unlock').onclick=unlockDesktop;$('unlock').disabled=false;
 $('brand').onclick=()=>showMenu('brand',$('brand'));
 $('mobileMenu').onclick=()=>showMenu('mobile',$('mobileMenu'));
 $('noticeButton').innerHTML=svg('bell');$('noticeButton').onclick=()=>openWin('notifications');
 $('spotlightButton').innerHTML=svg('search');$('controlButton').innerHTML=svg('controls');
 $('spotlightButton').onclick=showSearch;$('controlButton').onclick=showControl;$('dateButton').onclick=()=>openWin('calendar');
 $('searchInput').oninput=e=>searchResults(e.target.value);
 $('searchInput').onkeydown=e=>{if(e.key==='Enter')$('searchResults').querySelector('button[data-open]')?.click()};
 document.querySelectorAll('.desktop-files [data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-open]');if(!b){if(!e.target.closest('.popover,.search-box'))closePanels();return}
  if(b.dataset.open){openWin(b.dataset.open,b.dataset.page);return}
  if(b.dataset.menu){showMenu(b.dataset.menu,b);return}
  if(b.dataset.menuItem!==undefined){const key=$('menuPanel').dataset.key;runAction(...menuItems[key][+b.dataset.menuItem].slice(1));return}
  if(b.hasAttribute('data-wall-retry')){syncWallpaperMotion();return}
  if(['animated','static'].includes(b.dataset.wallLibrary)){
   wallLibrary=b.dataset.wallLibrary;
   if(!$('controlPanel').hidden)renderControl();
   if(wins.has('settings'))renderWin('settings');
   return
  }
  if(['full','system','reduced'].includes(b.dataset.uiMotion)){
   setPref('motionMode',b.dataset.uiMotion);renderControl();return
  }
  if(b.dataset.clockStyle&&['analog','digital'].includes(b.dataset.clockStyle)){setPref('clockStyle',b.dataset.clockStyle);refreshWidgetClock();updateClocks();if(wins.has('clock'))renderWin('clock');renderControl();return}
  if(b.dataset.action){if(b.dataset.action==='!chime')chime();else runAction(b.dataset.action);return}
  if(['static','animated'].includes(b.dataset.motion)){
   setPref('wallMotion',b.dataset.motion);
   if(!$('controlPanel').hidden)renderControl();
   if(wins.has('settings'))renderWin('settings');
   return
  }
  if(b.dataset.wall&&(Object.hasOwn(walls,b.dataset.wall)||Object.hasOwn(videoWalls,b.dataset.wall))){
   prefs.wallMotion=Object.hasOwn(videoWalls,b.dataset.wall)?'animated':'static';
   setPref('wall',b.dataset.wall);
   if(!$('controlPanel').hidden)renderControl();
   if(wins.has('settings'))renderWin('settings');
   return
  }
  if(!b.closest('.popover,.menubar,.search-box'))closePanels();
 });
 document.addEventListener('input',e=>{if(e.target.dataset.pref){setPref(e.target.dataset.pref,+e.target.value)}});
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();showSearch()}
  if(e.key==='Escape')closePanels();
  if(e.key==='Enter'&&!$('lock').hidden){e.preventDefault();$('unlock').click()}
 });
 startBoot();
}
document.addEventListener('DOMContentLoaded',init);

window.addEventListener('pageshow',e=>{if(e.persisted)startBoot(true)});
