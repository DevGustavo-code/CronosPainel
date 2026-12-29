# Arquitetura

```
Navegador ──> Apache (container web, porta 8080)
                ├── /        front React compilado
                └── /api     PHP ──> MariaDB (container db)
```

## Pastas

| Caminho | Responsabilidade |
|---|---|
| `frontend/src/` | Interface em React |
| `api/base.php` | Sessão, respostas JSON, leitura e validação da requisição |
| `api/auth.php` | Sessão atual, login, cadastro, recuperação de senha e logout |
| `api/painel.php` | Dados do painel e ações do usuário |
| `controllers/auth.php` | Funções de login e cadastro |
| `controllers/perguntas.php` | Perguntas de segurança e hash das respostas |
| `config/db.php` | Conexão PDO, lida das variáveis `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` |
| `database/schema.sql` | Estrutura do banco |
| `docker/apache.conf` | Publica somente o front compilado e `/api` |
| `Dockerfile` | Compila o front (Node 22) e monta a imagem PHP + Apache |
| `compose.yaml` | Serviços `web` e `db` |
| `compose.dev.yaml` | Monta o PHP do seu computador no container |

## Fluxo

1. O React consulta `GET /api/auth.php` para saber se há sessão.
2. Sem sessão, mostra login, cadastro ou recuperação (rotas `#/...`).
3. Com sessão, carrega o painel, que lê `GET /api/painel.php?p=semana|mes|ano`.
4. Cada ação é um `POST` em JSON; em seguida o painel busca os dados de novo.
5. Se a API responder `401`, o app volta para o login.

## Decisões

- **API separada da interface:** o PHP não gera HTML.
- **Cálculos no servidor:** intervalo do período, horas por dia e totais saem prontos da API.
- **Sem biblioteca de rotas:** as poucas telas usam o `#` da URL.
- **Painel carregado sob demanda:** o login não baixa a biblioteca de gráficos.
- **Cronômetro no navegador:** o horário de início fica no `localStorage`, por usuário. Sobrevive a recarregar ou fechar a aba, mas não passa para outro aparelho. Ao salvar, vira um registro comum (mínimo 1 minuto, máximo 24h), na data de quando foi salvo.
- **Sequência e calendário:** calculados a cada consulta a partir de `study_logs`, sem tabela nova.
- **Fuso fixo:** `America/Sao_Paulo`.
- **Mesma origem:** front e API no mesmo endereço, sem CORS.
