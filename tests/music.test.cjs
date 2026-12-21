const vm=require('vm'),fs=require('fs'),assert=require('assert');
const storage=new Map();
const ctx={document:{addEventListener(){},querySelector(){return null}},window:{},URL,URLSearchParams,
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
 svg(){return '<svg></svg>'},escapeHTML:s=>String(s),renderApp(){return ''},bindApp(){},closeWin(){},console};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('jv-music.js','utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
assert.equal(run("musicVideoId('https://music.youtube.com/watch?v=pAgnJDJN4VA')"),'pAgnJDJN4VA');
assert.equal(run("musicVideoId('https://youtu.be/v2AC41dglnM')"),'v2AC41dglnM');
assert.equal(run("musicVideoId('https://evil.example/watch?v=pAgnJDJN4VA')"),'');
assert.equal(run("musicVideoId('BackInBlack')"),'');
assert.equal(run('musicClock(125)'),'2:05');
assert(run('musicShell()').includes('jmSearchForm'));
assert(run("musicView()").includes('Back In Black'));
run("musicState.favorites.push('pAgnJDJN4VA');musicSave()");
assert(storage.has('jv-music-library-v1'));
(async()=>{
 await run("musicSearch('Thunderstruck')");
 assert.equal(run('musicState.results.length'),2);
 await run("musicSearch('https://music.youtube.com/watch?v=v2AC41dglnM')");
 assert.equal(run('musicState.library[0].id'),'v2AC41dglnM');
 console.log('Biblioteca, links e busca de música verificados.');
})().catch(e=>{console.error(e);process.exitCode=1});
