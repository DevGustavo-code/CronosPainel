# Cronos 2.0 — Plano de evolução em microtarefas

**Versão:** 1.0  
**Data:** 30/12/2026  
**Objetivo:** evoluir o Cronos gradualmente, trabalhando um pouco por dia, preservando o sistema existente e validando cada mudança.

---

## 1. Visão do produto

O Cronos 2.0 será uma plataforma para organizar estudos, projetos, tarefas e produtividade, com suporte a projetos pessoais e colaborativos.

### Diretrizes técnicas

- Preservar o frontend React e a API PHP existentes.
- Manter MariaDB e a infraestrutura atual enquanto forem adequados.
- Preferir um **monólito modular**, sem microsserviços nesta fase.
- Não adicionar integrações externas nesta primeira versão.
- Não reescrever o sistema do zero.
- Preparar o produto para múltiplos usuários e hospedagem futura no NexZ Server.
- Fazer mudanças pequenas, testáveis e reversíveis.
- Não executar migrações em produção sem backup e plano de reversão.

### Estado atual identificado na auditoria

- Frontend React 19 e Vite.
- API PHP sem framework e banco MariaDB, executados com Docker.
- A API do painel está concentrada em `api/painel.php`.
- O domínio ainda é predominantemente individual.
- Não existem projetos, cards, participantes, permissões por projeto ou log de auditoria.
- Matérias são armazenadas como texto em `study_logs.subject`; ainda não são uma entidade de disciplina.
- Não há mecanismo de migração de banco versionado.
- Há testes E2E com Robot Framework/Selenium, mas faltam testes unitários, de integração e de API independentes.
- A auditoria identificou questões de segurança e divergências entre o schema versionado e o banco local.

> Antes de executar qualquer tarefa, conferir se o estado do repositório ainda corresponde à auditoria. Não assumir que a auditoria descreve alterações feitas depois da data indicada.

---

## 2. Decisões funcionais aprovadas

Estas decisões são requisitos do produto e não devem ser alteradas durante a implementação sem revisão explícita.

### Projetos e compartilhamento

1. O usuário poderá criar projetos pessoais e compartilhados.
2. Projetos serão privados por padrão.
3. O compartilhamento será feito por convite a contas já cadastradas.
4. Um projeto pessoal poderá ser convertido em compartilhado a qualquer momento.
5. Um projeto compartilhado poderá ter proprietário, administradores, colaboradores e visualizadores.
6. Somente proprietário e administradores poderão convidar ou remover participantes.
7. Administradores poderão promover outro participante a administrador, mas não poderão alterar o proprietário.
8. A propriedade poderá ser transferida mediante confirmação explícita.
9. Convites expiram após **7 dias**.
10. Projetos arquivados ficam em **somente leitura para todos**.
11. A exclusão de um projeto é restrita ao proprietário.

### Papéis e permissões

| Ação | Proprietário | Administrador | Colaborador | Visualizador |
|---|---:|---:|---:|---:|
| Visualizar projeto | Sim | Sim | Sim | Sim |
| Criar/editar cards | Sim | Sim | Sim | Não |
| Mover cards | Sim | Sim | Sim | Não |
| Comentar | Sim* | Sim* | Sim* | Não |
| Adicionar links e subtarefas | Sim | Sim | Sim | Não |
| Convidar/remover participantes | Sim | Sim | Não | Não |
| Promover participante a administrador | Sim | Sim | Não | Não |
| Alterar o proprietário | Não se aplica | Não | Não | Não |
| Transferir propriedade | Sim | Não | Não | Não |
| Arquivar projeto | Sim | Sim | Não | Não |
| Excluir projeto | Sim | Não | Não | Não |

\* Comentários dependem de o projeto estar ativo. Projeto arquivado é somente leitura, inclusive para proprietário e administradores.

**Regra de hierarquia:** nenhum administrador pode remover, rebaixar ou substituir o proprietário. A transferência de propriedade é uma operação exclusiva do proprietário atual e exige confirmação explícita. Após a transferência, o novo proprietário passa a deter o papel de proprietário e o antigo proprietário recebe um papel definido na confirmação da transferência.

### Cards

