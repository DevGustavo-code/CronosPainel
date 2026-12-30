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
    Registrar estudo em outra data   ${amanha} 

CT004 - Registrar estudo em uma data passada
    ${ontem} =    Get Current Date   increment=-1 day  result_format=%Y-%m-%d
    Registrar estudo em outra data   ${ontem}