<?php
// Perguntas de segurança usadas no cadastro e na recuperação de senha
const PERGUNTAS = [
    1 => 'Nome do seu primeiro animal de estimação?',
    2 => 'Cidade onde você nasceu?',
    3 => 'Nome da sua primeira escola?',
];

// ignora maiúsculas e espaços nas pontas
function normalizarResposta($resposta) {
    return mb_strtolower(trim($resposta));
}

function hashRespostas(array $respostas) {
    $hashes = [];
    foreach (array_keys(PERGUNTAS) as $n) {
        $hashes[] = password_hash(normalizarResposta($respostas[$n] ?? ''), PASSWORD_DEFAULT);
    }
    return $hashes;
}

function respostasPreenchidas(array $respostas) {
    foreach (array_keys(PERGUNTAS) as $n) {
        if (normalizarResposta($respostas[$n] ?? '') === '') return false;
    }
    return true;
}