- Um card pertence a um único projeto.
- Um card pode ter responsável, prazo, prioridade, etiquetas, subtarefas, comentários, histórico e múltiplos links.
- O responsável é uma referência organizacional; colaboradores autorizados também podem trabalhar no card.
- Visualizadores têm acesso somente de leitura e não podem comentar.
- O quadro terá quatro estados iniciais: A fazer, Em andamento, Em revisão e Concluído.
- Deve existir uma visualização alternativa em lista.

### Links dos cards

Cada link terá título, URL, descrição opcional, tipo, data de inclusão e usuário que o adicionou. Tipos iniciais: documentação, vídeo, repositório, artigo, arquivo e outros. Nesta fase, links apenas serão cadastrados e abertos externamente.

### Estudos e cronômetro

- Sessões poderão ser vinculadas a disciplina, projeto e card.
- Os totais deverão ser calculados a partir de registros únicos de sessão, sem duplicidade.
- O cronômetro deverá persistir o estado ativo no servidor e permitir recuperação após recarregar a página ou trocar de dispositivo.
- Deve ser definida uma regra consistente para sessões que cruzam a meia-noite.

### Sem integrações nesta fase

Não incluir integração com GitHub, YouTube, Google Calendar, e-mail, serviços de IA ou outros provedores externos. Cadastro e abertura de URLs não são considerados integração.

---

## 3. Como trabalhar um pouco por dia

### Rotina diária recomendada

Uma sessão de 30 a 60 minutos é suficiente:

1. **5 min — Preparação:** ler a microtarefa e conferir dependências.
2. **20–40 min — Execução:** fazer apenas a tarefa escolhida.
3. **10 min — Validação:** executar testes e conferir o comportamento.
4. **5 min — Registro:** atualizar este documento ou o quadro de acompanhamento, registrar arquivos alterados e anotar dúvidas.

### Regras para manter o ritmo

- Fazer uma microtarefa por sessão sempre que possível.
- Não iniciar tarefa bloqueada por dependência.
- Não misturar refatoração estrutural com mudança funcional grande.
- Criar commits pequenos após uma unidade validada.
- Se uma tarefa passar de aproximadamente 60–90 minutos, dividi-la em subtarefas menores.
- Não marcar como concluída só porque a tela aparece: validar API, persistência, permissões e erros pertinentes.
- Ao terminar o dia, registrar o próximo passo exato para facilitar a retomada.

### Modelo de registro diário

```text
Data:
Etapa:
Microtarefa:
Objetivo:
Arquivos alterados:
Testes executados:
Resultado:
Dúvidas ou riscos:
Próxima microtarefa:
Commit:
```

---

# 4. Plano de execução por etapas

## Etapa 0 — Fundação, segurança e proteção dos dados

**Objetivo:** preparar o projeto para evoluir com segurança, sem perder dados nem quebrar funcionalidades atuais.

### Microtarefas

- [ ] F0-01 — Conferir branch, commit e estado limpo do repositório.
- [ ] F0-02 — Criar backup completo do banco de desenvolvimento.
- [ ] F0-03 — Testar a restauração do backup em banco separado.
- [ ] F0-04 — Comparar `schema.sql` com a estrutura real do banco.
- [ ] F0-05 — Documentar divergências e dados órfãos encontrados.
- [ ] F0-06 — Definir ferramenta/formato de migrações versionadas.
- [ ] F0-07 — Criar tabela de controle de migrações.
- [ ] F0-08 — Criar migração inicial compatível com banco vazio.
- [ ] F0-09 — Criar estratégia de atualização de banco existente.
- [ ] F0-10 — Criar banco exclusivo para testes.
- [ ] F0-11 — Criar seeds/dados de teste reproduzíveis.
- [ ] F0-12 — Configurar variáveis de ambiente de teste.
- [ ] F0-13 — Remover resultados e artefatos sensíveis do versionamento.
- [ ] F0-14 — Corrigir recuperação de senha e possíveis vazamentos por tempo de resposta.
- [ ] F0-15 — Invalidar sessões antigas após redefinição de senha.
- [ ] F0-16 — Revisar cabeçalhos HTTP de segurança.
- [ ] F0-17 — Revisar cookies de sessão e configuração HTTPS para produção.
- [ ] F0-18 — Remover credenciais padrão de configurações destinadas à produção.
- [ ] F0-19 — Criar testes de regressão dos endpoints atuais.
- [ ] F0-20 — Registrar comandos oficiais para executar todas as suítes.

