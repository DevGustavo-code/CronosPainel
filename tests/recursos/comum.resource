*** Settings ***
Documentation     O que é reaproveitado pelos testes: configurações e palavras-chave (keywords).
Library           SeleniumLibrary    timeout=10s
Library           String

*** Variables ***
${URL}            http://localhost:8080
# para ver o navegador na tela:  robot -v NAVEGADOR:firefox ...
${NAVEGADOR}      headlessfirefox
${SENHA}          senha123

*** Keywords ***
Abrir o sistema
    Open Browser    ${URL}    ${NAVEGADOR}
    Set Window Size    1280    900

Ir para a tela de login
    [Documentation]    Cada teste começa deslogado, sem depender do anterior.
    Delete All Cookies
    Go To    ${URL}/#/login
    Reload Page
    Wait Until Element Is Visible    name:usuario

Fazer login
    [Arguments]    ${usuario}    ${senha}
    Input Text        name:usuario    ${usuario}
    Input Password    name:senha      ${senha}
    Click Button      Entrar

Cadastrar usuário novo
    [Documentation]    Cria uma conta com nome aleatório e devolve o nome.
    ${sufixo}=    Generate Random String    8    [LOWER][NUMBERS]
    VAR    ${usuario}    rf_${sufixo}
    Go To    ${URL}/#/cadastro
    Wait Until Element Is Visible    name:email
    Input Text        name:usuario      ${usuario}
    Input Text        name:email        ${usuario}@teste.com
    Input Password    name:senha        ${SENHA}
    Input Password    name:confirmar    ${SENHA}
    Input Text        name:resposta1    rex
    Input Text        name:resposta2    recife
    Input Text        name:resposta3    escola
    Click Button      Cadastrar agora
    Wait Until Page Contains    Conta criada com sucesso
    RETURN    ${usuario}

A mensagem deve ser
    [Arguments]    ${texto}
    Wait Until Element Contains    css:[role="alert"]    ${texto}
