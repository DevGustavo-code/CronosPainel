# Histórico de mudanças

## Não publicado — migração do front para React

### Adicionado
- Interface em React com Vite, Tailwind, shadcn/ui e Recharts
- API JSON em `api/`
- Imagem Docker que compila o front e serve tudo na porta 8080
- `compose.dev.yaml` para desenvolvimento
- Documentação em `docs/`
- Testes de interface com Robot Framework em `tests/`, para o login e o painel
- Cronômetro de estudo
- Login com usuário ou e-mail (novos nomes de usuário não podem ter `@`)
- Sequência de dias, recorde e calendário de atividade
- Nova tela de login, com relógio ao vivo e botão de mostrar senha
- Visual do painel com ícones nos indicadores

### Alterado
- Cadastro exige usuário de 3 a 20 caracteres, e-mail válido e senha de 6 ou mais
- `config/db.php` não mostra mais o erro do banco na tela
- Os serviços reiniciam sozinhos (`restart: unless-stopped`)

### Segurança
- Limite de tentativas no login e na recuperação de senha
- Mensagem única para usuário ou senha incorretos
- Permissão de nova senha expira em 10 minutos
- `schema.sql` não cria mais contas de exemplo

### Atenção
- Bancos existentes precisam de `database/migracao.sql` (veja `docs/BANCO.md`)

### Removido
- Páginas PHP de `public/` e o CSS e JavaScript antigos
- Suporte à instalação copiando a pasta para o XAMPP
