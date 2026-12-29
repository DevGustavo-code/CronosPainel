<?php
session_start();
require_once '../config/db.php';

$userId = $_SESSION['reset_user_id'] ?? null;
$valido = $userId !== null;
$erro = $valido ? '' : 'Responda as perguntas de segurança primeiro.';
$sucesso = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $valido) {

    $senha = $_POST['senha'] ?? '';
    $confirmar = $_POST['confirmar'] ?? '';

    if (empty($senha) || empty($confirmar)) {
        $erro = 'Preencha todos os campos.';
    } elseif ($senha !== $confirmar) {
        $erro = 'As senhas não conferem.';
    } elseif (strlen($senha) < 6) {
        $erro = 'A senha deve ter no mínimo 6 caracteres.';
    } else {

        $hash = password_hash($senha, PASSWORD_DEFAULT);

        // Atualiza senha
        $sql = "UPDATE users SET password = :senha WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        $stmt->bindParam(':senha', $hash);
        $stmt->bindParam(':id', $userId);
        $stmt->execute();

        unset($_SESSION['reset_user_id']);

        $sucesso = 'Senha redefinida com sucesso! Você já pode fazer login.';
        $valido = false;
    }
}
?>
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cronos Painel - Nova Senha</title>
     <link rel="icon" href="../assets/img/image.png">
    <link rel="stylesheet" href="../assets/css/index.css">
</head>
<body>

<div class="login-container">
    <form method="POST">
        <h2>CRONOS <span>NOVA SENHA</span></h2>

        <?php if ($erro): ?>
            <p style="color:#ff4d4d; text-align:center;"><?= $erro ?></p>
        <?php endif; ?>

        <?php if ($sucesso): ?>
            <p style="color:#00ff88; text-align:center;">
                <?= $sucesso ?><br>
                <a href="index.php">Ir para login</a>
            </p>
        <?php endif; ?>

        <?php if ($valido): ?>
            <div class="input-group">
                <input type="password" name="senha" required>
                <label>Nova Senha</label>
            </div>

            <div class="input-group">
                <input type="password" name="confirmar" required>
                <label>Confirmar Senha</label>
            </div>

            <button type="submit">Redefinir Senha</button>
        <?php endif; ?>

        <?php if (!$valido && !$sucesso): ?>
            <p><a href="recover.php">Recuperar senha</a></p>
        <?php endif; ?>
    </form>
</div>

</body>
</html>
