# Testes automatizados

Testes de interface do Cronos Painel com [Robot Framework](https://robotframework.org/) e [SeleniumLibrary](https://robotframework.org/SeleniumLibrary/SeleniumLibrary.html). Eles abrem o Firefox e usam o sistema como uma pessoa faria.

**O que é coberto:** login, recuperação de senha, cadastro e saída (15 casos, em `login.robot`).

## Pré-requisitos

- Docker com Compose, para rodar o sistema
- Python 3 (com `venv`)
- Firefox

O `geckodriver`, que o Selenium usa para controlar o Firefox, é baixado automaticamente quando não está instalado.

## Instalação (uma vez)

```bash
cd tests
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Em cada terminal novo, ative o ambiente antes de rodar: `source .venv/bin/activate`.

## Preparar os dados

Suba o sistema, na raiz do projeto:

```bash
docker compose up -d --build
```

Os testes CT004 a CT009 e o CT012 usam uma conta fixa. Crie-a **uma vez**, em <http://localhost:8080/#/cadastro>:

| Campo | Valor |
|---|---|
| Nome de usuário | `rogerinho` |
| E-mail | `r@gmail.com` |
| Senha | `123456` |
| Primeiro animal de estimação | `Rex` |
| Cidade onde nasceu | `Fordlandia` |
| Primeira escola | `Ford` |

Sem essa conta, CT004, CT005 e CT012 falham, e CT007 a CT009 passam sem testar de fato a resposta errada.

## Execução

Dentro de `tests/`:

```bash
robot -d resultados login.robot                  # todos os testes
robot -d resultados -t "CT010*" login.robot      # um teste
robot -d resultados -t "CT01*" login.robot       # CT010 a CT015
```

Para rodar sem abrir janela, troque `firefox` por `headlessfirefox` na linha `Suite Setup`.

## Resultados

Ficam em `resultados/`, que não vai para o git.

| Arquivo | Conteúdo |
|---|---|
| `report.html` | Resumo do que passou e falhou |
| `log.html` | Passo a passo, com a imagem da tela no momento da falha |
| `output.xml` | Dados para ferramentas de CI |

## Casos de teste

### Login

| Caso | Cenário | Resultado esperado |
|---|---|---|
| CT001 | Abrir o sistema | Tela "Bem-vindo de volta" |
| CT002 | Senha incorreta | "Usuário ou senha incorretos" |
| CT003 | Usuário incorreto | "Usuário ou senha incorretos" |
| CT004 | Login válido com e-mail | Painel com "Olá," |

### Recuperação de senha

| Caso | Cenário | Resultado esperado |
|---|---|---|
| CT005 | Respostas corretas, nova senha e login | Painel com "Olá," |
| CT006 | E-mail não cadastrado | "E-mail ou respostas incorretos." |
| CT007 | Animal de estimação incorreto | "E-mail ou respostas incorretos." |
| CT008 | Cidade incorreta | "E-mail ou respostas incorretos." |
| CT009 | Escola incorreta | "E-mail ou respostas incorretos." |

### Cadastro e saída

| Caso | Cenário | Resultado esperado |
|---|---|---|
| CT010 | Cadastro válido | "Conta criada com sucesso!" |
| CT011 | Senhas diferentes | "As senhas não conferem." |
| CT012 | E-mail já cadastrado | "Usuário ou email já cadastrados." |
| CT013 | Entrar na conta nova com o usuário | Painel com "Olá," |
| CT014 | Entrar na conta nova com o e-mail | Painel com "Olá," |
| CT015 | Clicar em "Sair" | Volta para "Bem-vindo de volta" |

## Como o `login.robot` é organizado

| Seção | Conteúdo |
|---|---|
| `Settings` | Bibliotecas, tempo de espera e o que roda antes e depois |
| `Variables` | `${URL}` do sistema |
| `Keywords` | Ações reaproveitadas |
| `Test Cases` | Os casos CT |

O navegador abre uma vez (`Suite Setup`) e fecha no fim (`Suite Teardown`). Antes de cada caso, `Ir para o login` apaga os cookies, para nenhum teste herdar a sessão do anterior.

| Keyword | O que faz | Argumentos |
|---|---|---|
| `Ir para o login` | Desloga e abre a tela de login | nenhum |
| `Fazer Login` | Preenche e clica em Entrar | usuário ou e-mail, senha |
| `Alterar Senha` | Recupera e redefine a senha | e-mail, três respostas, senha, confirmação |
| `Alterar Senha com valores incorretos` | Tenta recuperar e confere o erro | e-mail, três respostas |
| `Criar conta` | Preenche e envia o cadastro | nome, e-mail, senha, confirmação |
| `Criar conta nova` | Cadastra um nome aleatório e devolve o nome | nenhum |

## Localizadores

| Tela | Elemento | Localizador |
|---|---|---|
| Login | Usuário ou e-mail | `name:usuario` |
| Login, cadastro, nova senha | Senha | `name:senha` |
| Cadastro, nova senha | Confirmar senha | `name:confirmar` |
| Cadastro | Nome de usuário | `name:usuario` |
| Cadastro, recuperação | E-mail | `name:email` |
| Cadastro, recuperação | Perguntas | `name:resposta1` a `name:resposta3` |
| Painel | Sair | `xpath://button[normalize-space()='Sair']` |

Links e botões podem ser localizados pelo texto: `Click Link    Criar conta`, `Click Button    Entrar`.

## Escrevendo novos testes

1. Nomeie como `CT016 - comportamento esperado`.
2. Separe comandos e argumentos com **4 espaços**.
3. A keyword faz a ação; o teste confere o resultado.
4. Todo teste termina com uma conferência (`Wait Until ...`). Sem isso, o próximo pode começar antes de o sistema responder.
5. Espere a tela nova aparecer antes de digitar nela.
6. Use dados aleatórios quando o teste criar algo.

## Problemas comuns

| Mensagem | Causa provável |
|---|---|
| `No keyword with name '...' found` | Falta espaço entre o comando e o argumento |
| `Text '...' did not appear` | Texto diferente do da tela (acentos e maiúsculas contam) |
| `Element 'name:...' not visible` | Localizador errado, ou o passo anterior não esperou a resposta |
| `Button with locator '...' not found` | Pode ser um link: use `Click Link` |
| Falha ao abrir o sistema | Confira `docker compose ps` |
| Tela mostra "Muitas tentativas" | Limite de segurança; veja abaixo |

## Limite de tentativas

O sistema bloqueia por 15 minutos quem insiste demais. Rodando a suíte inteira cerca de 6 vezes nesse intervalo, o limite é atingido e testes corretos passam a falhar. Para zerar, na raiz do projeto:

```bash
docker compose exec -T db mariadb -ucronos -pcronos cronos -e "DELETE FROM tentativas"
```

## Limpar as contas de teste

Cada execução cria contas com o prefixo `rf_`. Para apagá-las:

```bash
docker compose exec -T db mariadb -ucronos -pcronos cronos -e "DELETE FROM users WHERE username LIKE 'rf\_%'"
```

Rode os testes apenas em um ambiente local ou de testes: eles criam contas e redefinem a senha da conta fixa.

## Ainda não coberto

- Painel: registro de estudo, cronômetro, metas e objetivos
- Campos obrigatórios vazios e nome de usuário com `@`
- Bloqueio por excesso de tentativas
- Execução automática em CI
