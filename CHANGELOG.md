# Histórico de mudanças

## Não publicado — migração do front para React

### Adicionado
- Interface em React com Vite, Tailwind, shadcn/ui e Recharts
- API JSON em `api/`
- Imagem Docker que compila o front e serve tudo na porta 8080
- `compose.dev.yaml` para desenvolvimento
- Documentação em `docs/`

### Alterado
- Cadastro exige usuário de 3 a 20 caracteres, e-mail válido e senha de 6 ou mais
- `config/db.php` não mostra mais o erro do banco na tela
- Os serviços reiniciam sozinhos (`restart: unless-stopped`)

### Removido
- Páginas PHP de `public/` e o CSS e JavaScript antigos
- Suporte à instalação copiando a pasta para o XAMPP
