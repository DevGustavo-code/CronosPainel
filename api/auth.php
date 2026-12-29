<?php
require_once __DIR__ . '/base.php';
require_once __DIR__ . '/../controllers/auth.php';
require_once __DIR__ . '/../controllers/limite.php';

const MUITAS_TENTATIVAS = 'Muitas tentativas. Aguarde 15 minutos.';

// a permissão para trocar a senha vale por 10 minutos
function usuarioDaRedefinicao(): ?int {
    if (($_SESSION['reset_expira'] ?? 0) < time()) {
        unset($_SESSION['reset_user_id'], $_SESSION['reset_expira']);
    }
    return $_SESSION['reset_user_id'] ?? null;
}

$ip = $_SERVER['REMOTE_ADDR'] ?? '';

// GET: estado da sessão
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    responder([
        'usuario'       => isset($_SESSION['user_id']) ? $_SESSION['username'] : null,
        'podeRedefinir' => usuarioDaRedefinicao() !== null,
        'perguntas'     => array_values(PERGUNTAS),
    ]);
}

$dados = corpo();

switch (texto($dados, 'acao')) {
    case 'login':
        $usuario = trim(texto($dados, 'usuario'));
        $senha   = texto($dados, 'senha');
        if ($usuario === '' || $senha === '') erro('Preencha todos os campos.');

        unset($_SESSION['reset_user_id'], $_SESSION['reset_expira']);
        $conta = chaveTentativa('login', $usuario, $ip);
        if (!dentroDoLimite($conta, 10) || !dentroDoLimite(chaveTentativa('login-ip', $ip), 50)) {
            erro(MUITAS_TENTATIVAS, 429);
        }

        $resultado = login($usuario, $senha);
        if ($resultado !== true) erro($resultado);
        zerarTentativas($conta);

        session_regenerate_id(true);
        responder(['usuario' => $_SESSION['username']]);

    case 'registrar':
        $usuario = trim(texto($dados, 'usuario'));
        $email   = trim(texto($dados, 'email'));
        $senha   = texto($dados, 'senha');
        $r       = respostas($dados);

        // mesmos limites do login, senão a conta criada não consegue entrar
        if (mb_strlen($usuario) < 3 || strlen($usuario) > 20) erro('Usuário deve ter de 3 a 20 caracteres.');
        if (str_contains($usuario, '@'))                      erro('Usuário não pode conter @.');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 100) erro('E-mail inválido.');
        if (strlen($senha) < 6)                               erro('Senha deve ter no mínimo 6 caracteres.');
        if ($senha !== texto($dados, 'confirmar'))            erro('As senhas não conferem.');
        if (!respostasPreenchidas($r))                        erro('Responda as três perguntas de segurança.');

        $resultado = register($usuario, $email, $senha, $r);
        if ($resultado !== true) erro($resultado);
        responder(['ok' => true]);

    case 'recuperar':
        $r     = respostas($dados);
        $email = trim(texto($dados, 'email'));
        $conta = chaveTentativa('recuperar', $email);
        if (!dentroDoLimite(chaveTentativa('recuperar-ip', $ip), 30) || !dentroDoLimite($conta, 5)) {
            erro(MUITAS_TENTATIVAS, 429);
        }

        $stmt = $pdo->prepare("SELECT id, answer1, answer2, answer3 FROM users WHERE email = ? LIMIT 1");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        $correto = (bool) $user;
        foreach (array_keys(PERGUNTAS) as $n) {
            $correto = $correto && password_verify(normalizarResposta($r[$n] ?? ''), $user["answer$n"] ?? '');
        }
        if (!$correto) erro('E-mail ou respostas incorretos.');

        // libera a troca de senha só para esta sessão
        zerarTentativas($conta);
        session_regenerate_id(true);
        $_SESSION['reset_user_id'] = $user['id'];
        $_SESSION['reset_expira']  = time() + 600;
        responder(['ok' => true]);

    case 'redefinir':
        $id = usuarioDaRedefinicao();
        if ($id === null) erro('Responda as perguntas de segurança primeiro.', 403);
        $senha = texto($dados, 'senha');
        if (strlen($senha) < 6)                    erro('A senha deve ter no mínimo 6 caracteres.');
        if ($senha !== texto($dados, 'confirmar')) erro('As senhas não conferem.');

        $pdo->prepare("UPDATE users SET password = ? WHERE id = ?")
            ->execute([password_hash($senha, PASSWORD_DEFAULT), $id]);
        unset($_SESSION['reset_user_id'], $_SESSION['reset_expira']);
        responder(['ok' => true]);

    case 'sair':
        $_SESSION = [];
        session_destroy();
        responder(['ok' => true]);
}

erro('Ação desconhecida.', 400);
