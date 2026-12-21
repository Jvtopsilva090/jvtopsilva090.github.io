const vm=require('vm'),fs=require('fs'),assert=require('assert');
const store=new Map(),elements=new Map();
const doc={addEventListener(){},getElementById(id){if(!elements.has(id))elements.set(id,{textContent:''});return elements.get(id)}};
const ctx={document:doc,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},Date,Intl,Map,TextDecoder,Uint8Array,console};
vm.createContext(ctx);for(const f of ['desktop.js','jv-apps.js','jv-github.js','jv-guide.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
for(const id of run('Object.keys(apps)')){
 const html=run("renderApp("+JSON.stringify(id)+",{page:defaultPage("+JSON.stringify(id)+"),data:{},history:[],hi:0})");
 assert(html.length>10,id);
}
for(const p of ['about','education','achievements','projects','skills','documents','applications','featured','opensource','learning','contact','help'])assert(run('finderPage('+JSON.stringify(p)+')').length>10,p);
assert(run("resumeView()").includes('data:application/pdf;base64,JVBER'));
assert(run("clockView({data:{mode:'digital'}})").includes('digital-face'));
assert(run("clockView({data:{mode:'stopwatch'}})").includes('stopwatchValue'));
assert.equal(run('formatStop(62340)'),'01:02.34');
run("localStorage.setItem('jv-desktop-note','nota salva')");assert.equal(run('readNote()'),'nota salva');
assert(run("projectCards()").includes('project-art'));
assert(!run("finderPage('about')").includes('undefined'));
assert(run("finderPage('about')").includes('profile-hero'));
for(const f of ['assets/joao-vitor-profile.webp','assets/goiania-evening.webp'])assert(fs.existsSync(f),f);
assert(run("portrait()").includes('assets/joao-vitor-profile.webp'));
assert(run("browserPage('github',{page:'profile'})").includes('ghPanel'));
assert(run("browserPage('browser',{page:'repo:TechStore'})").includes('gh-tabs'));
assert.equal(run("ghRoute('file:TechStore/src/Main.java').path"),'src/Main.java');
assert(run("ghMarkdown('# Título')").includes('Título'));
assert(!run("ghMarkdown('<script>alert(1)</script>')").includes('<script>'));
assert(run("guideReply('Quero ver o GitHub').actions[0][1]")==='github');
assert(run("guideView({data:{}})").includes('assistantForm'));
console.log('Aplicativos, GitHub, guia, PDF, relógio e imagens verificados.');