**Critério de conclusão:** backup restaurado com sucesso; migração funciona em banco vazio e em cópia do banco atual; testes de regressão passam; riscos críticos de segurança tratados ou documentados com bloqueio explícito.

---

## Etapa 1 — Organização da aplicação e navegação

**Objetivo:** preparar frontend e API para receber módulos sem reescrever o sistema.

### Backend

- [ ] F1-01 — Documentar o fluxo atual de requisição da API.
- [ ] F1-02 — Definir estrutura modular de diretórios.
- [ ] F1-03 — Configurar autoload do Composer, se ainda não estiver configurado.
- [ ] F1-04 — Criar roteador central da API.
- [ ] F1-05 — Padronizar respostas JSON.
- [ ] F1-06 — Padronizar tratamento de exceções e erros.
- [ ] F1-07 — Definir convenção de validação de entrada.
- [ ] F1-08 — Definir separação entre handlers/controllers, services, policies e repositories.
- [ ] F1-09 — Migrar um endpoint simples como prova da estrutura.
- [ ] F1-10 — Migrar os demais endpoints sem mudar contratos desnecessariamente.
- [ ] F1-11 — Documentar endpoints e códigos de resposta.

### Frontend

- [ ] F1-12 — Mapear componentes e páginas atuais.
- [ ] F1-13 — Configurar roteamento do React.
- [ ] F1-14 — Criar layout principal com sidebar.
- [ ] F1-15 — Criar navegação responsiva.
- [ ] F1-16 — Extrair componentes reutilizáveis do painel atual.
- [ ] F1-17 — Criar componentes comuns de carregamento, erro e estado vazio.
- [ ] F1-18 — Criar páginas-base dos módulos futuros.
- [ ] F1-19 — Preservar as funcionalidades antigas durante a transição.
- [ ] F1-20 — Atualizar testes E2E afetados pela navegação.

**Critério de conclusão:** frontend navegável e API modularizada, com comportamento antigo preservado e testes passando.

---

## Etapa 2 — Disciplinas e sessões de estudo

**Objetivo:** transformar matérias em entidades próprias e preparar os registros de estudo.

- [ ] F2-01 — Definir modelo de disciplina e regras de propriedade.
- [ ] F2-02 — Criar migração da tabela de disciplinas.
- [ ] F2-03 — Criar endpoints de listar, criar, editar e arquivar disciplinas.
- [ ] F2-04 — Implementar validação e autorização das disciplinas.
- [ ] F2-05 — Criar tela de listagem de disciplinas.
- [ ] F2-06 — Criar formulário de disciplina.
- [ ] F2-07 — Criar página de detalhes da disciplina.
- [ ] F2-08 — Definir modelo de tópicos/conteúdos.
- [ ] F2-09 — Criar migração e endpoints de tópicos.
- [ ] F2-10 — Criar interface para organizar tópicos.
- [ ] F2-11 — Definir modelo de sessão de estudo com duração em segundos.
- [ ] F2-12 — Planejar migração de `study_logs.subject` para disciplina.
- [ ] F2-13 — Implementar migração preservando os registros antigos.
- [ ] F2-14 — Validar contagens e totais antes/depois da migração.
- [ ] F2-15 — Adaptar histórico e estatísticas às novas sessões.
- [ ] F2-16 — Criar testes de migração e cálculo de duração.

**Critério de conclusão:** disciplinas e tópicos funcionam; registros antigos permanecem íntegros; totais de estudo não mudam indevidamente.

---

## Etapa 3 — Projetos pessoais

**Objetivo:** criar a base de projetos, começando pelo uso individual.

