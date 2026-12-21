# Revisão do JV Desktop · 21/12/2026

## Atualização da seleção

A seleção atual contém três vídeos em Animados. Os dez papéis marcados foram removidos e as imagens estáticas ficam na aba Estáticos. Preferências antigas são migradas para um fundo disponível.

## Concluído na revisão anterior

- Terminal da tela de entrada digita código ilustrativo em sincronia com a construção do castelo e mostra o progresso.
- Papéis animados ficam na aba própria do seletor em Ajustes e na Central de controle. A galeria separada foi retirada.
- Três vídeos novos do Gemini foram incluídos em resolução original, sem áudio. Há 13 opções de vídeo.
- A antiga opção de cidade neon foi removida da lista por ser muito semelhante à nova. A preferência antiga é migrada para a nova opção.
- Os testes automatizados verificam a geração das telas, os arquivos de mídia, a seleção dos papéis e a progressão do terminal.

## Próximas verificações

| Prioridade | Tarefa | Como validar |
| --- | --- | --- |
| Alta | Testar o formulário de contato de ponta a ponta | O proprietário deve confirmar a ativação do FormSubmit e autorizar um envio de teste. Conferir a entrega na caixa de entrada. |
| Alta | Conferir em celular real e desktop | Abrir em iPhone e Android, testar orientação, rolagem, terminal, relógio e reprodução dos vídeos. |
| Média | Revisar o currículo e os projetos | Confirmar dados, links, PDF e disponibilidade de imagens reais dos aplicativos. |
| Média | Adicionar certificados | A seção ainda informa que as imagens não foram adicionadas. Usar somente certificados aprovados para divulgação. |
| Média | Verificar desempenho em conexão lenta | Observar carregamento dos vídeos originais, troca de fundo e consumo de dados. Se necessário, oferecer uma versão leve opcional. |
| Média | Validar GitHub integrado | Testar perfil, repositórios e arquivos públicos com a API disponível. A API pode atingir o limite de requisições. |
| Baixa | Conferir os próximos vídeos do Gemini | Comparar com os fundos existentes antes de incluir e manter a resolução original. |

## Limites da revisão

Os testes locais cobrem lógica e presença dos arquivos. Entrega de mensagens, navegação em dispositivos físicos e desempenho em redes reais dependem das verificações acima. Nenhuma mensagem de contato foi enviada durante a revisão.

## Retomada

Executar `node tests/desktop.test.cjs`, conferir o resultado da publicação no GitHub Pages e revisar as tarefas prioritárias desta tabela.
