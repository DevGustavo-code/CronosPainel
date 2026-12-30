*** Settings ***
Library    SeleniumLibrary    timeout=20s
Library    String

*** Variables ***
${URL}    http://localhost:8080

*** Keywords ***
Ir para o login
    Delete All Cookies
    Go To    ${URL}/#/login
    Reload Page
    Wait Until Element Is Visible    name:usuario

Fazer Login
    [Arguments]    ${usuario}    ${senha}
    Input Text        name:usuario    ${usuario}
    Input Password    name:senha      ${senha}
    Click Button      Entrar

Alterar Senha
    [Arguments]  ${email}    ${pet}    ${cidade}  ${escola}    ${senha1}    ${senha2}
    Click Link    Esqueceu a senha?
    Wait Until Element Is Visible    name:email
    Input Text    name:email    ${email}
    Input Text    name:resposta1    ${pet}
    Input Text    name:resposta2    ${cidade}
    Input Text    name:resposta3    ${escola}
    Click Button    Continuar
    Wait Until Element Is Visible    name:confirmar
    Input Password    name:senha    ${senha1}
    Input Password    name:confirmar    ${senha2}
    Click Button    Redefinir senha
    Wait Until Page Contains    Senha redefinida com sucesso! Faça login.

Alterar Senha com valores incorretos
    [Arguments]  ${email}    ${pet}    ${cidade}  ${escola}    
    Click Link    Esqueceu a senha?
    Wait Until Element Is Visible    name:email
    Input Text    name:email    ${email}
    Input Text    name:resposta1    ${pet}
    Input Text    name:resposta2    ${cidade}
    Input Text    name:resposta3    ${escola}
    Click Button    Continuar
    Wait Until Page Contains   E-mail ou respostas incorretos.

Criar conta
    [Arguments]    ${nome}    ${email}    ${senha1}    ${senha2}
    Click Link    Criar conta
    Wait Until Element Is Visible    name:confirmar
    Input Text        name:usuario      ${nome}
    Input Text        name:email        ${email}
    Input Password    name:senha        ${senha1}
    Input Password    name:confirmar    ${senha2}
    Input Text        name:resposta1    pit
    Input Text        name:resposta2    rio
    Input Text        name:resposta3    primario
    Click Button      Cadastrar agora

Criar conta nova
    [Documentation]    Cadastra um nome aleatório, para o teste poder rodar várias vezes.
    ${sufixo}=    Generate Random String    8    [LOWER][NUMBERS]
    Criar conta    rf_${sufixo}    rf_${sufixo}@teste.com    123456    123456
    Wait Until Page Contains    Conta criada com sucesso! Faça login.
    RETURN    rf_${sufixo}