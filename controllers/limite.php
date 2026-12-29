<?php
// Limite de tentativas em janelas de 15 minutos (tabela "tentativas")

function chaveTentativa(string ...$partes): string {
    return hash('sha256', mb_strtolower(implode('|', $partes)));
}

// conta a tentativa e responde se ela ainda está dentro do limite
function dentroDoLimite(string $chave, int $maximo): bool {
    global $pdo;
    // a ordem importa: "total" precisa ser calculado antes de "inicio" mudar
    $pdo->prepare("INSERT INTO tentativas (chave, total, inicio) VALUES (?, 1, NOW())
                   ON DUPLICATE KEY UPDATE
                       total  = IF(inicio < NOW() - INTERVAL 15 MINUTE, 1, total + 1),
                       inicio = IF(total = 1, NOW(), inicio)")
        ->execute([$chave]);
    $stmt = $pdo->prepare("SELECT total FROM tentativas WHERE chave = ?");
    $stmt->execute([$chave]);
    return (int) $stmt->fetchColumn() <= $maximo;
}

function zerarTentativas(string $chave): void {
    global $pdo;
    $pdo->prepare("DELETE FROM tentativas WHERE chave = ?")->execute([$chave]);
}
