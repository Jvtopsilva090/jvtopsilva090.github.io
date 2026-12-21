'use strict';
// Guia local com respostas e atalhos para as seções do portfólio.
function guideReply(question){
 const q=question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const suggestions=[
  [/github|repositorio|codigo aberto/, 'Você pode explorar meu perfil, repositórios e arquivos no GitHub integrado.', [['Abrir GitHub','github','profile'],['Ver repositórios','github','gh-repos']]],
  [/simulad/, 'J.V. Simulados é uma plataforma de estudos com questões, histórico e revisão de erros.', [['Ver projeto','browser','repo:jv-simulados']]],
  [/projet|portfolio|app/, 'Conheça meus projetos no Finder, com descrições e acesso ao código público.', [['Explorar projetos','finder','projects']]],
  [/java|flutter|tecnolog|stack|backend|mobile/, 'Trabalho com Java, Spring Boot, Flutter, Dart e bancos de dados. Veja a lista de tecnologias.', [['Ver tecnologias','finder','skills']]],
  [/puc|formacao|faculdade|estud|curso/, 'Minha formação é em Análise e Desenvolvimento de Sistemas pela PUC Goiás.', [['Ver formação','finder','education']]],
  [/curriculo|resume|pdf/, 'Meu currículo está disponível em PDF na área de documentos.', [['Abrir currículo','documents','resume']]],
  [/contato|email|e-mail|linkedin|instagram|vaga|freela/, 'Estou aberto a oportunidades e colaborações. Você pode preparar uma mensagem pelo Mail.', [['Escrever mensagem','mail','compose'],['Ver contato','finder','contact']]],
  [/relogio|hora|cronometro/, 'O Relógio tem horários mundiais, visualização digital e cronômetro.', [['Abrir relógio','clock']]],
  [/tema|escuro|ajustes|aparencia/, 'Em Ajustes você pode escolher o tema e o papel de parede.', [['Abrir ajustes','settings']]]
 ];
 for(const [pattern,text,actions] of suggestions)if(pattern.test(q))return {text,actions};
 return {text:'Posso orientar você pelos projetos, GitHub, tecnologias, currículo e contato. Sobre qual deles quer saber?',actions:[['Projetos','finder','projects'],['GitHub','github','profile'],['Contato','mail','compose']]};
}
function guideActions(actions){
 return '<div class="guide-actions">'+(actions||[]).map(([label,id,page])=>'<button type="button" data-open="'+id+'"'+(page?' data-page="'+escapeHTML(page)+'"':'')+'>'+escapeHTML(label)+' <span>↗</span></button>').join('')+'</div>';
}
function guideView(w){
 const messages=w.data.chat||[{who:'JV',text:'Olá! Sou o guia do portfólio. Como posso ajudar?',actions:[['Projetos','finder','projects'],['GitHub','github','profile'],['Currículo','documents','resume']]}];
 return '<div class="guide-app"><div class="guide-header">'+icon('assistant')+'<div><b>Assistente JV</b><small><i class="dot"></i> Guia do portfólio</small></div><button class="gh-button" data-guide-clear>Limpar</button></div><div class="guide-messages" role="log" aria-live="polite">'+messages.map(m=>'<div class="guide-message '+(m.who==='Você'?'from-user':'from-jv')+'"><small>'+escapeHTML(m.who)+'</small><div>'+escapeHTML(m.text)+'</div>'+(m.actions?guideActions(m.actions):'')+'</div>').join('')+'</div><form id="assistantForm" class="guide-form"><input class="field" aria-label="Mensagem ao assistente" required maxlength="400" placeholder="Pergunte sobre o portfólio…"><button class="guide-send" aria-label="Enviar mensagem">➤</button></form><small class="guide-disclaimer">Respostas locais sobre o portfólio.</small></div>';
}
function guideSend(w,q){
 const reply=guideReply(q);
 w.data.chat=[...(w.data.chat||[{who:'JV',text:'Olá! Sou o guia do portfólio. Como posso ajudar?'}]),{who:'Você',text:q},{who:'JV',...reply}].slice(-40);
 renderWin('assistant');save();
 const log=w.el.querySelector('.guide-messages');if(log)log.scrollTop=log.scrollHeight;
 w.el.querySelector('#assistantForm input')?.focus();
}
document.addEventListener('click',e=>{
 if(!e.target.closest('[data-guide-clear]'))return;
 const w=wins.get('assistant');if(w){delete w.data.chat;renderWin('assistant');save()}
});
