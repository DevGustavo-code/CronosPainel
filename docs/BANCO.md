# Banco de dados

MariaDB 11, banco `cronos`. A estrutura está em `database/schema.sql`.

| Tabela | Conteúdo | Observação |
|---|---|---|
| `users` | Conta, hash da senha e das respostas | `username` e `email` únicos |
| `study_logs` | Matéria, horas e data | `hours` é `decimal(4,2)` |
| `goals` | Meta por período | Uma por usuário e período; sem chave estrangeira |
| `plans` | Objetivos | A coluna `type` não é usada |
| `contents` | Não usada pelo app | |
| `tentativas` | Contagem para o limite de tentativas | Chave em hash |

Ao excluir um usuário, `study_logs`, `plans` e `contents` são apagados juntos. As linhas de `goals` precisam ser apagadas à parte.

## Atualizar um banco da versão anterior

O `schema.sql` só é aplicado na criação do volume `db_data`. Para um banco que já existe, rode a migração **antes de usar a nova versão**:

```bash
docker compose exec -T db mariadb -ucronos -pcronos cronos < database/migracao.sql
```

Ela adiciona as respostas de segurança em `users` e cria a tabela `tentativas`, sem apagar dados. Pode ser repetida.

## Contas de exemplo

Instalações novas começam sem usuários. Bancos criados antes podem ainda ter as duas contas de exemplo (`gustavo` e `Roberto`): exclua-as se não forem suas.

## Comandos

Console:

```bash
docker compose exec db mariadb -ucronos -pcronos cronos
```

Backup:

```bash
docker compose exec -T db mariadb-dump -ucronos -pcronos cronos > backup.sql
```

Restaurar (substitui as tabelas atuais):

```bash
docker compose exec -T db mariadb -ucronos -pcronos cronos < backup.sql
```

Recomeçar do zero (**apaga todos os dados**):

```bash
docker compose down -v
docker compose up -d --build
```
