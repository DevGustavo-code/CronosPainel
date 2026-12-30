*** Settings ***
Resource   ../resources/login.resource
Suite Setup    Open Browser    ${URL}    firefox
Suite Teardown     Close All Browsers
Test Setup    Ir para o login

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
