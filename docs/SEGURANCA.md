# Segurança e publicação

## O que já existe

- Senhas e respostas de segurança guardadas com `password_hash()`
- Consultas com prepared statements (PDO)
- Cookie de sessão `HttpOnly` e `SameSite=Lax`, com novo identificador no login
- `POST` aceito só em JSON, contra CSRF
- Ações filtradas pelo usuário da sessão
- Apache publica apenas o front compilado e `/api`
- Erros internos vão para o log, não para a tela
- Porta 8080 aberta só para o próprio computador (`127.0.0.1`)

## Antes de publicar na internet

- [ ] HTTPS e cookie de sessão com `Secure`
- [ ] Senhas de banco próprias, fora do `compose.yaml`
- [ ] Limite de tentativas no login e na recuperação de senha
- [ ] Mensagem única no login (hoje diz se o usuário não existe ou se a senha está errada)
- [ ] Remover os dados de exemplo do `schema.sql`
- [ ] Backup periódico do banco

Perguntas de segurança são mais fracas que recuperação por e-mail, pois as respostas podem ser descobertas. Considere trocar antes de ter usuários reais.
