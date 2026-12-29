# Banco de dados

MariaDB 11, banco `cronos`. A estrutura está em `database/schema.sql`.

| Tabela | Conteúdo | Observação |
|---|---|---|
| `users` | Conta, hash da senha e das respostas | `username` e `email` únicos |
| `study_logs` | Matéria, horas e data | `hours` é `decimal(4,2)` |
| `goals` | Meta por período | Uma por usuário e período; sem chave estrangeira |
| `plans` | Objetivos | A coluna `type` não é usada |
| `contents` | Não usada pelo app | |

Ao excluir um usuário, `study_logs`, `plans` e `contents` são apagados juntos. As linhas de `goals` precisam ser apagadas à parte.

## Dados de exemplo

O `schema.sql` veio de uma exportação do phpMyAdmin e **insere duas contas e alguns registros de exemplo**. Remova os blocos `INSERT` antes de publicar o sistema.

## Quando o schema é aplicado

Somente na criação do volume `db_data`. Alterar o arquivo depois não muda um banco existente: aplique o SQL manualmente.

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
