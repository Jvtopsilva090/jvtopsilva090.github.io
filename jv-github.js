'use strict';
// Navegação pública do GitHub dentro do JV Desktop.
const ghApi='https://api.github.com';
const ghRequests=new Map();
function isGhRoute(p){return p==='github'||p==='profile'||p==='gh-repos'||p==='gh-activity'||/^(repo|tree|file):/.test(p||'')}
function ghRoute(p){
 const raw=(p||'').replace(/^(repo|tree|file):/,'');
 const [repo,...parts]=raw.split('/');
 return {repo:repo||'',path:parts.join('/'),kind:(p||'').split(':')[0]};
}
function ghPath(path){return path.split('/').filter(Boolean).map(encodeURIComponent).join('/')}
function ghLink(id,page,label,cls='gh-button'){
 return '<button class="'+cls+'" data-nav="'+id+'" data-dest="'+escapeHTML(page)+'">'+label+'</button>';
}
function ghExternal(url,label){
 return '<a class="gh-button" href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
}
function ghShell(id,p){
 const repoRoute=/^(repo|tree|file):/.test(p);
 const route=ghRoute(p);
 const tabs=repoRoute?[['repo:'+route.repo,'Code'],['tree:'+route.repo+'/','Arquivos']]:[['github','Visão geral'],['gh-repos','Repositórios'],['gh-activity','Atividade']];
 const selected=repoRoute?(p.startsWith('repo:')?0:1):p==='gh-repos'?1:p==='gh-activity'?2:0;
 const win=wins.get(id);
 const tools='<div class="gh-tools"><button data-history="'+id+'" data-step="-1" aria-label="Voltar" '+(!win||win.hi===0?'disabled':'')+'>←</button><button data-history="'+id+'" data-step="1" aria-label="Avançar" '+(!win||win.hi>=win.history.length-1?'disabled':'')+'>→</button></div>';
 return '<div class="gh-app"><div class="gh-top">'+tools+'<span class="gh-mark">'+svg('github')+'</span><strong>GitHub</strong><span class="gh-public">Público</span><div class="gh-top-actions">'+ghExternal(repoRoute?ghURL+'/'+ghPath(route.repo):ghURL,'Abrir no GitHub')+'</div></div><nav class="gh-tabs" aria-label="Navegação GitHub">'+tabs.map(([page,label],i)=>ghLink(id,page,label,'gh-tab'+(i===selected?' selected':''))).join('')+'</nav><div id="ghPanel" class="gh-panel"><div class="gh-loading" role="status"><i></i> Carregando GitHub…</div></div></div>';
}
async function ghGet(path){
 const url=ghApi+path,now=Date.now(),cached=ghRequests.get(url);
 if(cached&&now-cached.at<180000)return cached.promise;
 const promise=fetch(url,{headers:{Accept:'application/vnd.github+json'},...(typeof AbortSignal!=='undefined'&&AbortSignal.timeout?{signal:AbortSignal.timeout(15000)}:{})}).then(r=>{
  if(!r.ok){const e=new Error(r.status===403||r.status===429?'Limite de consultas do GitHub atingido. Tente novamente mais tarde.':'GitHub respondeu com erro '+r.status+'.');e.status=r.status;throw e}
  return r.json();
 }).catch(e=>{ghRequests.delete(url);throw e});
 ghRequests.set(url,{at:now,promise});return promise;
}
function ghDecode(data){
 if(data.encoding!=='base64'||!data.content||data.size>200000)return null;
 try{return new TextDecoder().decode(Uint8Array.from(atob(data.content.replace(/\s/g,'')),c=>c.charCodeAt(0)))}catch{return null}
}
function ghSafeUrl(s){try{const u=new URL(s);return u.protocol==='https:'?u.href:null}catch{return null}}
function ghInline(s){
 return escapeHTML(s).replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,(_,label,url)=>{
  const safe=ghSafeUrl(url.replace(/&amp;/g,'&'));return safe?'<a href="'+escapeHTML(safe)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>':label;
 }).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>');
}
function ghMarkdown(text){
 let out='',code=false,list=false;
 for(const line of String(text).slice(0,150000).split('\n')){
  if(/^\s*\x60\x60\x60/.test(line)){if(list){out+='</ul>';list=false}out+=code?'</code></pre>':'<pre><code>';code=!code;continue}
  if(code){out+=escapeHTML(line)+'\n';continue}
  if(/<img\b/i.test(line)){
   for(const tag of line.match(/<img\b[^>]*>/gi)||[]){
    const src=tag.match(/\bsrc=["']([^"']+)["']/i)?.[1],alt=tag.match(/\balt=["']([^"']*)["']/i)?.[1]||'Imagem do README';
    const safe=ghSafeUrl(src);
    if(safe&&/^(raw\.githubusercontent\.com|github-readme-stats\.vercel\.app|readme-typing-svg\.demolab\.com|img\.shields\.io|komarev\.com|github-readme-streak-stats\.herokuapp\.com|github\.com)$/.test(new URL(safe).hostname))
     out+='<img class="gh-readme-image" src="'+escapeHTML(safe)+'" alt="'+escapeHTML(alt)+'" loading="lazy">';
   }
   continue;
  }
  const htmlHeading=line.match(/<h([1-6])[^>]*>([^<>]+)<\/h[1-6]>/i);
  if(htmlHeading){out+='<h'+htmlHeading[1]+'>'+escapeHTML(htmlHeading[2])+'</h'+htmlHeading[1]+'>';continue}
  const item=line.match(/^\s*[-*+]\s+(.+)/),heading=line.match(/^(#{1,6})\s+(.+)/);
  if(!item&&list){out+='</ul>';list=false}
  if(item){if(!list){out+='<ul>';list=true}out+='<li>'+ghInline(item[1])+'</li>'}
  else if(heading){const n=Math.min(6,heading[1].length+1);out+='<h'+n+'>'+ghInline(heading[2])+'</h'+n+'>'}
  else if(line.trim()&&!/^\s*(!\[|<)/.test(line))out+='<p>'+ghInline(line)+'</p>';
 }
 if(list)out+='</ul>';if(code)out+='</code></pre>';return out;
}
function ghRepoCard(r,id){
 const topics=(r.topics||[]).slice(0,4).map(t=>'<span class="gh-topic">'+escapeHTML(t)+'</span>').join('');

 const name=escapeHTML(r.name);
 return '<article class="gh-repo-card" data-name="'+name+'" data-language="'+escapeHTML(r.language||'')+'" data-stars="'+(r.stargazers_count||0)+'" data-updated="'+(Date.parse(r.updated_at)||0)+'"><div class="gh-repo-title">'+ghLink(id,'repo:'+r.name,name,'gh-text-link')+'<span class="gh-pill">'+(r.private?'Privado':'Público')+'</span></div><p>'+escapeHTML(r.description||'Sem descrição disponível.')+'</p><div class="gh-repo-meta"><span><i></i>'+escapeHTML(r.language||'Sem linguagem')+'</span><span>☆ '+(r.stargazers_count||0)+'</span><span>⑂ '+(r.forks_count||0)+'</span><span>◷ '+escapeHTML(new Date(r.updated_at).toLocaleDateString('pt-BR'))+'</span></div><div class="gh-topics">'+topics+'</div></article>';
}
async function ghRepos(){
 const pages=[];
 for(let i=1;i<=5;i++){const list=await ghGet('/users/'+ghUser+'/repos?sort=updated&per_page=100&page='+i);pages.push(...list);if(list.length<100)break}
 return pages;
}
function ghRepoList(repos,id){return repos.length?repos.map(r=>ghRepoCard(r,id)).join(''):'<p>Nenhum repositório encontrado.</p>'}
function ghProfile(data,repos,readme,id){
 const featured=[...repos].sort((a,b)=>(b.stargazers_count-a.stargazers_count)||String(b.updated_at).localeCompare(String(a.updated_at))).slice(0,4);
 return '<div class="gh-profile"><aside class="gh-profile-side">'+portrait('gh-avatar')+'<h1>João Vitor Ferreira da Silva</h1><p class="gh-login">'+escapeHTML(data.login||ghUser)+'</p><p>'+escapeHTML(data.bio||'Desenvolvedor Backend & Mobile')+'</p><p class="gh-profile-detail">'+(typeof profileAge==='function'?profileAge()+' anos · ':'')+'Formado em ADS pela PUC Goiás</p>'+ghLink(id,'gh-repos','Explorar repositórios','gh-button gh-wide')+'<p class="gh-profile-detail">⌖ '+escapeHTML(data.location||'Goiânia, GO')+'</p><p class="gh-profile-detail">Membro desde '+escapeHTML(new Date(data.created_at).getFullYear())+'</p><p class="gh-profile-detail">◎ '+(data.followers||0)+' seguidores · '+(data.following||0)+' seguindo</p></aside><div class="gh-profile-main"><div class="gh-stats"><span><b>'+repos.length+'</b> repositórios</span><span><b>'+repos.reduce((n,r)=>n+(r.stargazers_count||0),0)+'</b> estrelas</span><span><b>'+repos.reduce((n,r)=>n+(r.forks_count||0),0)+'</b> forks</span></div><article class="gh-readme"><div class="gh-readme-label">'+escapeHTML(ghUser)+' / README.md</div>'+(readme?ghMarkdown(readme):'<h2>Olá, sou João Vitor 👋</h2><p>Desenvolvedor com foco em backend, aplicativos mobile e automação em Goiânia.</p><h3>Tecnologias</h3>'+tags(skills))+'</article><div class="gh-section-heading"><h2>Destaques</h2>'+ghLink(id,'gh-repos','Ver todos','gh-text-link')+'</div><div class="gh-repo-grid">'+ghRepoList(featured,id)+'</div></div></div>';
}
function ghRepoListView(repos,id){
 const languages=[...new Set(repos.map(r=>r.language).filter(Boolean))].sort();
 return '<div class="gh-list-head"><h2>Repositórios</h2><span class="gh-pill" id="ghResultCount">'+repos.length+'</span></div><div class="gh-filters"><label class="gh-search-label">Buscar<input class="field" id="ghFilter" placeholder="Nome, descrição ou tecnologia…"></label><label class="gh-search-label">Linguagem<select class="field" id="ghLanguage"><option value="">Todas</option>'+languages.map(l=>'<option>'+escapeHTML(l)+'</option>').join('')+'</select></label><label class="gh-search-label">Ordenar<select class="field" id="ghSort"><option value="updated">Atualização</option><option value="stars">Estrelas</option><option value="name">Nome</option></select></label></div><div id="ghRepoList" class="gh-list">'+ghRepoList(repos,id)+'</div><p id="ghNoResults" hidden>Nenhum repositório corresponde aos filtros.</p>';
}
function ghFilterList(panel){
 const q=panel.querySelector('#ghFilter')?.value.toLowerCase().trim()||'',lang=panel.querySelector('#ghLanguage')?.value||'',sort=panel.querySelector('#ghSort')?.value||'updated';
 const list=panel.querySelector('#ghRepoList');if(!list)return;
 const cards=[...list.querySelectorAll('.gh-repo-card')];let count=0;
 for(const card of cards){card.hidden=!card.textContent.toLowerCase().includes(q)||!!(lang&&card.dataset.language!==lang);if(!card.hidden)count++}
 cards.sort((a,b)=>sort==='name'?a.dataset.name.localeCompare(b.dataset.name):sort==='stars'?Number(b.dataset.stars)-Number(a.dataset.stars):Number(b.dataset.updated)-Number(a.dataset.updated));
 cards.forEach(card=>list.appendChild(card));
 panel.querySelector('#ghResultCount').textContent=count;
 panel.querySelector('#ghNoResults').hidden=count!==0;
}
function ghCrumbs(id,repo,path){
 const parts=path.split('/').filter(Boolean);let acc='';
 return '<div class="gh-crumbs">'+ghLink(id,'github',escapeHTML(ghUser),'gh-text-link')+' / '+ghLink(id,'repo:'+repo,escapeHTML(repo),'gh-text-link')+parts.map((part,i)=>{acc+=(acc?'/':'')+part;return ' / '+ghLink(id,(i===parts.length-1?'tree:':'tree:')+repo+'/'+acc,escapeHTML(part),'gh-text-link')}).join('')+'</div>';
}
function ghFileRows(items,id,repo,path){
 const parent=path.split('/').filter(Boolean).slice(0,-1).join('/');
 const row=(label,route,folder)=>'<button class="gh-file-row" data-nav="'+id+'" data-dest="'+escapeHTML(route)+'"><span class="gh-file-icon">'+svg(folder?'projects':'documents')+'</span><span>'+escapeHTML(label)+'</span><span class="gh-row-arrow">›</span></button>';
 return '<div class="gh-files">'+(path?row('..','tree:'+repo+'/'+parent,true):'')+items.filter(x=>x.type==='dir'||x.type==='file').sort((a,b)=>(b.type==='dir')-(a.type==='dir')||a.name.localeCompare(b.name)).map(x=>row(x.name,(x.type==='dir'?'tree:':'file:')+repo+'/'+x.path,x.type==='dir')).join('')+'</div>';
}
async function loadGithubPanel(id,w){
 const panel=w.el.querySelector('#ghPanel');if(!panel)return;
 const p=w.page==='profile'?'github':w.page;
 try{
  let html='';
  if(p==='github'){
   const [user,repos,readme]=await Promise.all([ghGet('/users/'+ghUser),ghRepos(),ghGet('/repos/'+ghUser+'/'+ghUser+'/readme').then(ghDecode).catch(()=>null)]);
   html=ghProfile(user,repos,readme,id);
  }else if(p==='gh-repos'){html=ghRepoListView(await ghRepos(),id)}
  else if(p==='gh-activity'){
   const events=await ghGet('/users/'+ghUser+'/events/public?per_page=30');
   html='<h2>Atividade pública</h2>'+(events.length?'<div class="gh-events">'+events.map(e=>'<article><b>'+escapeHTML(e.type.replace(/Event$/,''))+'</b><p>'+escapeHTML(e.repo?.name||'GitHub')+' · '+escapeHTML(new Date(e.created_at).toLocaleString('pt-BR'))+'</p></article>').join('')+'</div>':'<p>Nenhuma atividade pública recente.</p>');
  }else{
   const {repo,path,kind}=ghRoute(p);if(!/^[\w.-]+$/.test(repo)||path.split('/').some(x=>x==='..'||x==='.' ))throw Error('Caminho inválido.');
   const base='/repos/'+ghUser+'/'+encodeURIComponent(repo);
   const info=await ghGet(base);
   const crumbs=ghCrumbs(id,repo,kind==='file'?path.split('/').slice(0,-1).join('/'):path);
   const summary='<div class="gh-repo-summary">'+crumbs+'<div class="gh-repo-title"><h2>'+escapeHTML(info.name)+'</h2><span class="gh-pill">Público</span></div><p>'+escapeHTML(info.description||'Repositório público')+'</p><div class="gh-repo-meta"><span><i></i>'+escapeHTML(info.language||'Código')+'</span><span>☆ '+(info.stargazers_count||0)+'</span><span>⑂ '+(info.forks_count||0)+'</span></div><div class="gh-topics">'+(info.topics||[]).map(t=>'<span class="gh-topic">'+escapeHTML(t)+'</span>').join('')+'</div><div class="gh-repo-actions">'+ghExternal('https://github.com/'+ghUser+'/'+ghPath(repo)+'/commits/'+encodeURIComponent(info.default_branch||'main'),'Commits')+ghExternal('https://github.com/'+ghUser+'/'+ghPath(repo)+'/releases','Releases')+ghExternal('https://github.com/'+ghUser+'/'+ghPath(repo)+'/issues','Issues')+'</div></div>';
   const contents=await ghGet(base+'/contents'+(path?'/'+ghPath(path):''));
   if(Array.isArray(contents)){
    const readme=kind==='repo'?await ghGet(base+'/readme').then(ghDecode).catch(()=>null):null;
    html=summary+'<div class="gh-section-heading"><h2>Arquivos</h2><span class="gh-pill">'+escapeHTML(info.default_branch||'main')+'</span></div>'+ghFileRows(contents,id,repo,path)+(readme?'<article class="gh-readme"><div class="gh-readme-label">README.md</div>'+ghMarkdown(readme)+'</article>':'');
   }else{
    const content=ghDecode(contents);
    html=summary+'<div class="gh-section-heading"><h2>'+escapeHTML(contents.name)+'</h2>'+ghExternal('https://github.com/'+ghUser+'/'+ghPath(repo+'/blob/'+(info.default_branch||'main')+'/'+path),'Ver no GitHub')+'</div>'+(content!==null?'<pre class="gh-code"><code>'+escapeHTML(content)+'</code></pre>':'<p>Prévia indisponível para este arquivo.</p>');
   }
  }
  if(panel.isConnected)panel.innerHTML=html;
 }catch(e){
  if(panel.isConnected)panel.innerHTML='<div class="gh-error"><b>Não foi possível carregar o GitHub</b><p>'+escapeHTML(e.message||'Verifique sua conexão.')+'</p><button class="gh-button" data-gh-retry="'+id+'">Tentar novamente</button> '+ghExternal(ghURL,'Abrir no GitHub')+'</div>';
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-gh-retry]');if(b){const id=b.dataset.ghRetry,w=wins.get(id);if(w)renderWin(id)}
});
document.addEventListener('input',e=>{
 if(e.target.id==='ghFilter')ghFilterList(e.target.closest('.gh-panel'));
});
document.addEventListener('change',e=>{
 if(['ghLanguage','ghSort'].includes(e.target.id))ghFilterList(e.target.closest('.gh-panel'));
});
