'use strict';
const ghUser='Jvtopsilva090',ghURL='https://github.com/'+ghUser;
const email='jvtopdasilvinha0901@gmail.com';
const social={
 github:ghURL,
 linkedin:'https://www.linkedin.com/in/jo%C3%A3o-vitor-ferreira-da-silva-5593ab224',
 instagram:'https://www.instagram.com/jv_shelby_0901'
};
const projects=[
 ['J.V. Simulados','Plataforma de estudos com simulados por disciplina, revisão de erros, histórico e cronograma.','Java 21 · JavaFX · Flutter · SQLite','jv-simulados'],
 ['Calculadora CPL','Aplicação desktop para cálculos e operações específicas.','Java · Desktop · POO','CalculadoraCPL'],
 ['Projeto CRUD','Aplicação de cadastro, consulta, edição e exclusão de dados.','Flutter · Dart · CRUD','ProjetoCRUDFACUL'],
 ['TechStore','Projeto acadêmico de arquitetura de software e serviços.','Backend · APIs','TechStore']
];
const skills=['Java','Spring Boot','JavaFX','Flutter','Dart','JavaScript','HTML','CSS','PostgreSQL','SQLite','Firebase','Supabase','Git','GitHub','Linux','Windows','Bash','API REST'];
const pages={about:'Sobre mim',education:'Formação',achievements:'Certificados',projects:'Projetos',skills:'Tecnologias',documents:'Documentos',applications:'Aplicativos',featured:'Destaques',opensource:'Código aberto',learning:'Aprendizado',contact:'Contato',help:'Ajuda',resume:'Currículo'};
function defaultPage(id){return ({finder:'about',browser:'github',clock:'world',calendar:'month',mail:'inbox',settings:'appearance',documents:'list',award:'list',photos:'profile',code:'projects',github:'profile',assistant:'chat',trash:'list'})[id]||'main'}
const button=(label,id,page)=>'<button class="action secondary" data-open="'+id+'"'+(page?' data-page="'+page+'"':'')+'>'+label+'</button>';
const nav=(id,page,label)=>'<button class="action secondary" data-nav="'+id+'" data-dest="'+page+'">'+label+'</button>';
const external=(url,label)=>'<a class="action" href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const tags=arr=>'<div class="tags">'+arr.map(t=>'<span class="tag">'+escapeHTML(t)+'</span>').join('')+'</div>';
const eyebrow=t=>'<span class="eyebrow">'+t+'</span>';
const projectVisuals={
 'jv-simulados':['icon-jv-simulados.webp','blue','ESTUDOS'],
 'CalculadoraCPL':['icon-calculadora.svg','slate','JAVA DESKTOP'],
 'ProjetoCRUDFACUL':['icon-projeto-crud.webp','teal','FLUTTER'],
 'TechStore':['icon-techstore.svg','violet','ARQUITETURA'],
 'nexus-local':['icon-jv-nexus.svg','purple','FIVEM'],
 'ouro-local':['icon-gestao-ouro.webp','gold','GESTÃO'],
 'connect-local':['icon-jv-connect.webp','indigo','MOBILE']
};
const showcases=[
 ['JV Nexus','Painel de desenvolvimento para servidor de testes FiveM, com ferramentas de administração, mundo e configurações.','Interface · FiveM · Ferramentas','nexus-local'],
 ['J.V. Gestão de Ouro','Aplicativo de gestão de ouro e prata com movimentações e acompanhamento do fluxo de produção.','Flutter · Gestão · Banco de dados','ouro-local'],
 ['JV Connect','Aplicativo de conexão com interface para dispositivos móveis.','Mobile · Flutter','connect-local']
];
function projectArt(name,stack,index=0,repo=''){
 const v=projectVisuals[repo];if(!v)return '';
 return '<div class="project-banner banner-'+v[1]+'"><div class="banner-copy"><span>'+v[2]+'</span><strong>'+escapeHTML(name)+'</strong><small>'+escapeHTML(stack.split(' · ').slice(0,2).join(' · '))+'</small></div><div class="banner-emblem"><img src="assets/'+v[0]+'" alt="Ícone de '+escapeHTML(name)+'" loading="lazy"></div></div>';
}
function projectCards(only,includeLocal=true){
 const list=includeLocal?[...showcases,...projects]:projects;
 return list.filter(p=>!only||p[3]===only).map(([name,desc,stack,repo],i)=>{
  const local=repo.endsWith('-local');
  return '<article class="project-card">'+projectArt(name,stack,i,repo)+eyebrow(local?'Projeto pessoal':'Projeto')+'<h2>'+escapeHTML(name)+'</h2><p>'+escapeHTML(desc)+'</p>'+tags(stack.split(' · '))+(local?'<p class="project-availability">Apresentação do projeto.</p>':'<div class="actions">'+button('Ver no navegador interno','browser','repo:'+repo)+external(ghURL+'/'+repo,'Código')+(repo==='jv-simulados'?external(ghURL+'/'+repo+'/releases/latest','Releases'):'')+'</div>')+'</article>';
 }).join('');
}
function sidebar(w){
 const groups=[['Favoritos',['about','education','achievements','projects','skills','documents','applications']],['Etiquetas',['featured','opensource','learning']]];
 return '<div class="finder-layout"><aside class="sidebar">'+groups.map(([title,ids])=>'<small>'+title+'</small>'+ids.map(p=>'<button class="'+(w.page===p?'selected':'')+'" data-nav="finder" data-dest="'+p+'">'+svg(({about:'photos',education:'award',achievements:'award',projects:'projects',skills:'code',documents:'documents',applications:'launchpad'})[p]||'finder')+pages[p]+'</button>').join('')).join('')+'<small>Localizações</small><button data-open="trash">'+svg('trash')+'Lixo</button></aside><div class="content"><div class="finder-toolbar"><button class="action secondary" data-history="finder" data-step="-1" '+(w.hi===0?'disabled':'')+'>←</button><button class="action secondary" data-history="finder" data-step="1" '+(w.hi>=w.history.length-1?'disabled':'')+'>→</button><span class="eyebrow" style="align-self:center">Finder / '+escapeHTML(pages[w.page]||w.page)+'</span></div>'+finderPage(w.page)+'</div><div class="finder-path">JV Desktop <span>›</span> Finder <span>›</span> '+escapeHTML(pages[w.page]||w.page)+'</div></div>';
}
function finderPage(p){
 switch(p){
 case 'about':return '<div class="hero-card profile-hero">'+portrait('large')+'<div><span class="status">● Aberto a oportunidades</span><h1>João Vitor</h1><p class="hero-role">Desenvolvedor Backend & Mobile</p><p class="hero-meta">⌖ Goiânia, GO · PUC Goiás</p><div class="actions">'+button('Ver currículo','documents','resume')+button('Contato','mail')+button('GitHub ↗','github')+'</div></div></div><h2>Bem-vindo ao meu espaço</h2><p>Sou João Vitor Ferreira da Silva, desenvolvedor com foco em backend, aplicativos mobile e automação. Construo sistemas com Java, Flutter e bancos de dados.</p><h2>O que eu faço</h2><div class="cards">'+[['code','Backend e APIs','Java, Spring Boot e integração de serviços.'],['projects','Mobile e desktop','Flutter, Dart e aplicações desktop.'],['terminal','Automação','Scripts e ferramentas para Linux e Windows.'],['documents','Dados','Modelagem e integração de bancos de dados.']].map(([i,t,d])=>'<article class="card">'+icon(i)+'<h3>'+t+'</h3><p>'+d+'</p></article>').join('')+'</div><h2>O que me motiva</h2><p>Resolver problemas reais, aprender continuamente e transformar ideias em aplicações que as pessoas possam usar.</p><h2>Além do código</h2><p>Interesso-me por tecnologia, jogos, modelagem 3D e projetos de automação.</p><div class="actions">'+button('Explorar projetos','finder','projects')+button('Sobre as tecnologias','finder','skills')+'</div>';
 case 'projects':case 'featured':return eyebrow('Portfólio')+'<h1>'+(p==='featured'?'Projetos em destaque':'Projetos')+'</h1>'+projectCards();
 case 'opensource':return eyebrow('Repositórios')+'<h1>Código aberto</h1><p>Explore os repositórios públicos disponíveis no GitHub.</p>'+button('Abrir GitHub','github')+projectCards(undefined,false);
 case 'skills':return eyebrow('Stack')+'<h1>Tecnologias</h1>'+tags(skills)+'<h2>Áreas de interesse</h2><p>Backend, mobile, aplicações desktop, APIs REST, bancos de dados e automação.</p>';
 case 'education':return eyebrow('Trajetória')+'<h1>Formação</h1><article class="project-card"><h2>Análise e Desenvolvimento de Sistemas</h2><p>PUC Goiás · EAD</p><p>Estudos de arquitetura de software, testes e desenvolvimento de aplicações.</p></article>'+button('Ver aprendizado','finder','learning');
 case 'achievements':return eyebrow('Coleção')+'<h1>Certificados</h1><div class="empty">As imagens dos certificados ainda não foram adicionadas.</div>'+button('Ver formação','finder','education');
 case 'learning':return eyebrow('Estudos')+'<h1>Aprendizado</h1><p>Estudo contínuo de backend, desenvolvimento mobile, arquitetura e segurança da informação.</p>'+tags(['Java','Flutter','Segurança da informação','Docker','CI/CD']);
 case 'documents':return documentList();
 case 'applications':return launchGrid();
 case 'resume':return resumeView();
 case 'contact':return contactView();
 case 'help':return '<h1>Ajuda do JV Desktop</h1><p>Abra aplicativos pelo Dock, arraste as barras das janelas e use os botões coloridos para fechar, minimizar ou maximizar.</p><p>Use Ctrl + K ou ⌘ + K para buscar aplicativos. O estado das janelas e as preferências são salvos neste navegador.</p>'+button('Abrir aplicativos','launchpad');
 default:return '<h1>Finder</h1>'+button('Sobre mim','finder','about');
 }
}
function contactView(){return eyebrow('Conexões')+'<h1>Contato</h1><p>Aberto a oportunidades e colaborações em desenvolvimento de software.</p><div class="actions">'+button('Escrever e-mail','mail','compose')+button('GitHub','github')+button('LinkedIn','browser','linkedin')+button('Instagram','browser','instagram')+'</div><p><a href="mailto:'+email+'">'+email+'</a></p>'}
function launchGrid(){return '<div class="launch-grid">'+Object.entries(apps).filter(([id])=>id!=='launchpad').map(([id,n])=>'<button data-open="'+id+'">'+icon(id)+n+'</button>').join('')+'</div>'}
function documentList(){return eyebrow('Arquivos')+'<h1>Documentos</h1><div class="file-grid"><button class="file-card" data-open="documents" data-page="resume">'+icon('documents')+'<h3>Currículo.pdf</h3><p>Visualizar e baixar</p></button><button class="file-card" data-open="finder" data-page="about">'+icon('notes')+'<h3>Sobre mim</h3><p>Apresentação</p></button><button class="file-card" data-open="award">'+icon('award')+'<h3>Certificados</h3><p>Coleção</p></button><a class="file-card" href="classic.html">'+icon('browser')+'<h3>Portfólio clássico</h3><p>Versão anterior</p></a></div>'}
function resumeView(){
 return eyebrow('Documento PDF')+'<h1>Currículo</h1><p>João Vitor Ferreira da Silva · Desenvolvimento de software e suporte técnico.</p><div class="actions"><a class="action" href="assets/Joao_Vitor_Curriculo.pdf" download>Baixar currículo PDF</a><a class="action secondary" href="assets/Joao_Vitor_Curriculo.pdf" target="_blank" rel="noopener">Abrir PDF ↗</a></div><article class="project-card"><h2>Perfil profissional</h2><p>Tecnólogo em Análise e Desenvolvimento de Sistemas pela PUC Goiás. Experiência em atendimento e modelagem CAD 3D, APIs REST e bancos de dados.</p>'+tags(skills)+'</article>'+socialQrCards()+'<details><summary>Prévia do currículo</summary><object type="application/pdf" data="assets/Joao_Vitor_Curriculo.pdf" style="width:100%;height:400px"><p>Use Baixar currículo para abrir o PDF.</p></object></details>';
}
function dial(date){
 const s=date.getSeconds(),m=date.getMinutes(),h=date.getHours();
 let nums='';for(let n=1;n<=12;n++)nums+='<span class="number" style="--angle:'+(n*30)+'deg;--radius:29px">'+n+'</span>';
 return '<span class="dial" data-dial>'+nums+[['h',3,16,(h%12)*30+m/2,'#302249'],['m',2,23,m*6,'#302249'],['s',1,26,s*6,'#d88c44']].map(([k,w,l,r,c])=>'<i class="hand" data-hand="'+k+'" style="--width:'+w+'px;--length:'+l+'px;--rotation:'+r+'deg;--color:'+c+'"></i>').join('')+'</span>';
}
const zones=[['Goiânia','America/Sao_Paulo'],['Lisboa','Europe/Lisbon'],['Nova York','America/New_York'],['Londres','Europe/London'],['Tóquio','Asia/Tokyo']];
function zoneDate(zone){try{return new Date(new Date().toLocaleString('en-US',{timeZone:zone}))}catch{return new Date()}}
function clockView(w){
 const sw=w.data.mode==='stopwatch',digital=!sw&&prefs.clockStyle==='digital';
 return '<div class="app-content"><h1>Relógio</h1><div class="tabs">'+[['world','Analógico'],['digital','Digital'],['stopwatch','Cronômetro']].map(([mode,label])=>'<button data-mode="'+mode+'" aria-pressed="'+(mode===(sw?'stopwatch':digital?'digital':'world'))+'" class="'+(mode===(sw?'stopwatch':digital?'digital':'world')?'selected':'')+'">'+label+'</button>').join('')+'</div>'+(sw?'<div class="stopwatch" id="stopwatchValue">00:00.00</div><div class="actions" style="justify-content:center"><button class="action" data-stop="toggle">'+(w.data.started?'Pausar':'Iniciar')+'</button><button class="action secondary" data-stop="lap">Volta</button><button class="action secondary" data-stop="reset">Zerar</button></div><div id="laps"></div>':'<div class="world-grid">'+zones.map(([n,t])=>'<div class="world-item">'+(digital?'<strong class="digital-face" data-zone="'+t+'">'+zoneDate(t).toLocaleTimeString('pt-BR')+'</strong>':dial(zoneDate(t)))+'<b>'+n+'</b>'+(digital?'':'<small data-zone="'+t+'"></small>')+'</div>').join('')+'</div><p>O formato escolhido também aparece no relógio da área de trabalho.</p>')+'</div>';
}
function elapsed(w){return (w.data.elapsed||0)+(w.data.started?Date.now()-w.data.started:0)}
function formatStop(ms){let n=Math.max(0,Math.floor(ms/10));return String(Math.floor(n/6000)).padStart(2,'0')+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')}
function calendarView(w){
 const now=new Date(),offset=w.data.offset||0,d=new Date(now.getFullYear(),now.getMonth()+offset,1);
 const first=(d.getDay()+6)%7,days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
 let cells=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(x=>'<span class="weekday">'+x+'</span>').join('')+'<span></span>'.repeat(first);
 for(let i=1;i<=days;i++){
  const b=birthday(d.getMonth(),i),today=offset===0&&i===now.getDate(),selected=w.data.day===i;
  cells+='<button data-day="'+i+'" class="'+(today?'today ':'')+(b?'birthday ':'')+(selected?'chosen':'')+'" aria-label="Dia '+i+(b?', aniversário de João Vitor':'')+'">'+i+(b?'<small>🎂</small>':'')+'</button>';
 }
 const event=d.getMonth()===0?'<article class="calendar-event"><span>🎂</span><div><b>Aniversário de João Vitor</b><small>9 de janeiro · Evento anual</small></div></article>':'';
 return '<div class="app-content">'+eyebrow('Agenda')+'<h1>'+d.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})+'</h1><div class="actions"><button class="action secondary" data-month="-1">← Anterior</button><button class="action secondary" data-month="0">Hoje</button><button class="action secondary" data-month="1">Próximo →</button></div><div class="calendar-grid">'+cells+'</div>'+(w.data.day?'<p class="calendar-empty">Dia '+w.data.day+' · '+(birthday(d.getMonth(),w.data.day)?'Aniversário de João Vitor 🎂':'Sem eventos pessoais')+'</p>':'')+(event||'<p class="calendar-empty">Nenhum evento pessoal neste mês.</p>')+'</div>';
}
function updateClocks(d=new Date()){
 document.querySelectorAll('[data-widget-digital]').forEach(el=>{el.textContent=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})});
 document.querySelectorAll('#widgetClock').forEach(el=>{if(!el.firstChild)refreshWidgetClock();updateDial(el,d)});
 document.querySelectorAll('.world-item').forEach(el=>{const t=el.querySelector('[data-zone]');if(!t)return;const zd=zoneDate(t.dataset.zone);updateDial(el,zd);t.textContent=zd.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',...(t.classList.contains('digital-face')?{second:'2-digit'}:{})})});
 const sw=$('stopwatchValue');if(sw&&wins.has('clock'))sw.textContent=formatStop(elapsed(wins.get('clock')));
 const laps=$('laps');if(laps&&wins.has('clock'))laps.innerHTML=(wins.get('clock').data.laps||[]).map((v,i)=>'<p>Volta '+(i+1)+' · '+formatStop(v)+'</p>').join('');
}
function updateDial(el,d){for(const [k,r] of [['h',(d.getHours()%12)*30+d.getMinutes()/2],['m',d.getMinutes()*6+d.getSeconds()/10],['s',d.getSeconds()*6]])el.querySelector('[data-hand="'+k+'"]')?.style.setProperty('--rotation',r+'deg')}
function terminalView(w){return '<div class="app-content">'+eyebrow('Console local')+'<h1>Terminal JV</h1><div class="terminal" id="terminalLog"><p>JV Desktop · terminal local</p><p>Digite help para listar comandos.</p>'+(w.data.lines||[]).map(l=>'<p>'+escapeHTML(l)+'</p>').join('')+'</div><form class="terminal-form" id="terminalForm"><input class="field" id="terminalInput" autocomplete="off" aria-label="Comando" placeholder="jv@desktop:~$"><button class="action">Executar</button></form></div>'}
function terminalCommand(raw,w){
 const cmd=raw.trim().toLowerCase(),map={about:['finder','about'],sobre:['finder','about'],projects:['finder','projects'],projetos:['finder','projects'],skills:['finder','skills'],education:['finder','education'],github:['github'],mail:['mail'],clock:['clock'],help:null};
 if(!cmd)return;
 if(cmd==='clear'||cmd==='limpar'){w.data.lines=[];renderWin('terminal');save();return}
 let reply=cmd==='help'?'help · about · projects · skills · education · github · mail · clock · clear':map[cmd]?'Abrindo '+apps[map[cmd][0]]:'Comando desconhecido. Digite help.';
 w.data.lines=[...(w.data.lines||[]),'jv@desktop:~$ '+raw,reply].slice(-80);renderWin('terminal');save();
 if(map[cmd])openWin(...map[cmd]);
}
const ghCache=new Map();
function browserBar(page){
 return '<div class="browser-bar"><button data-browser-back title="Voltar">←</button><input class="field" aria-label="Endereço interno" id="browserAddress" value="'+escapeHTML(browserAddress(page))+'"><button data-browser-go>Abrir</button></div>';
}
function browserAddress(p){
 if(['github','profile','gh-repos','gh-activity'].includes(p))return 'github.com/'+ghUser;
 if(/^(repo|tree|file):/.test(p)){const r=ghRoute(p);return 'github.com/'+ghUser+'/'+r.repo+(r.path?'/'+r.path:'')}
 if(p==='linkedin')return 'linkedin.com/in/joão-vitor-ferreira-da-silva-5593ab224';
 if(p==='instagram')return 'instagram.com/jv_shelby_0901';return 'jv.desktop/inicio';
}
function browserPage(id,w){
 const route=w.page==='profile'?'github':w.page;
 if(isGhRoute(route))return (id==='browser'?browserBar(route):'')+ghShell(id,route);
 const p=(id==='linkedin'||id==='instagram')?id:(w.page==='profile'?'github':w.page);
 let body='';
 if(p==='github'){
  body='<div class="hero-card">'+portrait('large')+'<div><span class="eyebrow">GitHub</span><h1>'+ghUser+'</h1><p>João Vitor Ferreira da Silva</p></div></div><div class="actions">'+external(ghURL,'Abrir no GitHub')+'</div><h2>Perfil e repositórios</h2><div id="ghLive" class="empty">Carregando dados públicos do GitHub…</div>';
 }else if(p.startsWith('repo:')){
  const name=p.slice(5),known=projects.find(x=>x[3]===name);
  body='<span class="eyebrow">GitHub / Repositório</span><h1>'+escapeHTML(name)+'</h1><p>'+escapeHTML(known?.[1]||'Repositório público')+'</p><div class="actions">'+external(ghURL+'/'+encodeURIComponent(name),'Abrir repositório')+button('Perfil GitHub','github')+'</div><div id="ghLive" class="empty">Carregando dados públicos…</div>';
 }else if(p==='linkedin'||p==='instagram'){
  const name=p==='linkedin'?'LinkedIn':'Instagram';
  body=eyebrow(name)+'<div class="hero-card">'+portrait('large')+'<div><h1>João Vitor</h1><p>Perfil no '+name+'</p></div></div><p>Perfil social de João Vitor. A rede pode exigir acesso pelo site oficial.</p>'+external(social[p],'Visitar '+name);
 }else body='<h1>JV Web</h1><p>Escolha uma página disponível.</p><div class="actions">'+button('GitHub','github')+button('LinkedIn','browser','linkedin')+button('Instagram','browser','instagram')+'</div>';
 return (id==='browser'?browserBar(w.page):'')+'<div class="app-content">'+body+'</div>';
}
async function loadGitHub(id,w){
 if(isGhRoute(w.page))return loadGithubPanel(id,w);
 const target=w.el.querySelector('#ghLive');if(!target)return;
 const p=w.page==='profile'?'github':w.page;
 const endpoint=p==='github'?'https://api.github.com/users/'+ghUser:p.startsWith('repo:')?'https://api.github.com/repos/'+ghUser+'/'+encodeURIComponent(p.slice(5)):null;
 if(!endpoint)return;
 try{
  const get=async url=>{if(ghCache.has(url))return ghCache.get(url);const r=await fetch(url,{headers:{Accept:'application/vnd.github+json'}});if(!r.ok)throw Error('GitHub '+r.status);const data=await r.json();ghCache.set(url,data);return data};
  const data=await get(endpoint);
  if(!target.isConnected)return;
  if(p==='github'){
   const repos=await get('https://api.github.com/users/'+ghUser+'/repos?sort=updated&per_page=12');
   if(!target.isConnected)return;
   target.className='';target.innerHTML='<div class="cards">'+[['Repositórios',data.public_repos],['Seguidores',data.followers],['Seguindo',data.following]].map(([n,v])=>'<div class="card"><h3>'+escapeHTML(v)+'</h3><p>'+n+'</p></div>').join('')+'</div><h2>Repositórios recentes</h2>'+repos.map(r=>'<article class="project-card"><h2>'+escapeHTML(r.name)+'</h2><p>'+escapeHTML(r.description||'Sem descrição')+'</p><p>'+escapeHTML(r.language||'Código')+' · ★ '+escapeHTML(r.stargazers_count)+'</p><button class="action secondary" data-open="browser" data-page="repo:'+escapeHTML(r.name)+'">Abrir aqui</button></article>').join('');
  }else{
   target.className='';target.innerHTML=tags([data.language||'Código','★ '+data.stargazers_count,'Forks '+data.forks_count])+ '<p>'+escapeHTML(data.description||'')+'</p>';
  }
 }catch{if(target.isConnected)target.textContent='Não foi possível carregar a API pública do GitHub agora. Use o link para abrir o perfil ou repositório.'}
}
function mailView(w){
 const compose=w.page==='compose',sent=w.page==='sent';
 return '<div class="app-content contact-app"><div class="tabs">'+[['inbox','Contato'],['sent','Enviadas'],['compose','Nova mensagem']].map(([p,n])=>'<button data-mail="'+p+'" class="'+(w.page===p?'selected':'')+'">'+n+'</button>').join('')+'</div>'+
 (compose?'<h1>Enviar mensagem</h1><p>Escreva para João Vitor. Seus dados serão enviados ao serviço FormSubmit para entrega por e-mail.</p><form id="mailForm" class="mail-compose"><label>Seu nome<input class="field" name="name" maxlength="100" required autocomplete="name"></label><label>Seu e-mail<input class="field" name="email" type="email" required autocomplete="email"></label><label>Assunto<input class="field" name="subject" maxlength="150" required></label><label>Mensagem<textarea class="field note-area" name="message" maxlength="5000" required placeholder="Escreva sua mensagem"></textarea></label><div class="actions"><button class="action" type="submit">Enviar mensagem</button><button class="action secondary" type="button" id="mailFallback">Abrir no e-mail</button></div><p id="mailStatus" role="status"></p></form>':
 sent?'<h1>Enviadas</h1><div class="empty">'+((w.data.sent||[]).length?'Este navegador registrou envios ao serviço de contato.':'Nenhum envio registrado neste navegador.')+'</div>':
 '<h1>Entre em contato</h1><p>Aberto a oportunidades, projetos e colaborações.</p><article class="project-card"><h2>Mensagem direta</h2><p>Envie uma mensagem pelo formulário e informe seu e-mail para receber uma resposta.</p>'+button('Escrever mensagem','mail','compose')+'<p><a href="mailto:'+email+'">Enviar pelo aplicativo de e-mail</a></p></article>'+socialQrCards())+'</div>';
}
function settingsView(){return '<div class="app-content">'+eyebrow('Preferências')+'<h1>Ajustes</h1><h2>Aparência</h2><div class="tabs">'+[['light','Claro'],['dark','Escuro']].map(([id,n])=>'<button data-setting="'+id+'" class="'+(prefs.theme===id?'selected':'')+'">'+n+'</button>').join('')+'</div><h2>Papel de parede</h2><p>Escolha uma paisagem e seu modo de movimento.</p>'+motionOptions()+wallCards()+'<a class="wall-guide-link" href="wallpaper-guide.html" target="_blank" rel="noopener">Imagens e prompts para Gemini ↗</a><div class="control-section"><label>Brilho do fundo</label><input aria-label="Brilho do fundo" type="range" min="55" max="120" data-pref="brightness" value="'+prefs.brightness+'"></div><div class="control-section"><label>Volume dos avisos</label><input aria-label="Volume dos avisos" type="range" min="0" max="100" data-pref="volume" value="'+prefs.volume+'"><button class="action secondary" data-action="!chime">Testar som</button></div><div class="actions"><button class="action secondary" data-action="!fullscreen">Tela cheia</button><button class="action secondary" data-action="!lock">Tela de entrada</button></div></div>'}
function calculatorView(w){
 return '<div class="app-content"><div class="calc"><div class="calc-display" id="calcDisplay">'+escapeHTML(w.data.display||'0')+'</div><div class="calc-keys">'+['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','⌫','='].map(k=>'<button class="'+('÷×−+='.includes(k)?'op':'')+'" data-calc="'+k+'">'+k+'</button>').join('')+'</div></div></div>';
}
function calcKey(k,w){
 const d=w.data;let val=Number(d.display||0);
 const apply=()=>{if(!d.op)return val;const a=d.acc??0,b=val;return d.op==='+'?a+b:d.op==='−'?a-b:d.op==='×'?a*b:b===0?NaN:a/b};
 if(k==='C'){w.data={display:'0'}}
 else if(k==='⌫'){d.display=String(d.display||'0').slice(0,-1)||'0'}
 else if(k==='±'){d.display=String(-val)}
 else if(k==='%'){d.display=String(val/100)}
 else if(['÷','×','−','+'].includes(k)){const n=d.fresh?val:apply();d.acc=Number.isFinite(n)?n:0;d.display=Number.isFinite(n)?String(+n.toPrecision(12)):'Erro';d.op=k;d.fresh=true}
 else if(k==='='){const n=apply();d.display=Number.isFinite(n)?String(+n.toPrecision(12)):'Erro';d.op=null;d.fresh=true}
 else{let s=d.fresh||d.display==='Erro'?'0':(d.display||'0');d.fresh=false;if(k==='.') {if(!s.includes('.'))s+='.'}else s=s==='0'?k:s+k;d.display=s.slice(0,16)}
 $('calcDisplay').textContent=w.data.display||'0';save();
}
function readNote(){try{return localStorage.getItem('jv-desktop-note')||''}catch{return ''}}
function assistantView(w){return guideView(w)}

function codeView(w){
 const repo=w.data.repo||projects[0][3];
 return '<div class="app-content">'+eyebrow('Editor · leitura pública')+'<h1>Código aberto</h1><div class="tabs">'+projects.map(p=>'<button data-code-repo="'+p[3]+'" class="'+(repo===p[3]?'selected':'')+'">'+escapeHTML(p[0])+'</button>').join('')+'</div><div id="codeFiles" class="empty">Carregando arquivos públicos…</div><pre id="codePreview" class="terminal" style="white-space:pre-wrap;overflow-wrap:anywhere">Selecione um arquivo para visualizar.</pre></div>';
}
async function loadCode(w){
 const root=w.el.querySelector('#codeFiles'),preview=w.el.querySelector('#codePreview'),repo=w.data.repo||projects[0][3];
 const allowed=projects.some(p=>p[3]===repo);if(!root||!allowed)return;
 try{
  const response=await fetch('https://api.github.com/repos/'+ghUser+'/'+repo+'/contents');
  if(!response.ok)throw Error('GitHub');const files=await response.json();
  if(!root.isConnected)return;
  root.innerHTML=files.filter(f=>f.type==='file').map(f=>'<button class="action secondary" data-code-file="'+escapeHTML(f.name)+'">'+escapeHTML(f.name)+'</button>').join(' ')||'Nenhum arquivo na raiz.';
  if(w.data.file)loadFile(repo,w.data.file,preview);
 }catch{if(root.isConnected)root.textContent='Não foi possível acessar a API pública do GitHub.'}
}
async function loadFile(repo,file,preview){
 preview.textContent='Carregando…';
 try{
  const r=await fetch('https://api.github.com/repos/'+ghUser+'/'+repo+'/contents/'+encodeURIComponent(file));
  if(!r.ok)throw Error('GitHub');const data=await r.json();
  if(!preview.isConnected)return;
  if(data.encoding!=='base64'||data.size>100000){preview.textContent='Arquivo indisponível para prévia.';return}
  const bytes=Uint8Array.from(atob(data.content.replace(/\s/g,'')),c=>c.charCodeAt(0));
  preview.textContent=new TextDecoder().decode(bytes).slice(0,100000);
 }catch{if(preview.isConnected)preview.textContent='Não foi possível carregar o arquivo.'}
}

function renderApp(id,w){
 switch(id){
 case 'finder':return sidebar(w);
 case 'documents':return w.page==='resume'?'<div class="app-content">'+resumeView()+button('Todos os documentos','documents','list')+'</div>':'<div class="app-content">'+documentList()+'</div>';
 case 'award':return '<div class="app-content">'+finderPage('achievements')+'</div>';
 case 'github':case 'browser':return browserPage(id,w);
 case 'linkedin':case 'instagram':return browserPage(id,{...w,page:id});
 case 'notifications':return '<div class="app-content">'+eyebrow('Central de notificações')+'<h1>Notificações</h1><article class="project-card"><h2>Bem-vindo ao JV Desktop</h2><p>Explore projetos, currículo e ferramentas no Dock.</p>'+button('Ver projetos','finder','projects')+'</article></div>';
 case 'clock':return clockView(w);
 case 'calendar':return calendarView(w);
 case 'terminal':return terminalView(w);
 case 'mail':return mailView(w);
 case 'settings':return settingsView();
 case 'calculator':return calculatorView(w);
 case 'notes':return '<div class="app-content">'+eyebrow('Bloco de notas')+'<h1>Notas</h1><textarea id="noteText" class="field note-area" placeholder="Escreva suas notas aqui…">'+escapeHTML(w.data.text||'')+'</textarea><p>Salvo neste navegador.</p></div>';
 case 'launchpad':return '<div class="app-content"><h1>Aplicativos</h1>'+launchGrid()+'</div>';
 case 'code':return codeView(w);
 case 'photos':return '<div class="app-content">'+eyebrow('Galeria')+'<h1>Fotos</h1><div class="hero-card">'+portrait('large')+'<div><h2>Foto de perfil</h2><p>Foto de perfil de João Vitor. Escolha o enquadramento nas opções abaixo.</p></div></div><div class="photo-choices"><button data-portrait="original" class="photo-choice"><img src="assets/joao-vitor-portrait-v2.webp" alt=""><b>Foto original</b></button><button data-portrait="focused" class="photo-choice"><img src="assets/joao-vitor-portrait-v2.webp" alt=""><b>Enquadramento aproximado</b></button></div><p>O enquadramento ajusta a apresentação da foto original.</p></div>';
 case 'trash':return '<div class="app-content"><h1>Lixo</h1><div class="empty">Nenhum arquivo na lixeira.</div>'+button('Abrir versão clássica nos documentos','documents')+'</div>';
 case 'assistant':return assistantView(w);
 default:return '<div class="app-content"><h1>'+escapeHTML(apps[id])+'</h1></div>';
 }
}
function bindApp(id,w){
 if(id==='clock')updateClocks();
 if(id==='github'||id==='browser')loadGitHub(id,w);
 if(id==='code')loadCode(w);
 if(id==='terminal')$('terminalForm').onsubmit=e=>{e.preventDefault();const input=$('terminalInput');terminalCommand(input.value,w);$('terminalInput')?.focus()};
 if(id==='notes')$('noteText').oninput=e=>{w.data.text=e.target.value;try{localStorage.setItem('jv-desktop-note',w.data.text)}catch{}save()};
 if(id==='browser'&&$('browserAddress'))$('browserAddress').onkeydown=e=>{if(e.key==='Enter')browserGo()};
 if(id==='mail'&&w.page==='compose')bindContactForm(w);
 if(id==='assistant')$('assistantForm').onsubmit=e=>{
  e.preventDefault();const q=e.target.querySelector('input').value.trim();if(q)guideSend(w,q);
 };
}
function browserGo(){
 const input=$('browserAddress');if(!input)return;
 const s=input.value.trim();
 if(s.toLowerCase()==='github'||s.toLowerCase()==='github.com'){navigate('browser','github');return}
 try{
  const url=new URL(/^https?:\/\//i.test(s)?s:'https://'+s);
  const host=url.hostname.toLowerCase(),parts=url.pathname.split('/').filter(Boolean);
  if(host==='github.com'||host==='www.github.com'){
   if(parts[0]&&parts[0].toLowerCase()!==ghUser.toLowerCase()){toast('Safari','Este navegador integra os repositórios de '+ghUser+'.');return}
   navigate('browser',parts[1]?'repo:'+parts[1].replace(/[^a-zA-Z0-9_.-]/g,''):'github');return;
  }
  if(host==='linkedin.com'||host.endsWith('.linkedin.com')){navigate('browser','linkedin');return}
  if(host==='instagram.com'||host.endsWith('.instagram.com')){navigate('browser','instagram');return}
 }catch{}
 toast('Safari','Endereço disponível para GitHub, LinkedIn e Instagram.');
}

document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(['original','focused'].includes(b.dataset.portrait)){setPref('portrait',b.dataset.portrait);toast('Fotos','Preferência de retrato salva neste navegador.');return}
 if(b.dataset.codeRepo){const w=wins.get('code');w.data.repo=b.dataset.codeRepo;w.data.file='';renderWin('code');save();return}
 if(b.dataset.codeFile){const w=wins.get('code');w.data.file=b.dataset.codeFile;renderWin('code');save();return}
 if(b.dataset.nav){navigate(b.dataset.nav,b.dataset.dest);return}
 if(b.dataset.history){historyMove(b.dataset.history,+b.dataset.step);return}
 if(b.dataset.mode){const w=wins.get('clock');if(!w)return;w.data.mode=b.dataset.mode;
  if(b.dataset.mode!=='stopwatch'){setPref('clockStyle',b.dataset.mode==='digital'?'digital':'analog');refreshWidgetClock();updateClocks()}
  renderWin('clock');save();return}
 if(b.dataset.stop){const w=wins.get('clock'),d=w.data;
  if(b.dataset.stop==='toggle'){if(d.started){d.elapsed=elapsed(w);d.started=null}else d.started=Date.now()}
  if(b.dataset.stop==='reset'){d.started=null;d.elapsed=0;d.laps=[]}
  if(b.dataset.stop==='lap'&&d.started)d.laps=[...(d.laps||[]),elapsed(w)].slice(-30);
  renderWin('clock');save();return;
 }
 if(b.dataset.day!==undefined){const w=wins.get('calendar');w.data.day=+b.dataset.day;renderWin('calendar');save();return}
 if(b.dataset.month!==undefined){const w=wins.get('calendar');w.data.day=null;w.data.offset=+b.dataset.month===0?0:(w.data.offset||0)+ +b.dataset.month;renderWin('calendar');save();return}
 if(b.dataset.mail){navigate('mail',b.dataset.mail);return}
 if(b.dataset.setting){setPref('theme',b.dataset.setting);renderWin('settings');return}
 if(b.dataset.calc){calcKey(b.dataset.calc,wins.get('calculator'));return}
 if(b.hasAttribute('data-browser-go')){browserGo();return}
 if(b.hasAttribute('data-browser-back')){historyMove('browser',-1);return}
 if(b.dataset.wall&&wins.has('settings')&&!wins.get('settings').el.hidden)renderWin('settings');
});

