**** Settings ***
Resource   ../resources/inicial.resource
Suite Setup  Open Browser   ${URL}  firefox
Suite Teardown   Close All Browsers
Test Setup   Ir para a tela inicial   QA_teste    123456

*** Test Cases ***
CT001 - Registar estudo 
    Registrar estudo

CT002 - Registrar estudo usando o botão de cancelar
    Registrar estudo usando o botão cancelar 

CT003 - Registrar estudo em um data futura
    ${amanha} =    Get Current Date   increment=1 day   result_format=%Y-%m-%d
    Registrar estudo em data futura   ${amanha} 

CT004 - Registrar estudo em uma data passada
    ${ontem} =    Get Current Date   increment=-1 day  result_format=%Y-%m-%d
    Registrar estudo em data passada  ${ontem}

CT005 - Trocar tema
    Trocar tema

CT006 - Trocar Periodo
    Trocar para mes
    Trocar para ano 
    Trocar para semana

CT007 - Definir metas
    Trocar para mes
    Definir meta
    Trocar para ano 
    Definir meta
    Trocar para semana
    Definir meta

CT008 - Definir metas usando o clancelar
    Trocar para mes
    Definir meta usando o clancelar
    Trocar para ano 
    Definir meta usando o clancelar
    Trocar para semana
    Definir meta usando o clancelar

CT009 - Testando o cronometro
    Testando cronometro

CT010 - Cronometro começa zerado
    Preparar cronometro
    Cronometro deve estar zerado

CT011 - Iniciar, pausar e continuar o cronometro
    Preparar cronometro
    Preencher materia do cronometro
    Clicar no cronometro    Iniciar
    Wait Until Element Does Not Contain    ${TEMPO}    00:00:00
    Clicar no cronometro    Pausar
    ${pausado}=    Get Text    ${TEMPO}
    Sleep    2s
    Element Text Should Be    ${TEMPO}    ${pausado}
    Clicar no cronometro    Continuar
    Wait Until Element Does Not Contain    ${TEMPO}    ${pausado}

CT012 - Cronometro continua contando depois de recarregar a pagina
    Preparar cronometro
    Preencher materia do cronometro
    Clicar no cronometro    Iniciar
    Wait Until Element Does Not Contain    ${TEMPO}    00:00:00
    Reload Page
    Wait Until Element Is Visible    xpath:${CRONO}//button[normalize-space()='Pausar']
    Element Should Not Contain    ${TEMPO}    00:00:00

CT013 - Não salvar menos de 1 minuto
    Preparar cronometro
    Simular tempo estudado    CurtoDemais    30000
    Clicar no cronometro    Salvar
    Wait Until Page Contains    Estude pelo menos 1 minuto antes de salvar.
    Element Should Contain    ${TEMPO}    00:00:30

CT014 - Zerar o cronometro
    Preparar cronometro
    Simular tempo estudado    Zerar    120000
    Click Button    css:button[aria-label="Zerar cronômetro"]
    Handle Alert    DISMISS
    Element Should Contain    ${TEMPO}    00:02:00
    Click Button    css:button[aria-label="Zerar cronômetro"]
    Handle Alert    ACCEPT
    Cronometro deve estar zerado

CT015 - Confirmação ao salvar mais de 6 horas
    Preparar cronometro
    Simular tempo estudado    Esquecido    25200000
    Clicar no cronometro    Salvar
    ${mensagem}=    Handle Alert    DISMISS
    Should Contain    ${mensagem}    Registrar 7h de estudo?
    Element Should Contain    ${TEMPO}    07:00:00

CT016 - Excluir um registro
    ${materia}=    Registrar estudo com materia
    Excluir registro    ${materia}

CT017 - Cancelar a exclusão de um registro
    ${materia}=    Registrar estudo com materia
    Clicar em excluir registro    ${materia}
    Handle Alert    DISMISS
    Element Should Be Visible    css:button[aria-label="Excluir registro de ${materia}"]
    Excluir registro    ${materia}

CT018 - Não registrar estudo sem materia
    Abrir modal Registrar estudo
    Input Text    name:horas    1
    Salvar no modal Registrar estudo
    Element Should Be Visible    css:[role="dialog"] input[name="materia"]:invalid

CT019 - Adicionar e excluir um objetivo
    ${objetivo}=    Adicionar objetivo
    Excluir objetivo    ${objetivo}

CT020 - Concluir um objetivo
    ${objetivo}=    Adicionar objetivo
    Click Button    css:button[aria-label="Concluir ${objetivo}"]
    Wait Until Page Does Not Contain Element    css:button[aria-label="Concluir ${objetivo}"]
    Page Should Contain Element    xpath://span[normalize-space()='${objetivo}' and contains(@class,'line-through')]
    Excluir objetivo    ${objetivo}

CT021 - Meta definida aparece no painel
    ${materia}    ${horas}=    Gerar materia e hora
    Click Button    xpath://button[normalize-space()='Definir' or normalize-space()='Alterar']
    Wait Until Element Is Visible    name:horas
    Input Text    name:horas    ${horas}
    Click Button    xpath://*[@role='dialog']//button[normalize-space()='Salvar']
    Wait Until Element Is Visible    xpath://p[contains(., 'de ${horas}h')]

CT022 - Grafico e calendario mostram o estudo registrado
    ${materia}=    Registrar estudo com materia
    Wait Until Page Contains Element    css:.recharts-bar-rectangle
    Element Should Be Visible    css:[role="img"][aria-label*="com estudo"]
    Excluir registro    ${materia}
