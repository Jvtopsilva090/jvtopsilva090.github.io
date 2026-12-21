const vm=require('vm'),fs=require('fs'),assert=require('assert');
const store=new Map(),elements=new Map();
const doc={addEventListener(){},getElementById(id){if(!elements.has(id))elements.set(id,{textContent:''});return elements.get(id)}};
const ctx={document:doc,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},Date,Intl,Map,TextDecoder,Uint8Array,console,window:{addEventListener(){}}};
vm.createContext(ctx);for(const f of ['jv-wall-videos.js','desktop.js','jv-visuals.js','jv-apps.js','jv-github.js','jv-guide.js','jv-polish.js','jv-extras.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
for(const id of run('Object.keys(apps)')){
 const html=run("renderApp("+JSON.stringify(id)+",{page:defaultPage("+JSON.stringify(id)+"),data:{},history:[],hi:0})");
 assert(html.length>10,id);
}
for(const p of ['about','education','achievements','projects','skills','documents','applications','featured','opensource','learning','contact','help'])assert(run('finderPage('+JSON.stringify(p)+')').length>10,p);
assert(run("resumeView()").includes('assets/Joao_Vitor_Curriculo.pdf'));
run("prefs.clockStyle='digital'");assert(run("clockView({data:{}})").includes('digital-face'));
run("prefs.clockStyle='analog'");assert(run("clockView({data:{}})").includes('data-dial'));
assert(run("clockView({data:{mode:'stopwatch'}})").includes('stopwatchValue'));
assert.equal(run('formatStop(62340)'),'01:02.34');
run("localStorage.setItem('jv-desktop-note','nota salva')");assert.equal(run('readNote()'),'nota salva');
assert(run("projectCards()").includes('project-banner'));
assert(!run("finderPage('about')").includes('undefined'));
assert(run("finderPage('about')").includes('profile-hero'));
for(const f of ['assets/joao-vitor-profile.webp','assets/goiania-evening.webp'])assert(fs.existsSync(f),f);
assert(run("portrait()").includes('assets/joao-vitor-portrait-v2.webp'));
for(const f of ['Joao_Vitor_Curriculo.pdf','qr-github.svg','qr-linkedin.svg','qr-instagram.svg'])assert(fs.existsSync('assets/'+f),f);
assert(run('socialQrCards()').includes('qr-github.svg'));
assert(run("browserPage('github',{page:'profile'})").includes('ghPanel'));
assert(run("browserPage('browser',{page:'repo:TechStore'})").includes('gh-tabs'));
assert.equal(run("ghRoute('file:TechStore/src/Main.java').path"),'src/Main.java');
assert(run("ghMarkdown('# Título')").includes('Título'));
assert(!run("ghMarkdown('<script>alert(1)</script>')").includes('<script>'));
assert(run("guideReply('Quero ver o GitHub').actions[0][1]")==='github');
assert(run("guideView({data:{}})").includes('assistantForm'));
console.log('Aplicativos, GitHub, guia, PDF, relógio e imagens verificados.');

assert(run("birthday(0,9)"));assert(!run("birthday(1,9)"));
assert(run("wallCards()").includes('data-preview="aurora"'));
assert(run("projectCards()").includes('icon-jv-simulados.webp'));
for(const f of ['wall-aurora.svg','wall-midnight.svg','wall-sunset.svg','banner-jv-simulados.svg','banner-calculadora-cpl.svg','banner-projeto-crud.svg','banner-techstore.svg'])assert(fs.existsSync('assets/'+f),f);

assert(run("wallCards()").includes('data-preview="northern"'));
assert.equal(run('motionOptions()'),'');
for(const f of ['wall-northern-lights.jpg','wall-neon-city.jpg','wall-golden-valley.jpg','wall-violet-glass.jpg'])assert(fs.existsSync('assets/'+f),f);

assert(!run("wallCards()").includes('data-wall="astronauta"'));
assert.equal(run("Object.keys(videoWalls).length"),3);
for(const id of run("Object.keys(videoWalls)"))for(const ext of ['jpg','mp4'])assert(fs.existsSync('assets/wall-motion/'+id+'.'+ext),id+'.'+ext);

assert(!run("Object.hasOwn(videoWalls,'metropole-neon')"));
assert(run("videoWallPath('cidade-neon','mp4')").includes('v=4.1.0'));

assert(run("wallCards()").includes('data-wall-library="animated"'));
for(const id of ['cidade-neon','fitas-de-luz','serra-por-do-sol'])assert(run("Object.hasOwn(videoWalls,"+JSON.stringify(id)+")"));
run('renderCastleCode(0)');const firstCode=elements.get('castleCodeText').innerHTML;
run('renderCastleCode(.5)');const midCode=elements.get('castleCodeText').innerHTML;
run('renderCastleCode(1)');assert(midCode.length>firstCode.length);assert(elements.get('castleCodeText').innerHTML.length>midCode.length);
assert.equal(elements.get('castleProgress').textContent,'100%');

assert(run("wallCards()").includes('data-wall-library="static"'));
assert(run("wallCards()").includes('data-wall-library="animated"'));
assert.deepEqual(Array.from(run("Object.keys(videoWalls)")),['cidade-neon','fitas-de-luz','serra-por-do-sol']);
assert(run("ghRepoListView([{name:'demo',language:'Java',updated_at:'2026-01-01'}],'github')").includes('ghLanguage'));
assert(run("ghRepoCard({name:'demo',language:'Java',updated_at:'2026-01-01',topics:['backend']},'github')").includes('gh-topic'));
assert(fs.readFileSync('desktop.css','utf8').includes('data-video-ready=true'));
assert(!fs.readFileSync('jv-wall-videos.js','utf8').includes("getElementById('lock')?.hidden"));
console.log('Galeria animada, vidro e filtros GitHub verificados.');

assert.equal(run('profileAge(new Date(2027,0,8))'),22);
assert.equal(run('profileAge(new Date(2027,0,9))'),23);
assert(run("renderApp('photos',{data:{}})").includes('Enquadramento aproximado'));
assert(!run("renderApp('photos',{data:{}})").includes('Foto original'));
assert(run("renderApp('music',{data:{}})").includes('data-music-play'));
assert(run("renderApp('trash',{data:{}})").includes('versionList'));
assert(fs.readFileSync('desktop.css','utf8').includes('data-ui-motion=reduce'));
assert(fs.readFileSync('index.html','utf8').includes('jv-extras.js'));
console.log('Entrada, idade, música, fotos e versões verificados.');
