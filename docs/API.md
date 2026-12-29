# API

Base: `/api`. A autenticação é por cookie de sessão.

Todo `POST` precisa do cabeçalho `Content-Type: application/json` e de um campo `acao`.

## Erros

Formato: `{ "erro": "mensagem" }`

| Código | Significado |
|---|---|
| 400 | Ação desconhecida |
| 401 | Sem sessão (`painel.php`) |
| 403 | Redefinição de senha sem passar pelas perguntas |
| 415 | `POST` sem JSON |
| 422 | Dados inválidos ou credenciais incorretas |
| 429 | Muitas tentativas de login ou recuperação |
| 500 | Erro interno (detalhes só no log) |

## auth.php

### GET

```json
{ "usuario": null, "podeRedefinir": false, "perguntas": ["...", "...", "..."] }
```

### POST

| `acao` | Campos | Sucesso |
|---|---|---|
| `login` | `usuario` (nome ou e-mail), `senha` | `{ "usuario": "..." }` |
| `registrar` | `usuario`, `email`, `senha`, `confirmar`, `respostas` | `{ "ok": true }` |
| `recuperar` | `email`, `respostas` | `{ "ok": true }` e libera `redefinir` |
| `redefinir` | `senha`, `confirmar` | `{ "ok": true }` |
| `sair` | nenhum | `{ "ok": true }` |

`respostas` é um objeto numerado a partir de 1: `{ "1": "...", "2": "...", "3": "..." }`.
Maiúsculas e espaços nas pontas são ignorados.

Limites por janela de 15 minutos: login, 10 por conta e IP e 50 por IP; recuperação, 5 por e-mail e 30 por IP. Um acerto zera a contagem da conta. A permissão de `redefinir` vale 10 minutos. `salvar_perguntas` só funciona se a conta ainda não tiver perguntas.

Regras do cadastro: usuário de 3 a 20 caracteres sem `@`, e-mail válido, senha de 6 ou mais.

## painel.php

### GET `?p=semana|mes|ano`

`semana` são os últimos 7 dias; `mes` e `ano` são os do calendário. O padrão é `semana`.

| Campo | Conteúdo |
|---|---|
| `periodo`, `hoje` | Período usado e data atual (`AAAA-MM-DD`) |
| `semPerguntas` | `true` se a conta não tem perguntas de segurança |
| `totalHoras`, `diasEstudo` | Totais do período |
| `meta` | Horas da meta, ou `0` |
| `grafico` | `[{ rotulo, horas }]`, por dia ou por mês |
| `materias` | `[{ materia, total }]`, da maior para a menor |
| `registros` | Até 8 itens `{ id, materia, horas, data }` |
| `sugestoes` | Matérias já usadas |
| `objetivos` | `[{ id, descricao, status }]`, pendentes primeiro |
| `sequencia` | Dias seguidos com estudo até hoje ou ontem |
| `recorde` | Maior sequência já feita |
| `estudouHoje` | `true` se já há registro hoje |
| `calendario` | `[{ data, horas }]` das últimas 53 semanas, começando no domingo |

`sequencia`, `recorde` e `calendario` não dependem do período e ignoram registros com data futura.

### POST

| `acao` | Campos |
|---|---|
| `registrar_estudo` | `materia` (até 100), `horas` (maior que 0, até 24), `data` |
| `excluir_registro` | `id` |
| `salvar_meta` | `periodo`, `horas` (inteiro, 1 ou mais) |
| `novo_objetivo` | `titulo` (até 200) |
| `concluir_objetivo` | `id` |
| `excluir_objetivo` | `id` |
| `salvar_perguntas` | `respostas` |

Todas respondem `{ "ok": true }` e só afetam dados do usuário logado.

## Exemplo

```bash
curl -c cookies.txt -H 'Content-Type: application/json' \
  -d '{"acao":"login","usuario":"seu_usuario","senha":"sua_senha"}' \
  http://localhost:8080/api/auth.php

curl -b cookies.txt 'http://localhost:8080/api/painel.php?p=mes'
```
