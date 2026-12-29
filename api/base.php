<?php
// Base comum da API JSON usada pelo front em React
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function responder($dados, int $status = 200): never {
    http_response_code($status);
    echo json_encode($dados);
    exit;
}

function erro(string $mensagem, int $status = 422): never {
    responder(['erro' => $mensagem], $status);
}

set_exception_handler(function (Throwable $e) {
    error_log($e);
    erro('Erro interno. Tente novamente.', 500);
});

session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../controllers/perguntas.php';

date_default_timezone_set('America/Sao_Paulo');

// Corpo da requisição POST. Exigir JSON impede que formulários de outros sites
// enviem ações usando a sessão do usuário (CSRF).
function corpo(): array {
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
        erro('Requisição inválida.', 415);
    }
    $dados = json_decode(file_get_contents('php://input'), true);
    return is_array($dados) ? $dados : [];
}

function texto(array $dados, string $campo): string {
    $valor = $dados[$campo] ?? '';
    return is_scalar($valor) ? (string) $valor : '';
}

function respostas(array $dados): array {
    $r = $dados['respostas'] ?? [];
    return is_array($r) ? array_map(fn($v) => is_scalar($v) ? (string) $v : '', $r) : [];
}
