# Desenvolvimento

Requisitos: Docker com Compose e Node 22.

```bash
docker compose -f compose.yaml -f compose.dev.yaml up -d --build
cd frontend
npm install
npm run dev
```

Abra **http://localhost:5173**. O React recarrega sozinho, o PHP montado do seu computador vale na hora e o Vite repassa `/api` para a porta 8080.

Para usar outra API: `API_URL=http://host:porta npm run dev`.

A porta 8080 continua servindo o front **compilado**. Para atualizá-la, rode `docker compose up -d --build`.

## Antes de entregar

```bash
cd frontend && npm run build
docker compose up -d --build
```

Os testes com Robot Framework estão em [tests/](../tests/README.md). Eles cobrem login, recuperação de senha, cadastro e saída. O painel (registro de estudo, cronômetro, meta e objetivos) ainda precisa ser conferido no navegador.

## Problemas comuns

| Sintoma | O que fazer |
|---|---|
| "Não foi possível falar com o servidor" | Veja `docker compose ps` e `docker compose logs web` |
| "Erro interno" | `docker compose logs web`; confira se o `db` está saudável |
| Porta 8080 ocupada | Troque a porta em `compose.yaml` (e use `API_URL` no Vite) |
| Mudança no React não aparece na 8080 | Reconstrua com `--build` |
| Mudança no `schema.sql` não aparece | Veja [BANCO.md](BANCO.md) |
| Tema não é lembrado | Verifique se o navegador aceita cookies |
