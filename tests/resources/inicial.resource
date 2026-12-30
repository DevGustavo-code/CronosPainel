*** Settings ***
Resource   login.resource
Library    DateTime

*** Variables ***
${CRONO}    //form[.//p[@role='timer']]
${TEMPO}    css:p[role="timer"]

*** Keywords ***
# Feramantas
Gerar materia e hora
    ${materia}=    Generate Random String  8
    ${horas}=   Evaluate    random.randint(1, 8)
    RETURN   ${materia}   ${horas}

Validar estudo cadastrado
    [Arguments]    ${materia}    ${horas}
    Wait Until Element Is Not Visible    css:[role="dialog"]
    # linha em "Últimos registros"
    # Wait Until Element Is Visible    xpath://li[time][span[normalize-space()='${materia}']]/strong[normalize-space()='${horas}h']
    # linha em "Por matéria"
    Wait Until Element Is Visible    xpath://li/div[span[normalize-space()='${materia}']]/strong[normalize-space()='${horas}h']

# Funçoẽs
Ir para a tela inicial
    [Documentation]    Só faz login quando não há sessão: o sistema limita a 50 logins a cada 15 minutos.
    [Arguments]  ${login}   ${senha}
    Go To    ${URL}
    Reload Page
    Wait Until Page Contains Element    css:nav[aria-label="Período"], input[name="usuario"]
    ${deslogado}=    Run Keyword And Return Status    Page Should Contain Element    name:usuario
    IF    ${deslogado}    Fazer Login   ${login}   ${senha}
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
    Validar estudo cadastrado  ${materia}   ${horas}

Registrar estudo usando o botão cancelar
    ${materia}   ${horas}=  Gerar materia e hora
    Abrir modal Registrar estudo
    Input Text    name:materia  ${materia}
    Input Text    name:horas   ${horas} 
    Cancelar no modal Registrar estudo

Registrar estudo em data passada
    [Arguments]  ${data}
    ${materia}   ${horas}=  Gerar materia e hora
    Abrir modal Registrar estudo
    Input Text    name:materia  ${materia}
    Input Text    name:horas    ${horas}
    Input Text    name:data     ${data}
    Salvar no modal Registrar estudo
    Validar estudo cadastrado   ${materia}   ${horas}

Registrar estudo em data futura  
    [Arguments]  ${data}
    ${materia}   ${horas}=  Gerar materia e hora
    Abrir modal Registrar estudo
    Input Text    name:materia  ${materia}
    Input Text    name:horas    ${horas}
    Input Text    name:data     ${data}
    Salvar no modal Registrar estudo
    # o navegador barra a data futura, então o modal continua aberto
    Element Should Be Visible    css:[role="dialog"]

Trocar tema
    [Documentation]    Funciona começando no tema claro ou no escuro: troca e depois volta.
    ${escuro}=    Tema escuro ativo
    Alternar tema e conferir    ${{ not $escuro }}
    Alternar tema e conferir    ${escuro}

Tema escuro ativo
    ${classes}=    Get Element Attribute    css:html    class
    RETURN    ${{ 'dark' in ($classes or '').split() }}

Alternar tema e conferir
    [Arguments]    ${escuro}
    Click Button    css:button[aria-label="Alternar tema"]
    IF    ${escuro}
        Wait Until Page Contains Element    css:html.dark
    ELSE
        Wait Until Page Does Not Contain Element    css:html.dark
    END

Trocar periodo
    [Arguments]    ${periodo}
    ${botao}=    Set Variable    //nav[@aria-label='Período']//button[normalize-space()='${periodo}']
    Click Button    xpath:${botao}
    Wait Until Page Contains Element    xpath:${botao}\[@aria-pressed='true']

Trocar para semana
    Trocar periodo    Semana

Trocar para mes
    Trocar periodo    Mês

Trocar para ano
    Trocar periodo    Ano

