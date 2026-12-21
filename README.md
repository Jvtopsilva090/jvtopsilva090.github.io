# JV Desktop

Portfólio interativo de João Vitor Ferreira da Silva, publicado no GitHub Pages.

## Recursos

- Finder com apresentação, formação, projetos, tecnologias e documentos
- Dock, aplicativos, busca com Ctrl/⌘ + K e janelas móveis
- Navegador interno para perfis públicos e repositórios do GitHub
- Editor de leitura de arquivos públicos, terminal local e assistente de perguntas frequentes
- Relógios mundiais, cronômetro com voltas, calendário, calculadora e notas
- Mail com mensagem de boas-vindas e composição encaminhada ao aplicativo de e-mail do visitante
- Currículo PDF gerado com as informações públicas do portfólio
- Temas claro e escuro, papéis de parede e central de controle
- Preferências, janelas e notas mantidas no armazenamento local do navegador
- Introdução reconstruída a cada recarga, com área de trabalho inicial e preferências preservadas
- Versão anterior em classic.html

## Executar localmente

Execute `python3 -m http.server 8000` e abra `http://localhost:8000`.

## Personalização

`index.html` define a área de trabalho. `desktop.css` contém os estilos. `desktop.js` gerencia janelas e preferências. `jv-apps.js` contém os aplicativos, dados do perfil e currículo.

O retrato editado está em `assets/joao-vitor-profile.webp` e o papel de parede ilustrativo de Goiânia está em `assets/goiania-evening.webp`. Para substituí-los, mantenha os nomes ou atualize os caminhos em `desktop.js`, `index.html` e `desktop.css`. Certificados e capturas reais dos projetos podem ser adicionados quando disponíveis. As miniaturas atuais são ilustrações.

## Serviços externos

O navegador interno exibe dados públicos do GitHub pela API, sujeito a limites de acesso. LinkedIn e Instagram abrem nos respectivos sites para recursos que exigem autenticação. O Mail usa o aplicativo de e-mail do visitante para enviar mensagens. O terminal executa comandos locais do portfólio.

## Autor

João Vitor Ferreira da Silva · Goiânia, Goiás

## Verificação

Execute `node tests/desktop.test.cjs` para verificar a geração das páginas, o PDF, os modos de relógio e a persistência das notas.

## GitHub e guia

O GitHub integrado usa a API pública para mostrar perfil, repositórios, atividade, diretórios e prévias de arquivos de texto. As consultas estão sujeitas ao limite da API. O Assistente JV oferece respostas locais e atalhos para as seções do portfólio.

## Contato e currículo

O formulário envia dados ao FormSubmit. O proprietário precisa ativá-lo pelo e-mail de confirmação recebido no primeiro envio. A opção de aplicativo de e-mail funciona como alternativa. Nenhum envio real é executado pelos testes. O PDF público omite telefone. Os QR Codes apontam apenas para as redes sociais. O avatar é a imagem pública do GitHub.

## Aparência e dispositivos

Em Ajustes ou na Central de controle, escolha entre Goiânia, Aurora, Noturno e Pôr do sol. O formato do relógio é aplicado também ao widget da área de trabalho. O calendário inclui o aniversário de João Vitor em 9 de janeiro, anualmente.

A galeria permite escolher o enquadramento da foto original. O enquadramento aproximado é o padrão e pode ser desativado na galeria. As preferências são locais ao navegador.

Os banners são ilustrações dos projetos. Para regenerá-los, execute `node scripts/build_banners.cjs`. A interface adapta a navegação e as janelas para telas menores e respeita a preferência de movimento reduzido.

## Entrada e projetos

A cada recarga, o portfólio apresenta a construção do castelo ao amanhecer e a saudação Java Hello World. O visitante entra pelo botão ou pela tecla Enter. As janelas e preferências continuam salvas localmente. A entrada é uma apresentação visual e não realiza autenticação.

