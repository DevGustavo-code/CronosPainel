*** Settings ***
Library    SeleniumLibrary    timeout=20s
Library    String
Suite Setup    Open Browser    ${URL}    firefox
Suite Teardown     Close All Browsers
Test Setup    Ir para o login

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

*** Test Cases ***
CT001 - Abrir tela de login
    Wait Until Page Contains    Bem-vindo de volta

CT002 - Login com senha incorreta
    Fazer Login   rogerinho    senhaerrada
    Wait Until Page Contains    Usuário ou senha incorretos

CT003 - Login com usuario incorreto
    Fazer Login   rogerinho78    123456
    Wait Until Page Contains    Usuário ou senha incorretos

CT004 - Login
    Fazer Login   r@gmail.com   123456
    Wait Until Page Contains    Olá,

CT005 - Login alterando a senha
    Alterar Senha    r@gmail.com    Rex    Fordlandia    Ford    123456    123456
    Fazer Login   r@gmail.com   123456
    Wait Until Page Contains    Olá,

CT006 - Alterando senha com email incoreto 
    Alterar Senha com valores incorretos    vasco@gmail.com    Rex    Fordlandia    Ford    

CT007 - Alterando senha com animal de estimação incoreto 
    Alterar Senha com valores incorretos    r@gmail.com    Rexona    Fordlandia    Ford

CT008 - Alterando senha com a cidade incoreta
    Alterar Senha com valores incorretos    r@gmail.com    Rex    Toyotalandia    Ford

CT009 - Alterando senha com a escola incoreta
    Alterar Senha com valores incorretos    r@gmail.com    Rex   Fordlandia    Toyota

CT010 - Criando conta valida
    Criar conta nova

CT011 - Criando conta com senhas diferentes
    Criar conta    rf_diferente    rf_diferente@teste.com    123456    654321
    Wait Until Page Contains    As senhas não conferem.

CT012 - Criando conta com email ja cadastrado
    Criar conta    rf_repetido    r@gmail.com    123456    123456
    Wait Until Page Contains    Usuário ou email já cadastrados.

CT013 - Entrando com a conta criada usando o usuario
    ${usuario}=    Criar conta nova
    Fazer Login    ${usuario}    123456
    Wait Until Page Contains    Olá,

CT014 - Entrando com a conta criada usando o email
    ${usuario}=    Criar conta nova
    Fazer Login    ${usuario}@teste.com    123456
    Wait Until Page Contains    Olá,

CT015 - Sair do sistema
    ${usuario}=    Criar conta nova
    Fazer Login    ${usuario}    123456
    Wait Until Page Contains    Olá,
    Click Button    xpath://button[normalize-space()='Sair']
    Wait Until Page Contains    Bem-vindo de volta
