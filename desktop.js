'use strict';
const $ = id => document.getElementById(id);
const icons = {
 about: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 projects: '<path d="M3 6h7l2 3h9v11H3z"/><path d="M3 6V4h7l2 2h7v3"/>',
 skills: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
 education: '<path d="m2 9 10-5 10 5-10 5zM6 12v5q6 5 12 0v-5m4-3v8"/>',
 contact: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
 terminal: '<path d="m4 6 6 6-6 6m9 0h7"/>',
 assistant: '<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 7V3m-5 11h.01m10 0h.01m-8 3h6"/>'
};
const apps = {
 about:['Sobre mim','about'],projects:['Projetos','projects'],skills:['Tecnologias','skills'],
 education:['Formação','education'],contact:['Contato','contact'],terminal:['Terminal','terminal'],assistant:['Assistente JV','assistant']
};
function icon(id){return '<span class="app-icon icon-'+id+'" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg></span>'}
document.querySelectorAll('.desktop-icons [data-open]').forEach(b=>{b.querySelector('.app-icon').outerHTML=icon(b.dataset.open)});
$('dock').innerHTML=Object.entries(apps).map(([id,[name]])=>'<button data-open="'+id+'" title="'+name+'" aria-label="'+name+'">'+icon(id)+'</button>').join('');
const projects=[
 ['J.V. Simulados','Plataforma de estudos para concursos com simulados por disciplina, revisão de erros, histórico e cronograma.','Java 21 · JavaFX · Flutter · SQLite','jv-simulados'],
 ['Calculadora CPL','Aplicação desktop para cálculos e operações específicas.','Java · Desktop · POO','CalculadoraCPL'],
 ['Projeto CRUD','Aplicação de cadastro, consulta, edição e exclusão de dados.','Flutter · Dart · CRUD','ProjetoCRUDFACUL'],
 ['TechStore','Projeto acadêmico de arquitetura de software e serviços.','Backend · APIs','TechStore'],
 ['JV Connect','Projeto de aplicativo social multiplataforma em desenvolvimento.','Mobile · Flutter','jv-connect']
];
const tech=['Java','Spring Boot','JavaFX','Flutter','Dart','JavaScript','HTML','CSS','PostgreSQL','SQLite','Firebase','Supabase','Git','GitHub','Linux','Windows','Bash','API REST'];
const action=(id,label)=>'<button class="action secondary" data-open="'+id+'">'+label+'</button>';
const link=(url,label)=>'<a class="action" href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const gh='https://github.com/Jvtopsilva090';
const linkedin='https://www.linkedin.com/in/jo%C3%A3o-vitor-ferreira-da-silva-5593ab224';
const email='mailto:jvtopdasilvinha0901@gmail.com';
const tags=arr=>'<div class="tags">'+arr.map(x=>'<span class="tag">'+x+'</span>').join('')+'</div>';
function aboutContent(){return '<div class="hero-card"><span class="avatar">JV</span><div><span class="status">● Aberto a oportunidades</span><h1>João Vitor Ferreira da Silva</h1><p>Desenvolvedor Backend & Mobile · Goiânia, GO</p></div></div><div class="actions">'+action('education','Formação')+action('contact','Contato')+link(gh,'GitHub')+'</div><h2>Sobre mim</h2><p>Sou desenvolvedor com foco em backend, aplicativos mobile e automação. Gosto de transformar problemas reais em sistemas eficientes usando Java, Flutter e bancos de dados.</p><h2>O que eu desenvolvo</h2><div class="cards">'+[['skills','Backend e APIs','Serviços, integração e dados.'],['projects','Aplicações','Sistemas desktop e mobile.'],['terminal','Automação','Scripts e ferramentas para Linux e Windows.']].map(([id,t,d])=>'<article class="card">'+icon(id)+'<h3>'+t+'</h3><p>'+d+'</p></article>').join('')+'</div>'}
function projectsContent(){return '<span class="eyebrow">Meu trabalho</span><h1>Projetos</h1><p>Explore meus projetos e seus repositórios.</p><div class="project-list">'+projects.map(([name,desc,stack,repo])=>'<article class="project-card"><span class="eyebrow">Projeto</span><h2>'+name+'</h2><p>'+desc+'</p>'+tags(stack.split(' · '))+'<div class="actions">'+link(gh+'/'+repo,'Ver GitHub')+(repo==='jv-simulados'?link(gh+'/'+repo+'/releases/latest','Releases'):'')+'</div></article>').join('')+'</div>'}
function content(id){
 switch(id){
 case 'about':return aboutContent();
 case 'projects':return projectsContent();
 case 'skills':return '<span class="eyebrow">Ferramentas</span><h1>Tecnologias</h1><p>Minha stack de desenvolvimento e ferramentas de trabalho.</p>'+tags(tech)+'<h2>Áreas de atuação</h2><div class="cards">'+[['skills','Backend','Java, APIs REST e integração.'],['projects','Mobile','Flutter e Dart.'],['terminal','Automação','Bash, Linux e Windows.']].map(([i,t,d])=>'<article class="card">'+icon(i)+'<h3>'+t+'</h3><p>'+d+'</p></article>').join('')+'</div>';
 case 'education':return '<span class="eyebrow">Trajetória</span><h1>Formação</h1><div class="project-card"><h2>Análise e Desenvolvimento de Sistemas</h2><p>PUC Goiás · Ensino a distância</p><p>Projetos acadêmicos com Java, testes unitários, arquitetura de software e desenvolvimento de aplicações.</p></div>'+tags(['Arquitetura','JUnit 5','APIs REST']);
 case 'contact':return '<span class="eyebrow">Conecte-se</span><h1>Contato</h1><p>Vamos conversar sobre oportunidades e projetos de tecnologia.</p><div class="actions">'+link(email,'Enviar e-mail')+link(linkedin,'LinkedIn')+link(gh,'GitHub')+link('https://www.instagram.com/jv_shelby_0901','Instagram')+'</div><p>Goiânia · Goiás · Brasil</p>';
 case 'terminal':return '<span class="eyebrow">Console interativo</span><h1>Terminal JV</h1><div class="terminal-screen" id="terminalLog"><p>JV Desktop 1.0</p><p>Digite help para ver os comandos.</p></div><form class="terminal-form" id="terminalForm"><input aria-label="Comando" id="command" autocomplete="off" placeholder="Digite um comando"><button class="action">Executar</button></form>';
 case 'assistant':return '<span class="eyebrow">Ajuda do portfólio</span><h1>Assistente JV</h1><p>Pergunte sobre projetos, tecnologias, formação ou contato.</p><div class="chat-log" id="chatLog" aria-live="polite"><div class="bubble">Olá! Posso orientar você pelas informações deste portfólio.</div></div><div class="actions">'+['Projetos','Tecnologias','Contato'].map(q=>'<button class="action secondary" data-question="'+q+'">'+q+'</button>').join('')+'</div><form class="chat-form" id="chatForm"><input aria-label="Sua pergunta" id="question" placeholder="Escreva uma pergunta" maxlength="300" required><button class="action">Enviar</button></form>';
 }
}
const windows=new Map();let z=10,active=null;
function focusWindow(id){
 const w=windows.get(id);if(!w)return;
 w.hidden=false;w.style.zIndex=++z;active=id;$('activeName').textContent=apps[id][0];
 windows.forEach((el,key)=>el.classList.toggle('inactive',key!==id));
}
function closeWindow(id){const w=windows.get(id);if(!w)return;w.remove();windows.delete(id);updateDock();restoreActive()}
function restoreActive(){let best=null;windows.forEach((w,id)=>{if(!w.hidden&&(!best||+w.style.zIndex>+best[1].style.zIndex))best=[id,w]});if(best)focusWindow(best[0]);else{active=null;$('activeName').textContent='Finder'}}
function updateDock(){document.querySelectorAll('#dock [data-open]').forEach(b=>b.classList.toggle('running',windows.has(b.dataset.open)))}
function openWindow(id){
 if(!apps[id])return;
 $('systemPanel').hidden=true;$('systemMenu').setAttribute('aria-expanded','false');
 if(windows.has(id)){focusWindow(id);return}
 const w=document.createElement('section');w.className='window';w.setAttribute('aria-label',apps[id][0]);
 const offset=windows.size%5;
 w.style.left='max(16px, calc((100% - min(760px, 70%)) / 2 + '+(offset*12)+'px))';
 w.style.top='max(12px, calc((100% - min(520px, 85%)) / 2 + '+(offset*10)+'px))';
 w.innerHTML='<div class="titlebar"><div class="traffic"><button class="close" aria-label="Fechar" title="Fechar">×</button><button class="minimize" aria-label="Minimizar" title="Minimizar">−</button><button class="maximize" aria-label="Maximizar" title="Maximizar">+</button></div><span class="window-title">'+apps[id][0]+'</span></div><div class="window-body"><div class="content">'+content(id)+'</div></div>';
 $('workspace').append(w);windows.set(id,w);focusWindow(id);updateDock();
 w.addEventListener('pointerdown',()=>focusWindow(id));
 w.querySelector('.close').onclick=()=>closeWindow(id);
 w.querySelector('.minimize').onclick=()=>{w.hidden=true;restoreActive()};
 const maximize=()=>w.classList.toggle('maximized');
 w.querySelector('.maximize').onclick=maximize;
 const bar=w.querySelector('.titlebar');bar.addEventListener('dblclick',e=>{if(!e.target.closest('button'))maximize()});
 bar.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||w.classList.contains('maximized')||innerWidth<=600)return;
  const area=$('workspace').getBoundingClientRect(),r=w.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,x=r.left-area.left,y=r.top-area.top;
  bar.setPointerCapture(e.pointerId);
  const move=ev=>{w.style.left=Math.max(0,Math.min(area.width-100,x+ev.clientX-sx))+'px';w.style.top=Math.max(0,Math.min(area.height-42,y+ev.clientY-sy))+'px'};
  const end=()=>{bar.removeEventListener('pointermove',move);bar.removeEventListener('pointerup',end);bar.removeEventListener('pointercancel',end)};
  bar.addEventListener('pointermove',move);bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
 });
 if(id==='terminal')bindTerminal();
 if(id==='assistant')bindChat();
}
function appendLine(container,text,cls){const p=document.createElement('p');p.textContent=text;if(cls)p.className=cls;container.append(p);container.scrollTop=container.scrollHeight}
function bindTerminal(){
 $('terminalForm').onsubmit=e=>{e.preventDefault();const input=$('command'),raw=input.value.trim(),cmd=raw.toLowerCase(),log=$('terminalLog');input.value='';if(!cmd)return;
 appendLine(log,'jv@desktop:~$ '+raw);
 const replies={help:'help · about · projects · skills · education · contact · clear',about:'João Vitor — Backend & Mobile',projects:projects.map(p=>p[0]).join('\n'),skills:tech.join(', '),education:'ADS · PUC Goiás',contact:'jvtopdasilvinha0901@gmail.com'};
 if(cmd==='clear'){log.replaceChildren();return}
 if(['about','projects','skills','education','contact'].includes(cmd))openWindow(cmd);
 appendLine(log,replies[cmd]||'Comando desconhecido. Digite help.');
 };
}
function ask(q){
 const log=$('chatLog');if(!log||!q.trim())return;
 const add=(s,cls)=>{const d=document.createElement('div');d.className='bubble '+cls;d.textContent=s;log.append(d)};
 add(q,'user');const t=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 let a='Posso ajudar com projetos, tecnologias, formação e contato. Escolha uma dessas opções.';
 if(/projet|simulad/.test(t))a='Os projetos incluem J.V. Simulados, Calculadora CPL, Projeto CRUD, TechStore e JV Connect. Abra Projetos no Dock para conferir os links.';
 else if(/tecn|stack|linguag|java|flutter/.test(t))a='João utiliza '+tech.join(', ')+'.';
 else if(/contat|email|linkedin/.test(t))a='Você pode acessar a janela Contato ou escrever para jvtopdasilvinha0901@gmail.com.';
 else if(/forma|faculd|puc|estud/.test(t))a='João estudou Análise e Desenvolvimento de Sistemas na PUC Goiás.';
 add(a,'');log.lastElementChild.scrollIntoView({block:'nearest'});
}
function bindChat(){$('chatForm').onsubmit=e=>{e.preventDefault();const q=$('question');ask(q.value);q.value=''}}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-open]');if(b)openWindow(b.dataset.open);
 const q=e.target.closest('[data-question]');if(q)ask(q.dataset.question);
 if(!e.target.closest('#systemPanel')&&!e.target.closest('#systemMenu')){$('systemPanel').hidden=true;$('systemMenu').setAttribute('aria-expanded','false')}
});
$('systemMenu').onclick=()=>{const p=$('systemPanel');p.hidden=!p.hidden;$('systemMenu').setAttribute('aria-expanded',String(!p.hidden))};
function lock(){ $('intro').hidden=true;$('desktop').hidden=true;$('lock').hidden=false;$('systemPanel').hidden=true;$('systemMenu').setAttribute('aria-expanded','false') }
function unlock(){ $('intro').hidden=true;$('lock').hidden=true;$('desktop').hidden=false;if(!windows.size)openWindow('about');try{sessionStorage.setItem('jv-visited','1')}catch{} }
let timer;
function intro(){clearInterval(timer);$('desktop').hidden=true;$('lock').hidden=true;$('intro').hidden=false;
 const start=Date.now();$('bootStatus').textContent='Iniciando ambiente · 0%';
 timer=setInterval(()=>{const p=Math.min(100,Math.round((Date.now()-start)/35));$('bootStatus').textContent='Iniciando ambiente · '+p+'%';if(p===100){clearInterval(timer);lock()}},80);
 const track=document.querySelector('.boot-track i');track.style.animation='none';void track.offsetWidth;track.style.animation='';
 const art=document.querySelector('.boot-art path');art.style.animation='none';void art.getBoundingClientRect();art.style.animation='';
}
$('skip').onclick=()=>{clearInterval(timer);lock()};
$('unlock').onclick=unlock;$('lockButton').onclick=lock;$('replay').onclick=intro;
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('lock').hidden)unlock();$('systemPanel').hidden=true;$('systemMenu').setAttribute('aria-expanded','false')}});
function clocks(){
 const d=new Date(),fmt=new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit'});
 $('menuClock').textContent=fmt.format(d);$('lockClock').textContent=fmt.format(d);
 $('lockDate').textContent=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long'}).format(d);
 $('hourHand').style.transform='translateX(-50%) rotate('+((d.getHours()%12)*30+d.getMinutes()/2)+'deg)';
 $('minuteHand').style.transform='translateX(-50%) rotate('+(d.getMinutes()*6)+'deg)';
 $('secondHand').style.transform='translateX(-50%) rotate('+(d.getSeconds()*6)+'deg)';
}
clocks();setInterval(clocks,1000);
let visited=false;try{visited=sessionStorage.getItem('jv-visited')==='1'}catch{}
if(visited||matchMedia('(prefers-reduced-motion: reduce)').matches)unlock();else intro();
