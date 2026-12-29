# Testes automatizados (Robot Framework)

Testam o sistema pelo navegador (Firefox), como um usuário faria.

## Preparar (uma vez)

```bash
cd tests
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

## Rodar

Com o sistema no ar (`docker compose up -d --build`):

```bash
.venv/bin/robot -d resultados login.robot            # sem abrir janela
.venv/bin/robot -d resultados -v NAVEGADOR:firefox login.robot   # assistindo
.venv/bin/robot -d resultados -t "Senha errada*" login.robot     # um teste só
```

O relatório fica em `resultados/report.html`, e o passo a passo em `resultados/log.html`.

## Como o arquivo é organizado

| Seção | Para que serve |
|---|---|
| `*** Settings ***` | Bibliotecas, arquivos importados, o que roda antes e depois |
| `*** Variables ***` | Valores reaproveitados, como `${URL}` |
| `*** Keywords ***` | Seus próprios comandos, feitos de outros comandos |
| `*** Test Cases ***` | Os testes em si |

**Atenção:** separe o comando dos argumentos com **2 ou mais espaços** (use 4).

## Criar um teste novo

1. Escreva o nome do teste como uma frase sobre o comportamento esperado.
2. Siga três passos: preparar, agir, conferir.
3. Se repetir os mesmos passos em dois testes, transforme em keyword no `comum.resource`.
4. Prefira localizar campos por `name:...`. Use o F12 do navegador para descobrir.

Exemplo, para colar no fim de `login.robot`:

```robotframework
Link Criar conta deve abrir o cadastro
    Click Link    Criar conta
    Wait Until Element Is Visible    name:confirmar
```

## Sugestões para você praticar

- [ ] Entrar usando o e-mail em vez do usuário
- [ ] Cadastro com senhas diferentes mostra "As senhas não conferem."
- [ ] Sair volta para o login (botão `Sair`)
- [ ] Criar um objetivo (campo `name:titulo`, botão `Adicionar`)
- [ ] Registrar estudo (botão `Registrar estudo`; há dois botões `Salvar` na tela)

Referência dos comandos: <https://robotframework.org/SeleniumLibrary/SeleniumLibrary.html>

## Cuidados

- Os testes usam o banco local. Para apagar as contas criadas por eles, na raiz do projeto:

  ```bash
  docker compose exec -T db mariadb -ucronos -pcronos cronos -e "DELETE FROM users WHERE username LIKE 'rf\_%'"
  ```

- Há limite de 50 tentativas de login a cada 15 minutos. Se aparecer "Muitas tentativas" ao rodar muitas vezes, zere a contagem:

  ```bash
  docker compose exec -T db mariadb -ucronos -pcronos cronos -e "DELETE FROM tentativas"
  ```