- [ ] F3-01 — Definir campos e estados de um projeto.
- [ ] F3-02 — Definir regras de propriedade e acesso.
- [ ] F3-03 — Criar migração da tabela de projetos.
- [ ] F3-04 — Criar endpoint de criação.
- [ ] F3-05 — Criar endpoint de listagem dos projetos do usuário.
- [ ] F3-06 — Criar endpoint de detalhes.
- [ ] F3-07 — Criar endpoint de edição.
- [ ] F3-08 — Criar endpoint de arquivamento.
- [ ] F3-09 — Criar endpoint de exclusão restrito ao proprietário.
- [ ] F3-10 — Implementar política central de acesso ao projeto.
- [ ] F3-11 — Criar página de projetos.
- [ ] F3-12 — Criar componente visual de projeto.
- [ ] F3-13 — Criar formulário de criação/edição.
- [ ] F3-14 — Criar página de detalhes do projeto.
- [ ] F3-15 — Implementar filtros de ativos e arquivados.
- [ ] F3-16 — Implementar estados vazio, carregamento e erro.
- [ ] F3-17 — Criar testes de isolamento entre usuários.

**Critério de conclusão:** cada usuário gerencia seus próprios projetos e não consegue acessar projetos de terceiros alterando IDs ou URLs.

---

## Etapa 4 — Cards, tarefas e Kanban

**Objetivo:** permitir organizar o trabalho dentro dos projetos.

- [ ] F4-01 — Definir modelo de card.
- [ ] F4-02 — Definir estados e prioridades.
- [ ] F4-03 — Criar migração da tabela de cards.
- [ ] F4-04 — Criar endpoint de criação.
- [ ] F4-05 — Criar endpoint de edição.
- [ ] F4-06 — Criar endpoint de consulta/listagem por projeto.
- [ ] F4-07 — Criar endpoint de exclusão.
- [ ] F4-08 — Implementar atribuição de responsável.
- [ ] F4-09 — Implementar prazo e prioridade.
- [ ] F4-10 — Implementar alteração de estado.
- [ ] F4-11 — Definir estratégia de ordenação dos cards.
- [ ] F4-12 — Implementar movimentação entre colunas com transação.
- [ ] F4-13 — Criar componente `KanbanBoard`.
- [ ] F4-14 — Criar componente `KanbanColumn`.
- [ ] F4-15 — Criar componente `TaskCard`.
- [ ] F4-16 — Criar modal/página de detalhes do card.
- [ ] F4-17 — Criar visualização alternativa em lista.
- [ ] F4-18 — Implementar filtros por estado, responsável e prioridade.
- [ ] F4-19 — Tratar concorrência de edição para evitar sobrescrita silenciosa.
- [ ] F4-20 — Criar testes de API, componentes e permissões.

**Critério de conclusão:** cards podem ser criados, editados, atribuídos, filtrados e movidos entre colunas; a ordem permanece consistente.

---

## Etapa 5 — Recursos dos cards

**Objetivo:** enriquecer os cards com materiais e organização detalhada.

### Etiquetas

- [ ] F5-01 — Definir modelo de etiquetas.
- [ ] F5-02 — Criar migração de etiquetas e associação com cards.
- [ ] F5-03 — Implementar CRUD de etiquetas no escopo do projeto.
- [ ] F5-04 — Permitir múltiplas etiquetas por card.
- [ ] F5-05 — Implementar filtro por etiqueta.

### Subtarefas

- [ ] F5-06 — Definir modelo de subtarefas.
- [ ] F5-07 — Criar migração de subtarefas.
- [ ] F5-08 — Implementar criação e edição.
- [ ] F5-09 — Implementar conclusão e reabertura.
- [ ] F5-10 — Exibir progresso das subtarefas no card.

### Links

- [ ] F5-11 — Definir modelo de links vinculados.
- [ ] F5-12 — Criar migração de links.
- [ ] F5-13 — Implementar cadastro de links.
- [ ] F5-14 — Validar URL no backend.
- [ ] F5-15 — Implementar edição e remoção.
- [ ] F5-16 — Criar interface de materiais vinculados.
- [ ] F5-17 — Exibir título, tipo, descrição e autor.
- [ ] F5-18 — Garantir abertura externa segura dos links.

**Critério de conclusão:** cada card pode organizar etiquetas, subtarefas e vários recursos externos, respeitando as permissões do projeto.

---

## Etapa 6 — Cronômetro integrado

**Objetivo:** vincular o tempo de estudo às disciplinas, projetos e cards.

