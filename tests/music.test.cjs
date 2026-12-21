const vm=require('vm'),fs=require('fs'),assert=require('assert');
const storage=new Map();
const ctx={document:{addEventListener(){},querySelector(){return null},getElementById(){return null}},window:{},
 URL,URLSearchParams,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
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
assert(run('musicView()').includes('Back In Black'));
assert.equal(run("musicCollectionTracks('guns').length"),3);
assert.equal(run("musicDedup([{id:'pAgnJDJN4VA',title:'Hello',artist:'A'},{id:'v2AC41dglnM',title:'Hello',artist:'A'}]).length"),1);
run("musicState.view='collections'");assert(run('musicView()').includes('Guns N’ Roses'));
run("musicState.view='collection:guns'");assert(run('musicView()').includes('November Rain'));
run("musicState.view='account'");assert(run('musicView()').includes('Conectar com Google'));
run("musicState.favorites.push('pAgnJDJN4VA');musicSave()");
assert(storage.has('jv-music-library-v1'));
(async()=>{
 await run("musicSearch('guns roses')");
 assert.equal(run('musicState.results.length'),3);
 await run("musicSearch('https://music.youtube.com/watch?v=v2AC41dglnM')");
 assert.equal(run('musicState.library[0].id'),'v2AC41dglnM');
 console.log('Playlists, biblioteca, deduplicação e busca verificados.');
})().catch(e=>{console.error(e);process.exitCode=1});
