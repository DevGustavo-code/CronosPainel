*** Settings ***
Resource   login.resource
Library    DateTime

*** Keywords ***
Gerar materia e hora
    ${materia}=    Generate Random String  8
    ${horas}=   Evaluate    random.randint(1, 8)
    RETURN   ${materia}   ${horas}

Ir para a tela inicial
    [Arguments]  ${login}   ${senha}
    Ir para o login
    Fazer Login   ${login}   ${senha}
    Wait Until Element Is Visible   css:nav[aria-label="Período"]

Abrir modal Registrar estudo
    Click Button   xpath://button[normalize-space()='Registrar estudo']
    Wait Until Element Is Visible  name:materia

Salvar no modal Registrar estudo
    Click Button  xpath://*[@role='dialog']//button[normalize-space()='Salvar']

Cancelar no modal Registrar estudo
    Click Button  xpath://*[@role='dialog']//button[normalize-space()='Cancelar']

Registrar estudo
    ${materia}   ${horas}=  Gerar materia e hora
    Abrir modal Registrar estudo
    Input Text    name:materia  ${materia}
    Input Text    name:horas   ${horas} 
    Salvar no modal Registrar estudo

Registrar estudo usando o botão cancelar
    ${materia}   ${horas}=  Gerar materia e hora
    Abrir modal Registrar estudo
    Input Text    name:materia  ${materia}
    Input Text    name:horas   ${horas} 
    Cancelar no modal Registrar estudo

Registrar estudo em outra data
    [Arguments]  ${data}
    ${materia}   ${horas}=  Gerar materia e hora
    Abrir modal Registrar estudo
    Input Text    name:materia  ${materia}
    Input Text    name:horas    ${horas}
    Input Text    name:data     ${data}
    Salvar no modal Registrar estudo