- [ ] F6-01 — Documentar o comportamento atual do cronômetro.
- [ ] F6-02 — Definir regras para uma sessão ativa por usuário.
- [ ] F6-03 — Definir como uma sessão pode referenciar disciplina, projeto e card simultaneamente.
- [ ] F6-04 — Criar migração para estado de cronômetro ativo.
- [ ] F6-05 — Implementar início de sessão pela API.
- [ ] F6-06 — Implementar pausa e retomada.
- [ ] F6-07 — Implementar encerramento.
- [ ] F6-08 — Recuperar estado após recarregar a página.
- [ ] F6-09 — Sincronizar estado entre dispositivos.
- [ ] F6-10 — Impedir início de sessões simultâneas incompatíveis.
- [ ] F6-11 — Tratar falha de rede e relógio do dispositivo.
- [ ] F6-12 — Definir e implementar contabilização de sessões que cruzam a meia-noite.
- [ ] F6-13 — Atualizar estatísticas a partir de sessões únicas.
- [ ] F6-14 — Criar testes de duração, pausa, retomada e concorrência.

**Critério de conclusão:** o cronômetro persiste no servidor e os totais por disciplina, projeto e card são consistentes, sem duplicação.

---

## Etapa 7 — Compartilhamento, convites e permissões

**Objetivo:** habilitar colaboração segura em projetos.

### Participantes e papéis

- [ ] F7-01 — Definir matriz final de permissões em código e documentação.
- [ ] F7-02 — Criar migração de participantes do projeto.
- [ ] F7-03 — Implementar papéis proprietário, administrador, colaborador e visualizador.
- [ ] F7-04 — Implementar conversão de projeto pessoal para compartilhado.
- [ ] F7-05 — Criar listagem de participantes.
- [ ] F7-06 — Implementar alteração de papel.
- [ ] F7-07 — Impedir que administrador altere o proprietário.
- [ ] F7-08 — Implementar promoção de participante a administrador por proprietário ou administrador.
- [ ] F7-09 — Implementar remoção de participantes por proprietário ou administrador.
- [ ] F7-10 — Implementar transferência de propriedade com confirmação explícita.
- [ ] F7-11 — Definir o papel do antigo proprietário após transferência.
- [ ] F7-12 — Implementar autorização central em todos os endpoints de projeto e card.

### Convites

- [ ] F7-13 — Criar migração de convites.
- [ ] F7-14 — Implementar criação de convite para usuário cadastrado.
- [ ] F7-15 — Definir token/identificador seguro e uso único do convite.
- [ ] F7-16 — Implementar expiração automática após 7 dias.
- [ ] F7-17 — Implementar aceite.
- [ ] F7-18 — Implementar recusa.
- [ ] F7-19 — Implementar cancelamento por proprietário/administrador.
- [ ] F7-20 — Impedir convites duplicados ou incompatíveis.
- [ ] F7-21 — Criar tela de convites recebidos.
- [ ] F7-22 — Criar interface de gerenciamento de participantes.

### Testes obrigatórios de segurança

- [ ] F7-23 — Testar proprietário em todos os endpoints.
- [ ] F7-24 — Testar administrador em todos os endpoints.
- [ ] F7-25 — Testar colaborador em todos os endpoints.
- [ ] F7-26 — Testar visualizador em todos os endpoints.
- [ ] F7-27 — Testar acesso a projeto por ID de outro usuário.
- [ ] F7-28 — Testar acesso a card por ID de projeto diferente.
- [ ] F7-29 — Testar projeto arquivado como somente leitura para todos.
- [ ] F7-30 — Testar expiração, aceite e reutilização de convite.

**Critério de conclusão:** matriz de permissões validada por testes automatizados; nenhum papel consegue executar ações fora de sua autorização.

---

## Etapa 8 — Colaboração, comentários, histórico e notificações

**Objetivo:** tornar a colaboração compreensível e rastreável.