Os banners usam os ícones de JV Simulados, Gestão de Ouro e JV Connect dos respectivos projetos. O símbolo JV Nexus foi redesenhado com base na identidade roxa e grafite. Os ícones de Calculadora e TechStore são ilustrações próprias. Projetos locais e privados são apresentados sem links para seus repositórios.

A foto de perfil utiliza a segunda imagem enviada pelo proprietário, com enquadramento responsivo.

## Papéis de parede animados

A galeria de Ajustes e a Central de controle oferecem oito paisagens e alternância entre Estático e Animado. Os efeitos locais usam movimento suave, chuva, névoa e pontos de luz. O navegador respeita a preferência de movimento reduzido. O castelo é construído em blocos pixelados durante aproximadamente 8,4 segundos e termina com Hello, World! O visitante pode entrar a qualquer momento.

`wallpaper-guide.html` reúne as quatro imagens novas e prompts individuais para gerar vídeos em loop no Gemini. Os efeitos locais não dependem desses vídeos. `jv-visuals.js` contém a animação do castelo e dos fundos.

## Papéis animados e terminal

Em Ajustes ou na Central de controle, escolha a aba Estáticos para imagens ou Animados para os três vídeos disponíveis. A seleção define o modo automaticamente. Os vídeos são reproduzidos sem áudio e pausam na tela de entrada e quando a aba fica oculta. A preferência de movimento reduzido usa a prévia estática.

O terminal da tela de entrada digita código ilustrativo em sincronia com a construção pixelada do castelo. O atalho na área de trabalho abre o terminal interativo. A Central de controle permite escolher o formato do relógio e mostrar segundos na barra superior.

Para adicionar vídeos, coloque o MP4 sem áudio e a prévia JPG em assets/wall-motion e registre o nome e a orientação em jv-wall-videos.js. Preserve a resolução original e confira a semelhança visual com os fundos existentes.

A revisão e as próximas tarefas estão em RELATORIO_REVISAO.md.

## JV Desktop 4.1

- Entrada com construção pixelada, código animado e opção de movimento na Central de Controle.
- Vídeos locais em repetição, com prévia durante o carregamento e retomada após interação.
- Vidro mais transparente, widgets compactos e dock com ampliação suave no desktop.
- Música com player do YouTube acionado por clique, histórico de versões e calculadora com teclado.
- Perfil com idade calculada em 9 de janeiro e GitHub público integrado.
- Revisão semanal do código de referência e do perfil, com testes antes da publicação.

## JV Music

O player incorporado oficial do YouTube reproduz as faixas disponíveis para incorporação. A biblioteca local oferece playlists por artista, favoritos, histórico e fila. A busca local e a inserção de links funcionam sem credenciais.

### Configuração única do responsável pelo site

Para habilitar busca pública online para todos os visitantes, crie uma chave da **YouTube Data API v3** no Google Cloud e preencha `youtubeApiKey` em `jv-music-config.js`. Restrinja a chave à API e ao referenciador HTTP do domínio `https://jvtopsilva090.github.io/*`. Uma chave usada no navegador é pública, portanto as restrições e o acompanhamento da cota são essenciais.

Para habilitar a conexão voluntária com a conta Google e a leitura de playlists do YouTube, crie um cliente OAuth do tipo aplicativo da Web no Google Cloud, configure a origem JavaScript autorizada `https://jvtopsilva090.github.io` e preencha `googleOAuthClientId` no mesmo arquivo. Configure a tela de consentimento e verifique os requisitos de publicação e verificação do Google para o escopo `youtube.readonly`. Em modo de teste, apenas usuários de teste autorizados podem conectar. O token fica na memória da sessão. Nunca publique segredos de cliente ou tokens.

O aplicativo não pede chaves aos visitantes. Sem essas credenciais, apenas a busca local funciona e a conexão Google permanece indisponível. A conta conectada permite consultar playlists do YouTube pela API oficial, sem importar histórico ou recomendações do YouTube Music. O YouTube pode exibir anúncios próprios.

Verificações locais: `node tests/music.test.cjs` e `node tests/desktop.test.cjs`.
