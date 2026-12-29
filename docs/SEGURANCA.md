# Segurança e publicação

## O que já existe

- Senhas e respostas de segurança guardadas com `password_hash()`
- Consultas com prepared statements (PDO)
- Cookie de sessão `HttpOnly` e `SameSite=Lax`, com novo identificador no login
- `POST` aceito só em JSON, contra CSRF
- Ações filtradas pelo usuário da sessão
- Limite de tentativas no login e na recuperação de senha
- Mensagem única no login
- Permissão de nova senha expira em 10 minutos
- Perguntas de segurança não podem ser trocadas por uma sessão aberta
- Apache publica apenas o front compilado e `/api`
- Erros internos vão para o log, não para a tela
- Porta 8080 aberta só para o próprio computador (`127.0.0.1`)

## Antes de publicar na internet

- [ ] HTTPS e cookie de sessão com `Secure`
- [ ] Senhas de banco próprias, fora do `compose.yaml`
- [ ] Backup periódico do banco
- [ ] Atrás de proxy, repassar o IP real do visitante (sem isso o limite por IP vale para todos juntos)
- [ ] O cadastro ainda informa que um usuário ou e-mail já existe

Perguntas de segurança são mais fracas que recuperação por e-mail, pois as respostas podem ser descobertas. Considere trocar antes de ter usuários reais.