- [ ] F8-01 — Definir eventos que devem gerar histórico.
- [ ] F8-02 — Criar tabela de atividades/auditoria.
- [ ] F8-03 — Registrar criação e edição de projeto.
- [ ] F8-04 — Registrar alterações de cards.
- [ ] F8-05 — Registrar mudanças de responsável, prazo, estado e prioridade.
- [ ] F8-06 — Registrar eventos de participantes e propriedade.
- [ ] F8-07 — Criar tabela de comentários.
- [ ] F8-08 — Implementar criação de comentários por papéis autorizados.
- [ ] F8-09 — Implementar edição/exclusão de comentários conforme regra definida.
- [ ] F8-10 — Exibir comentários nos detalhes do card.
- [ ] F8-11 — Criar tabela de notificações internas.
- [ ] F8-12 — Notificar convites recebidos.
- [ ] F8-13 — Notificar atribuição de card.
- [ ] F8-14 — Notificar comentários relevantes.
- [ ] F8-15 — Implementar marcar como lida/não lida.
- [ ] F8-16 — Criar central de notificações.
- [ ] F8-17 — Definir retenção e paginação do histórico.

**Critério de conclusão:** participantes autorizados conseguem comentar e acompanhar alterações; visualizadores não comentam; notificações são internas e respeitam privacidade.

---

## Etapa 9 — Nova Dashboard

**Objetivo:** transformar a página inicial em um centro de controle.

- [ ] F9-01 — Definir indicadores e fórmulas da dashboard.
- [ ] F9-02 — Criar endpoint consolidado da dashboard.
- [ ] F9-03 — Implementar indicadores de horas estudadas.
- [ ] F9-04 — Implementar indicadores de projetos ativos.
- [ ] F9-05 — Implementar indicadores de tarefas pendentes e atrasadas.
- [ ] F9-06 — Criar gráfico de produtividade por período.
- [ ] F9-07 — Criar painel de projetos ativos.
- [ ] F9-08 — Criar painel de tarefas próximas.
- [ ] F9-09 — Criar painel de atividades recentes.
- [ ] F9-10 — Permitir filtro de projetos pessoais e compartilhados.
- [ ] F9-11 — Permitir filtro temporal.
- [ ] F9-12 — Exibir horas próprias sem somar indevidamente horas de outros membros.
- [ ] F9-13 — Implementar carregamento parcial e estados vazios.
- [ ] F9-14 — Validar cálculos com dados de teste.
- [ ] F9-15 — Avaliar consultas e desempenho.

**Critério de conclusão:** dashboard apresenta dados corretos, com filtros claros e sem misturar dados privados de participantes.

---

## Etapa 10 — Planejamento, metas, anotações e relatórios

**Objetivo:** completar os recursos de organização individual.

### Planejamento

- [ ] F10-01 — Definir modelo de planejamento semanal.
- [ ] F10-02 — Criar cadastro de atividades planejadas.
- [ ] F10-03 — Criar visualização semanal.
- [ ] F10-04 — Permitir relacionar planejamento com disciplina e tarefa.
- [ ] F10-05 — Criar calendário de atividades.

### Metas

- [ ] F10-06 — Revisar o modelo atual de metas e corrigir órfãos.
- [ ] F10-07 — Definir metas globais iniciais.
- [ ] F10-08 — Criar/ajustar metas por período.
- [ ] F10-09 — Exibir progresso das metas.
- [ ] F10-10 — Criar testes de cálculo de metas.

### Anotações

- [ ] F10-11 — Definir modelo de anotações.
- [ ] F10-12 — Criar CRUD de anotações.
- [ ] F10-13 — Permitir vínculo com disciplina, projeto e card.
- [ ] F10-14 — Implementar busca e organização.

### Relatórios

- [ ] F10-15 — Definir indicadores dos relatórios.
- [ ] F10-16 — Criar relatório mensal de estudos.
- [ ] F10-17 — Criar relatório por disciplina.
- [ ] F10-18 — Criar relatório por projeto.
- [ ] F10-19 — Implementar exportação.
- [ ] F10-20 — Testar consistência dos dados exportados.

**Critério de conclusão:** planejamento, metas, anotações e relatórios funcionam com dados consistentes e respeitam o isolamento dos usuários.

---

## Etapa 11 — Preparação para produção e NexZ Server

**Objetivo:** preparar implantação segura no servidor próprio, sem tornar o servidor uma dependência do desenvolvimento diário.

