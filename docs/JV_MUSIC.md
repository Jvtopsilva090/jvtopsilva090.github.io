# JV Music

## Arquitetura

O JV Desktop mantém o catálogo, as playlists locais, a fila, os favoritos e o player oficial do YouTube. A busca online usa `quick-task` com uma sessão Supabase válida. A função consulta o YouTube Data API v3 com `YOUTUBE_API_KEY` apenas no servidor.

O login Google usa Supabase Auth com PKCE e o escopo `youtube.readonly`, já utilizado pela versão anterior. A página pública `jv-music.html`, já autorizada no Supabase, encaminha o código de uso único à raiz na mesma aba. O SDK troca o código por uma sessão. A sessão Supabase persiste no armazenamento do navegador e é validada com Auth. Os tokens de sessão são necessários ao funcionamento do SDK no navegador. O token Google permanece somente em memória e é enviado diretamente ao Google para `playlists.list` e `playlistItems.list`. Não é salvo no armazenamento local nem enviado à Edge Function.

O Supabase não renova o token do provedor automaticamente. Após recarregar a página ou expirar o token, a sessão Supabase pode continuar ativa, mas a consulta de playlists requer reconectar o Google. O fluxo não força uma nova tela de consentimento. Não são solicitados escopos de escrita nem acesso offline ao Google.

O token OAuth atende às playlists pessoais e pode atender a outras chamadas Google. A função intermediária foi mantida para a busca pública e os metadados de favoritos, permitindo proteger a chave do projeto e aplicar limites centralizados. A chave publicável do Supabase no JavaScript é pública por design. A segurança depende da validação de sessão e dos privilégios do banco.

## Proteções

- A função valida o JWT no Supabase Auth e exige usuário autenticado. CORS restringe a origem de produção e não substitui autenticação.
- A migração cria objetos novos e funções executáveis somente pelo papel de serviço. Os limites por usuário são 12 solicitações por minuto e 100 por dia. A busca tem teto global de 80 chamadas ao YouTube por dia e a consulta de vídeos tem teto de 3.000 chamadas. O dia segue o fuso do Pacífico.
- O cache em memória por instância dura cinco minutos e contém somente resultados públicos. Cada chamada ainda passa pelo limite do usuário. O contador global é reservado antes de consultar o Google. Falhas de autenticação, banco ou limites interrompem a chamada.
- Dados de playlists pessoais ficam na memória da aba. Favoritos de resultados online guardam IDs e recuperam metadados quando a biblioteca é aberta com uma sessão ativa. Dados legados locais são preservados.
- A API não retorna mensagens brutas do Google nem registra tokens ou chaves. O player oficial mantém os controles e anúncios do YouTube.

## Implantação no Supabase

**Pendente de aprovação e backup de produção.** Os arquivos foram preparados e testados localmente. A publicação do GitHub Pages não implanta a função nem a migração.

1. Faça backup e revise o estado e o histórico de migrações do projeto `ofpbcokacmniudesaild`. Confirme que os nomes `jv_music_private`, `jv_music_rate_gate` e `jv_music_reserve` estão livres. A migração falha se houver conflito e não altera tabelas existentes.
2. Após aprovação da migração, aplique somente `supabase/migrations/20261223000100_jv_music_limits.sql` pelo SQL Editor ou pelo fluxo de migrações já adotado no projeto. Confira o histórico antes de usar `supabase db push` para evitar aplicar outras alterações. Não execute a migração duas vezes.
3. Com a CLI autenticada pelo responsável, execute `supabase functions deploy quick-task --project-ref ofpbcokacmniudesaild` na raiz do repositório. O arquivo de configuração mantém a verificação JWT ativa. Confirme que `YOUTUBE_API_KEY` já existe em Secrets. Não copie o valor para o repositório, terminal compartilhado ou logs. A função utiliza as variáveis padrão do servidor do Supabase.
4. Verifique que a chave está restrita à YouTube Data API v3 e, quando compatível com o ambiente servidor, ao acesso autorizado. Alterações de chave, restrições e rotação exigem autorização do proprietário.
5. No site publicado, entre com Google, pesquise, abra uma playlist pessoal, reproduza pelo player oficial, recarregue e saia. Verifique 401 sem sessão e 429 após o limite em ambiente de teste. Não consuma a cota de produção para testar limites.

## Google OAuth e verificação

O cliente Web configurado no provedor Google do Supabase tem ID público `1009597691848-9ga3f5ransc7rt78n1tnt88abf7dj82k.apps.googleusercontent.com`. O cliente Web antigo do fluxo GIS direto tem ID público `1009597691848-bmfp39j9f3rtuljio56b21brnbt51abj.apps.googleusercontent.com`. O código atual usa apenas o cliente configurado no Supabase. Confirme no Google Cloud a propriedade e a finalidade de ambos, inclusive se outros aplicativos usam o cliente antigo. Não exclua nem altere clientes sem avaliar o impacto.

1. No Google Auth Platform, selecione o projeto do cliente ativo. Confira a URI de redirecionamento autorizada `https://ofpbcokacmniudesaild.supabase.co/auth/v1/callback`. A origem histórica do GIS era `https://jvtopsilva090.github.io`. O retorno do Supabase está cadastrado como `https://jvtopsilva090.github.io/jv-music.html`.
2. Em Branding, confirme nome, contato de suporte e links públicos `https://jvtopsilva090.github.io/jv-music.html`, `https://jvtopsilva090.github.io/privacidade.html` e `https://jvtopsilva090.github.io/termos.html`. Verifique a propriedade no Search Console com conta proprietária ou editora do projeto. Preserve os arquivos de verificação existentes.
3. Em Data Access, declare os escopos de identidade usados pelo Google e `https://www.googleapis.com/auth/youtube.readonly`. Justifique que o usuário consulta suas playlists e faixas sem editar a conta. Confira a classificação e exigências exibidas pelo console.
4. Prepare um vídeo não listado em inglês mostrando a tela de consentimento, o nome e ID do cliente, a abertura de uma playlist e o uso dos dados. Evite exibir tokens ou playlists privadas reais. Envie pelo Verification Center quando autorizado. Revise todos os clientes do projeto e informe quais continuam em uso. Consulte o console para o estado da revisão.

Fontes oficiais

- https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification
- https://developers.google.com/identity/protocols/oauth2/production-readiness/policy-compliance
- https://developers.google.com/youtube/terms/developer-policies
- https://supabase.com/docs/guides/auth/social-login
- https://supabase.com/docs/guides/functions/auth

## Verificação local

Execute `npm ci`, `npm run build:music` e `npm test`. Para testar a interface, execute `npm run test:browser`. No Windows, o teste usa Chrome no caminho padrão. Em outros ambientes, configure `CHROME_PATH` para um Chromium instalado. O teste usa serviços e player simulados, incluindo login PKCE, sessão persistente, logout, playlists e busca.

`python scripts/audit_music_secrets.py` verifica padrões conhecidos no código rastreado e no histórico Git sem imprimir valores. Uma ocorrência histórica exige revisar e revogar ou restringir a credencial antiga pelo console correspondente. Remover um arquivo atual não invalida uma chave já publicada. O detector não identifica todos os formatos possíveis.
