*** Settings ***
Documentation     Testes da tela de login.
Resource          recursos/comum.resource
Suite Setup       Abrir o sistema
Suite Teardown    Close All Browsers
Test Setup        Ir para a tela de login

*** Test Cases ***
A tela de login deve abrir
    Page Should Contain        Bem-vindo de volta
    Page Should Contain Element    name:senha

Senha errada deve mostrar mensagem de erro
    Fazer login    usuario_que_nao_existe    senhaerrada
    A mensagem deve ser    Usuário ou senha incorretos.

Usuário cadastrado deve conseguir entrar
    ${usuario}=    Cadastrar usuário novo
    Fazer login    ${usuario}    ${SENHA}
    Wait Until Page Contains    Olá, ${usuario}