- [ ] F11-01 — Documentar requisitos mínimos de produção.
- [ ] F11-02 — Separar configurações de desenvolvimento, teste e produção.
- [ ] F11-03 — Remover portas de banco expostas em produção.
- [ ] F11-04 — Configurar proxy reverso.
- [ ] F11-05 — Configurar HTTPS e renovação de certificado.
- [ ] F11-06 — Configurar limites de memória e recursos do MariaDB.
- [ ] F11-07 — Configurar rotação de logs.
- [ ] F11-08 — Configurar backup automático para outro dispositivo.
- [ ] F11-09 — Testar restauração de backup.
- [ ] F11-10 — Configurar health checks.
- [ ] F11-11 — Documentar atualização e rollback da aplicação.
- [ ] F11-12 — Gerar imagens/builds na máquina de desenvolvimento.
- [ ] F11-13 — Documentar deploy no ThinkPad.
- [ ] F11-14 — Executar testes de segurança e fumaça em produção.
- [ ] F11-15 — Monitorar consumo de RAM, CPU, disco e temperatura.

**Critério de conclusão:** aplicação implantada com HTTPS, backups externos testados, logs rotacionados e procedimento de rollback documentado.

---

# 5. Trilha de testes e qualidade contínua

Testes devem acompanhar cada etapa, não ficar concentrados no final.

| Tipo | Ferramenta sugerida | Uso |
|---|---|---|
| API | Robot Framework + RequestsLibrary | Contratos e permissões dos endpoints |
| Unitários PHP | PHPUnit | Regras de negócio e validações |
| Integração PHP | PHPUnit + MariaDB de teste | Repositórios e transações |
| Componentes React | Vitest + React Testing Library | Componentes e interações |
| E2E | Robot Framework + Selenium | Fluxos principais |
| Análise estática PHP | PHPStan | Tipos e erros potenciais |
| Lint frontend | ESLint | Qualidade do JavaScript/React |
| CI | GitHub Actions ou alternativa escolhida | Executar validações automaticamente |

### Definição de pronto para qualquer microtarefa

Uma microtarefa só pode ser marcada como concluída quando:

- [ ] O comportamento esperado está implementado.
- [ ] O critério de aceitação foi verificado.
- [ ] Os testes relevantes foram executados.
- [ ] Casos de erro foram tratados.
- [ ] Permissões foram testadas quando aplicável.
- [ ] Não houve regressão em funcionalidades existentes.
- [ ] A documentação foi atualizada quando necessário.
- [ ] O commit foi criado, se a alteração estiver validada.

---

# 6. Dependências principais

```mermaid
flowchart TD
    A[Etapa 0: Fundação e segurança] --> B[Etapa 1: Organização]
    B --> C[Etapa 2: Disciplinas e sessões]
    B --> D[Etapa 3: Projetos pessoais]
    D --> E[Etapa 4: Cards e Kanban]
    E --> F[Etapa 5: Links, etiquetas e subtarefas]
    C --> G[Etapa 6: Cronômetro integrado]
    E --> G
    D --> H[Etapa 7: Compartilhamento e permissões]
    H --> I[Etapa 8: Colaboração]
    F --> I
    G --> J[Etapa 9: Dashboard]
    I --> J
    C --> K[Etapa 10: Recursos avançados]
    J --> K
    K --> L[Etapa 11: Produção e servidor]
```

A ordem é uma referência. Algumas tarefas podem ser feitas em paralelo se não compartilharem dependências ou arquivos críticos, mas não se deve antecipar implementação sem a fundação necessária.

---

# 7. Decisões ainda pendentes

As questões abaixo precisam ser decididas antes das etapas correspondentes. As sugestões são iniciais, não decisões aprovadas.

