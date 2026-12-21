'use strict';
function socialQrCards(){
 const entries=[['github','GitHub',ghURL],['linkedin','LinkedIn',social.linkedin],['instagram','Instagram',social.instagram]];
 return '<section class="social-qr"><h2>Redes sociais</h2><div class="qr-grid">'+entries.map(([id,label,url])=>'<article class="qr-card"><img src="assets/qr-'+id+'.svg" alt="QR Code de '+label+'" loading="lazy"><b>'+label+'</b><a href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer">Visitar ↗</a></article>').join('')+'</div></section>';
}
function bindContactForm(w){
 const form=$('mailForm'),status=$('mailStatus'),fallback=$('mailFallback');
 const values=()=>Object.fromEntries(new FormData(form).entries());
 fallback.onclick=()=>{
  if(!form.reportValidity())return;
  const v=values(),body=v.message+'\n\n'+v.name+'\n'+v.email;
  location.href='mailto:'+email+'?subject='+encodeURIComponent(v.subject)+'&body='+encodeURIComponent(body);
  status.textContent='Mensagem preparada no aplicativo de e-mail.';
 };
 form.onsubmit=async e=>{
  e.preventDefault();const v=values(),submit=form.querySelector('[type=submit]');
  submit.disabled=true;status.textContent='Enviando…';
  try{
   const r=await fetch('https://formsubmit.co/ajax/'+email,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:v.name,email:v.email,_replyto:v.email,_subject:v.subject,message:v.message})});
   if(!r.ok)throw Error('HTTP '+r.status);
   const result=await r.json();
   if(result.success===false||result.success==='false')throw Error('Envio recusado');
   w.data.sent=[...(w.data.sent||[]),{date:Date.now()}].slice(-20);save();
   status.textContent='Solicitação recebida pelo serviço de contato. Se for o primeiro envio, o destinatário precisa ativar o formulário por e-mail.';
   form.reset();
  }catch{status.textContent='Não foi possível confirmar o envio. Tente novamente ou use Abrir no e-mail.'}
  finally{submit.disabled=false}
 };
}
Object.assign(paths,{
 finder:'<path d="M3 6h7l2 3h9v11H3z"/><path d="M12 9v11M6 13h2m8 0h2"/>',
 browser:'<circle cx="12" cy="12" r="9"/><path d="m16.5 7.5-3 6-6 3 3-6z"/><path d="M12 4v1m8 7h-1m-7 8v-1m-8-7h1"/>',
 mail:'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m3 7 9 7 9-7"/>',
 terminal:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 1h5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v5m10-5v5M3 10h18m-14 4h3m4 0h3m-10 4h3"/>',
 wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r="1"/>',
 moon:'<path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5z"/>'
});
document.addEventListener('DOMContentLoaded',()=>{
 $('quickGithub').innerHTML=svg('github');$('quickGithub').onclick=()=>openWin('github');
 $('networkButton').innerHTML=svg('wifi');$('networkButton').onclick=showControl;
 $('themeButton').innerHTML=svg('moon');$('themeButton').onclick=()=>runAction('!theme');
 const update=()=>{$('networkButton').title=navigator.onLine?'Conectado à rede':'Sem conexão';$('networkButton').classList.toggle('offline',!navigator.onLine)};
 update();window.addEventListener('online',update);window.addEventListener('offline',update);
});
