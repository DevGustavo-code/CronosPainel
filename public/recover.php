<?php
session_start();
require_once '../config/db.php';
require_once '../controllers/perguntas.php';

$mensagem = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $email     = trim($_POST['email'] ?? '');
    $respostas = $_POST['respostas'] ?? [];

    $stmt = $pdo->prepare("SELECT id, answer1, answer2, answer3 FROM users WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    $correto = (bool) $user;
    foreach (array_keys(PERGUNTAS) as $n) {
        $correto = $correto && password_verify(
            normalizarResposta($respostas[$n] ?? ''),
            $user["answer$n"] ?? ''
        );
    }

    if ($correto) {
        // libera a troca de senha só para esta sessão
        $_SESSION['reset_user_id'] = $user['id'];
        header('Location: reset.php');
        exit;
    }

    $mensagem = 'E-mail ou respostas incorretos.';
}
?>
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cronos Painel - Recuperar Senha</title>
    <link rel="stylesheet" href="../assets/css/index.css">
    <link rel="icon" href="../assets/img/image.png">
</head>
<body>

<div class="login-container">
    <form method="POST">
        <h2>CRONOS <span>RECOVER</span></h2>
        <p>Responda suas perguntas de segurança.</p>

        <div class="input-group">
            <input type="email" name="email" required>
            <label>E-mail cadastrado</label>
        </div>

        <?php foreach (PERGUNTAS as $n => $pergunta): ?>
        <div class="question-group">
            <label for="r<?= $n ?>"><?= $pergunta ?></label>
            <input type="text" name="respostas[<?= $n ?>]" id="r<?= $n ?>" autocomplete="off" required>
        </div>
        <?php endforeach; ?>

        <button type="submit">Continuar</button>

        <?php if ($mensagem): ?>
            <div style="margin-top:15px; color:#ff4d4d;"><?= $mensagem ?></div>
        <?php endif; ?>

        <div class="footer-links">
            <p><a href="index.php">Voltar para o Login</a></p>
        </div>
    </form>
</div>

</body>
</html>