| ID | Questão | Sugestão inicial |
|---|---|---|
| P-01 | Após transferir propriedade, qual papel o antigo proprietário recebe? | Administrador, com opção de sair |
| P-02 | Um administrador pode rebaixar outro administrador? | Sim, exceto o proprietário |
| P-03 | O proprietário pode remover um administrador? | Sim |
| P-04 | Um convite pode ser reenviado após expirar? | Sim, criando nova validade de 7 dias |
| P-05 | Um usuário pode sair de um projeto? | Sim, exceto o proprietário antes da transferência |
| P-06 | Um projeto pode ficar sem administrador além do proprietário? | Sim |
| P-07 | Visualizadores podem ver histórico e comentários? | Sim, somente leitura |
| P-08 | Colaboradores podem excluir cards criados por outros? | Sim, dentro do projeto ativo |
| P-09 | Quem pode apagar comentários? | Autor e proprietário/admin, com registro |
| P-10 | Projetos arquivados podem ser desarquivados? | Proprietário e administradores |
| P-11 | Disciplinas serão sempre pessoais? | Sim inicialmente |
| P-12 | Metas serão globais ou por disciplina/projeto? | Globais inicialmente |
| P-13 | Uma sessão pode estar ligada a mais de um projeto/card? | Não; um projeto e um card no máximo |
| P-14 | Uma sessão pode estar ligada a uma disciplina e a um card? | Sim |
| P-15 | Sessões que cruzam meia-noite serão divididas por dia? | Sim, para estatísticas diárias |
| P-16 | Atualização colaborativa será em tempo real? | Não inicialmente; atualização periódica |
| P-17 | Colunas do Kanban serão configuráveis? | Não na primeira versão |
| P-18 | Busca de convidados será por nome ou e-mail? | E-mail ou identificador de usuário |
| P-19 | Cards terão anexos enviados ao Cronos? | Não inicialmente; apenas links externos |
| P-20 | Haverá exclusão lógica de projetos/cards? | Preferir arquivamento e exclusão controlada |

---

# 8. Acompanhamento de progresso

Use este quadro para acompanhar a evolução. Atualize as caixas conforme concluir cada tarefa.

## Etapas

- [ ] Etapa 0 — Fundação e segurança
- [ ] Etapa 1 — Organização da aplicação
- [ ] Etapa 2 — Disciplinas e sessões
- [ ] Etapa 3 — Projetos pessoais
- [ ] Etapa 4 — Cards e Kanban
- [ ] Etapa 5 — Recursos dos cards
- [ ] Etapa 6 — Cronômetro integrado
- [ ] Etapa 7 — Compartilhamento e permissões
- [ ] Etapa 8 — Colaboração
- [ ] Etapa 9 — Dashboard
- [ ] Etapa 10 — Recursos avançados
- [ ] Etapa 11 — Produção e NexZ Server

## Registro de sessões de desenvolvimento

| Data | Etapa | Microtarefa | Resultado | Commit |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |

---

# 9. Instruções para trabalhar com Claude

Ao pedir ajuda para uma microtarefa:

1. Forneça este plano e o contexto atualizado do repositório.
2. Informe o ID exato da microtarefa.
3. Peça para analisar dependências e arquivos envolvidos antes de editar.
4. Peça implementação limitada ao escopo daquela microtarefa.
5. Exija testes e critérios de aceitação.
6. Peça resumo dos arquivos alterados, comandos executados e resultados.
7. Não permita que Claude implemente tarefas futuras por iniciativa própria.
8. Revise o diff antes de aceitar as alterações.

### Prompt curto para iniciar uma microtarefa

```text
Estamos desenvolvendo o Cronos 2.0.

Leia o plano mestre e execute somente a microtarefa [ID].

Antes de alterar arquivos:
1. Analise o estado atual do repositório.
2. Confirme as dependências da tarefa.
3. Identifique os arquivos que provavelmente serão afetados.
4. Aponte riscos e dúvidas.

Depois:
1. Implemente somente o escopo solicitado.
2. Preserve compatibilidade com funcionalidades existentes.
3. Crie ou atualize testes.
4. Execute os testes relevantes.
5. Informe arquivos alterados e resultados.
6. Não avance para outras microtarefas.
7. Não altere banco de produção nem execute operações destrutivas.

Se faltar uma decisão funcional, pare e pergunte antes de assumir.
```

---

## Princípio final

**Pequenos avanços consistentes, com qualidade e rastreabilidade.**

O objetivo não é terminar o Cronos 2.0 rapidamente. É construir uma plataforma sólida, aprender automação de testes durante o processo e manter o sistema utilizável em cada etapa.
