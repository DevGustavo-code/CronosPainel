<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/perguntas.php';
// login com nome de usuário ou e-mail
function login($usuario, $senha) {
    global $pdo;

    // se os dois baterem em contas diferentes, vale a dona do e-mail
    $sql = "SELECT * FROM users WHERE email = :email OR username = :username
            ORDER BY email = :preferido DESC LIMIT 1";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':email' => $usuario,
        ':username' => $usuario,
        ':preferido' => $usuario
    ]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // mesma mensagem e mesmo tempo de resposta, exista a conta ou não
    $hash = $user['password'] ?? '$2y$10$mmnLQpPLTUMaNbra4ELEc.me/zlGzQgFkdMXYRaMfMpCKE.smslau';
    if (!password_verify($senha, $hash) || !$user) {
        return "Usuário ou senha incorretos.";
    }

  
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['role'] = $user['role'];

    return true;
}

// registro
function register($username, $email, $senha, array $respostas) {
    global $pdo;

    // Verifica se usuario ou email existem
    $check = $pdo->prepare(
        "SELECT id FROM users WHERE username = :username OR email = :email"
    );
    $check->execute([
        ':username' => $username,
        ':email' => $email
    ]);

    if ($check->fetch()) {
        return "Usuário ou email já cadastrados.";
    }

    $hash = password_hash($senha, PASSWORD_DEFAULT);

    $sql = "INSERT INTO users (username, email, password, answer1, answer2, answer3)
            VALUES (:username, :email, :password, :r1, :r2, :r3)";
    [$r1, $r2, $r3] = hashRespostas($respostas);

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':username' => $username,
        ':email' => $email,
        ':password' => $hash,
        ':r1' => $r1,
        ':r2' => $r2,
        ':r3' => $r3
    ]);

    return true;
}
