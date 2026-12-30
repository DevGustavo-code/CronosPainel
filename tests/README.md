# Testes automatizados

Testes de interface do Cronos Painel com [Robot Framework](https://robotframework.org/) e [SeleniumLibrary](https://robotframework.org/SeleniumLibrary/SeleniumLibrary.html). Eles abrem o Firefox e usam o sistema como uma pessoa faria.

**O que é coberto:**

- `robot/login.robot`: login, recuperação de senha, cadastro e saída (15 casos)
- `robot/inicial.robot`: painel, com registro de estudo, tema, período, metas, cronômetro e objetivos (22 casos)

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

No `login.robot`, os testes CT004 a CT009 e o CT012 usam uma conta fixa. Crie-a **uma vez**, em <http://localhost:8080/#/cadastro>:

| Campo | Valor |
|---|---|
| Nome de usuário | `rogerinho` |
| E-mail | `r@gmail.com` |
| Senha | `123456` |
| Primeiro animal de estimação | `Rex` |
| Cidade onde nasceu | `Fordlandia` |
| Primeira escola | `Ford` |

Sem essa conta, CT004, CT005 e CT012 falham, e CT007 a CT009 passam sem testar de fato a resposta errada.

O `inicial.robot` usa outra conta. Crie-a também **uma vez**, com usuário `QA_teste` e senha `123456` (e-mail e respostas de segurança à sua escolha).

## Execução

Dentro de `tests/`:

```bash
robot -d resultados robot/                             # todos os testes
robot -d resultados robot/login.robot                  # só o login
robot -d resultados robot/inicial.robot                # só o painel
robot -d resultados -t "CT009*" robot/inicial.robot    # um teste
robot -d resultados -t "CT01*" robot/inicial.robot     # CT010 a CT019
```

Para rodar sem abrir janela, use `MOZ_HEADLESS=1` antes do comando:

```bash
MOZ_HEADLESS=1 robot -d resultados robot/
```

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

### Painel (`inicial.robot`)

| Caso | Cenário | Resultado esperado |
|---|---|---|
| CT001 | Registrar estudo | Matéria aparece em "Por matéria" |
| CT002 | Cancelar o registro de estudo | Botão "Cancelar" do modal é acionado |
| CT003 | Registrar em data futura | Modal continua aberto |
| CT004 | Registrar em data passada | Matéria aparece em "Por matéria" |
| CT005 | Trocar o tema e voltar | Tema muda e volta ao inicial |
| CT006 | Trocar o período | Botão do período fica marcado |
| CT007 | Definir metas de mês, ano e semana | Modal fecha após salvar |
| CT008 | Cancelar a definição de metas | Modal fecha |
| CT009 | Cronometrar mais de 1 minuto e salvar | "0h01 de ... registrado." |
| CT010 | Cronômetro sem tempo | `00:00:00`, "Salvar" e "Zerar" desabilitados |
| CT011 | Iniciar, pausar e continuar | Tempo para na pausa e volta a contar |
| CT012 | Recarregar com o cronômetro ligado | Continua contando |
| CT013 | Salvar menos de 1 minuto | "Estude pelo menos 1 minuto antes de salvar." |
| CT014 | Zerar, cancelando e depois confirmando | Mantém o tempo; depois zera |
| CT015 | Salvar mais de 6 horas e cancelar | Pede confirmação e mantém o tempo |
| CT016 | Excluir um registro | Registro some |
| CT017 | Cancelar a exclusão | Registro continua |
| CT018 | Registrar sem matéria | Campo marcado como inválido |
| CT019 | Adicionar e excluir objetivo | Objetivo aparece e some |
| CT020 | Concluir objetivo | Objetivo fica riscado |
| CT021 | Definir meta | Valor aparece no painel |
| CT022 | Gráfico e calendário | Aparecem com o estudo registrado |

O CT009 espera 61 segundos de verdade. Os casos CT013 a CT015 gravam o tempo direto no `localStorage`, sem esperar.

As keywords do painel ficam em `resources/inicial.resource`.

## Como o `login.robot` é organizado

| Seção | Conteúdo |
|---|---|
| `Settings` | Bibliotecas, tempo de espera e o que roda antes e depois |
| `Variables` | `${URL}` do sistema |
| `Keywords` | Ações reaproveitadas |
| `Test Cases` | Os casos CT |

O navegador abre uma vez (`Suite Setup`) e fecha no fim (`Suite Teardown`). Antes de cada caso, `Ir para o login` apaga os cookies, para nenhum teste herdar a sessão do anterior. O `inicial.robot` é diferente: antes de cada caso ele recarrega o painel e só faz login se não houver sessão.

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
| Painel | Tempo do cronômetro | `css:p[role="timer"]` |
| Painel | Matéria do cronômetro | `css:input[aria-label="Matéria do cronômetro"]` |
| Painel | Zerar cronômetro | `css:button[aria-label="Zerar cronômetro"]` |
| Painel | Novo objetivo | `css:input[aria-label="Novo objetivo"]` |
| Painel | Excluir registro | `css:button[aria-label="Excluir registro de <matéria>"]` |

Links e botões podem ser localizados pelo texto: `Click Link    Criar conta`, `Click Button    Entrar`.

## Escrevendo novos testes

1. Nomeie como `CTnnn - comportamento esperado`, seguindo a numeração do arquivo.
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

O sistema bloqueia por 15 minutos quem insiste demais. São 50 logins por IP nesse intervalo, contando os que deram certo. Por isso o `inicial.robot` faz login uma vez e reaproveita a sessão. Rodando a suíte inteira cerca de 6 vezes nesse intervalo, o limite é atingido e testes corretos passam a falhar. Para zerar, na raiz do projeto:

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

- Painel: aviso para cadastrar perguntas de segurança (só aparece em contas antigas)
- Campos obrigatórios vazios e nome de usuário com `@`
- Bloqueio por excesso de tentativas
- Execução automática em CI