Definir meta
    ${materia}  ${horas}=  Gerar materia e hora
    Click Button   xpath://button[normalize-space()='Definir' or normalize-space()='Alterar']
    Wait Until Element Is Visible  name:horas
    Input Text   name:horas  ${horas}
    Click Button  xpath://*[@role='dialog']//button[normalize-space()='Salvar']
    Wait Until Element Is Not Visible    css:[role="dialog"]

Definir meta usando o clancelar
    ${materia}  ${horas}=  Gerar materia e hora
    Click Button   xpath://button[normalize-space()='Definir' or normalize-space()='Alterar']
    Wait Until Element Is Visible  name:horas
    Input Text   name:horas  ${horas}
    Click Button  xpath://*[@role='dialog']//button[normalize-space()='Cancelar']
    Wait Until Element Is Not Visible    css:[role="dialog"]

# Cronômetro
Preparar cronometro
    [Documentation]    O tempo fica no navegador; limpa para um teste não herdar o do outro.
    Execute Javascript    localStorage.clear()
    Reload Page
    Wait Until Element Is Visible    ${TEMPO}

Preencher materia do cronometro
    ${materia}    ${horas}=    Gerar materia e hora
    Input Text    css:input[aria-label="Matéria do cronômetro"]    ${materia}
    RETURN    ${materia}

Clicar no cronometro
    [Arguments]    ${botao}
    Click Button    xpath:${CRONO}//button[normalize-space()='${botao}']

Simular tempo estudado
    [Documentation]    Grava um tempo pausado no navegador, sem precisar esperar de verdade.
    [Arguments]    ${materia}    ${milissegundos}
    ${usuario}=    Get Text    xpath://header//strong
    Execute Javascript    localStorage.setItem('cronos:cronometro:' + arguments[0], JSON.stringify({materia: arguments[1], acumulado: Number(arguments[2]), desde: null}))
    ...    ARGUMENTS    ${usuario}    ${materia}    ${milissegundos}
    Reload Page
    Wait Until Element Is Visible    ${TEMPO}

Cronometro deve estar zerado
    Wait Until Element Contains    ${TEMPO}    00:00:00
    Element Should Be Disabled    xpath:${CRONO}//button[normalize-space()='Salvar']
    Element Should Be Disabled    css:button[aria-label="Zerar cronômetro"]

Testando cronometro
    [Documentation]    Fluxo real: conta mais de 1 minuto e salva.
    Preparar cronometro
    ${materia}=    Preencher materia do cronometro
    Clicar no cronometro    Iniciar
    Sleep    61s
    Clicar no cronometro    Salvar
    Wait Until Page Contains    0h01 de ${materia} registrado.
    Cronometro deve estar zerado
    Excluir registro    ${materia}

# Registros
Registrar estudo com materia
    ${materia}    ${horas}=    Gerar materia e hora
    Abrir modal Registrar estudo
    Input Text    name:materia    ${materia}
    Input Text    name:horas    ${horas}
    Salvar no modal Registrar estudo
    Validar estudo cadastrado    ${materia}    ${horas}
    RETURN    ${materia}

Clicar em excluir registro
    [Arguments]    ${materia}
    Click Button    css:button[aria-label="Excluir registro de ${materia}"]

Excluir registro
    [Arguments]    ${materia}
    Clicar em excluir registro    ${materia}
    Handle Alert    ACCEPT
    Wait Until Page Does Not Contain Element    css:button[aria-label="Excluir registro de ${materia}"]

# Objetivos
Adicionar objetivo
    ${objetivo}    ${horas}=    Gerar materia e hora
    Input Text    css:input[aria-label="Novo objetivo"]    ${objetivo}
    Click Button    xpath://button[normalize-space()='Adicionar']
    Wait Until Element Is Visible    css:button[aria-label="Excluir ${objetivo}"]
    RETURN    ${objetivo}

Excluir objetivo
    [Arguments]    ${objetivo}
    Click Button    css:button[aria-label="Excluir ${objetivo}"]
    Wait Until Page Does Not Contain Element    css:button[aria-label="Excluir ${objetivo}"]
