// Original SVG illustrations for the project cards.
const fs=require('fs'),path=require('path');
const out=path.join(__dirname,'../assets');
const specs=[
 {id:'jv-simulados',title:'J.V. Simulados',tag:'ESTUDOS',a:'#19294e',b:'#345e91',accent:'#70d4f6',kind:'quiz'},
 {id:'calculadora-cpl',title:'Calculadora CPL',tag:'JAVA DESKTOP',a:'#27324b',b:'#526c9e',accent:'#a8c2ff',kind:'calc'},
 {id:'projeto-crud',title:'Projeto CRUD',tag:'FLUTTER',a:'#123d49',b:'#257b85',accent:'#8ee8d6',kind:'data'},
 {id:'techstore',title:'TechStore',tag:'ARQUITETURA',a:'#332952',b:'#6953a2',accent:'#c9b5ff',kind:'service'}
];
const rect=(x,y,w,h,r,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const text=(x,y,s,size,fill,weight=500)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" fill="${fill}" font-weight="${weight}">${s}</text>`;
for(const s of specs){
 let ui=rect(506,46,424,268,17,'#122039','opacity=".30"')+rect(500,38,424,268,17,'#f4f7ff')+rect(500,38,424,34,17,'#d9e3f2')+rect(500,56,424,16,0,'#d9e3f2');
 for(let i=0;i<3;i++)ui+=`<circle cx="${520+i*15}" cy="55" r="4" fill="${['#ed827f','#eab660','#65b89a'][i]}"/>`;
 ui+=text(580,60,s.title,13,'#485779',600);
 const ink='#344567',muted='#a9bad4',light='#e0e9f7',brand=s.b;
 if(s.kind==='quiz'){
  ui+=rect(516,86,92,202,9,light)+text(527,108,'Estudos',14,ink,700);
  for(let i=0;i<4;i++)ui+=rect(527,124+i*23,62-(i%2)*10,5,3,muted);
  ui+=text(629,105,'Simulado',20,ink,700)+rect(630,118,267,6,3,light)+rect(630,118,173,6,3,brand);
  for(let i=0;i<3;i++)ui+=rect(630,139+i*42,265,32,7,i===1?'#c6e9f9':light)+`<circle cx="646" cy="${155+i*42}" r="6" fill="${i===1?brand:muted}"/>`+rect(660,152+i*42,175-i*19,5,3,muted);
 }else if(s.kind==='calc'){
  ui+=rect(585,83,250,205,12,light)+rect(598,94,224,42,6,'#344567')+text(754,123,'128.50',21,'#d8ebff',700);
  for(let r=0;r<3;r++)for(let c=0;c<4;c++)ui+=rect(599+c*56,147+r*42,48,34,6,c===3?brand:'#f9fbff')+text(616+c*56,169+r*42,[['7','8','9','÷'],['4','5','6','×'],['1','2','3','+']][r][c],17,c===3?'#fff':ink,700);
 }else if(s.kind==='data'){
  ui+=text(524,105,'Registros',20,ink,700)+rect(798,82,102,28,7,brand)+text(813,101,'+ Novo',13,'#fff',700);
  for(let i=0;i<4;i++)ui+=rect(523,122+i*39,377,31,6,i===0?light:'#eaf0f8')+rect(533,133+i*39,16,10,3,brand)+rect(563,135+i*39,95+i*13,5,3,muted)+rect(823,133+i*39,63,10,5,'#9dd9cb');
 }else{
  ui+=text(524,105,'Serviços',20,ink,700);
  ui+='<g stroke="#9aabc7" stroke-width="2" fill="none"><path d="M710 151v20H582v19M710 171v19M710 171h128v19"/></g>';
  ui+=rect(654,119,112,35,7,brand)+text(676,141,'Gateway',14,'#fff',700);
  ['Pedidos','Catálogo','Dados'].forEach((v,i)=>{ui+=rect(529+i*128,190,105,52,7,light)+text(540+i*128,220,v,14,ink,700)});
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 360" role="img" aria-label="Ilustração de ${s.title}"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="${s.a}"/><stop offset="1" stop-color="${s.b}"/></linearGradient><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#fff" opacity=".09"/></pattern></defs><path fill="url(#bg)" d="M0 0h1000v360H0z"/><path fill="url(#grid)" d="M0 0h1000v360H0z"/><circle cx="900" cy="20" r="190" fill="${s.accent}" opacity=".08"/><path d="M0 330Q250 240 476 360H0Z" fill="${s.accent}" opacity=".12"/>${rect(38,68,136,26,13,s.accent,'opacity=".2"')}${text(50,86,s.tag,12,s.accent,700)}${text(38,156,s.title,37,'#fff',700)}${text(39,190,'Projeto • JV Desktop',17,s.accent,500)}<path d="M39 221h85" stroke="${s.accent}" stroke-width="4" stroke-linecap="round"/>${ui}</svg>`;
 fs.writeFileSync(path.join(out,'banner-'+s.id+'.svg'),svg);
}
