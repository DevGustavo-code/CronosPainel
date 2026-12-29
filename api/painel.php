<?php
require_once __DIR__ . '/base.php';

if (!isset($_SESSION['user_id'])) erro('Faça login novamente.', 401);
$user_id = $_SESSION['user_id'];
const PERIODOS = ['semana', 'mes', 'ano'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $dados = corpo();
    $id    = (int) texto($dados, 'id');

    switch (texto($dados, 'acao')) {
        case 'registrar_estudo':
            $materia = mb_substr(trim(texto($dados, 'materia')), 0, 100);
            $horas   = (float) texto($dados, 'horas');
            $data    = texto($dados, 'data');
            // rejeita datas impossíveis, como 31/02
            $dataOk  = preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $data, $m) && checkdate((int)$m[2], (int)$m[3], (int)$m[1]);
            if ($materia === '' || $horas <= 0 || $horas > 24 || !$dataOk) erro('Confira matéria, horas e data.');
            $pdo->prepare("INSERT INTO study_logs (user_id, subject, hours, study_date) VALUES (?, ?, ?, ?)")
                ->execute([$user_id, $materia, $horas, $data]);
            break;

        case 'excluir_registro':
            $pdo->prepare("DELETE FROM study_logs WHERE id=? AND user_id=?")->execute([$id, $user_id]);
            break;

        case 'salvar_meta':
            $periodo = texto($dados, 'periodo');
            $horas   = (int) texto($dados, 'horas');
            if (!in_array($periodo, PERIODOS, true) || $horas < 1 || $horas > 8784) erro('Meta inválida.'); // 8784 = horas de um ano
            $pdo->prepare("INSERT INTO goals (user_id, period, hours) VALUES (?, ?, ?)
                           ON DUPLICATE KEY UPDATE hours = VALUES(hours)")
                ->execute([$user_id, $periodo, $horas]);
            break;

        case 'novo_objetivo':
            $titulo = mb_substr(trim(texto($dados, 'titulo')), 0, 200);
            if ($titulo === '') erro('Escreva o objetivo.');
            $pdo->prepare("INSERT INTO plans (user_id, description, status) VALUES (?, ?, 'pendente')")
                ->execute([$user_id, $titulo]);
            break;

        case 'concluir_objetivo':
            $pdo->prepare("UPDATE plans SET status='concluido' WHERE id=? AND user_id=?")->execute([$id, $user_id]);
            break;

        case 'excluir_objetivo':
            $pdo->prepare("DELETE FROM plans WHERE id=? AND user_id=?")->execute([$id, $user_id]);
            break;

        case 'salvar_perguntas':
            $r = respostas($dados);
            if (!respostasPreenchidas($r)) erro('Responda as três perguntas de segurança.');
            // só cadastra quando ainda não existem: uma sessão aberta não troca as respostas
            $stmt = $pdo->prepare("UPDATE users SET answer1=?, answer2=?, answer3=? WHERE id=? AND answer1 IS NULL");
            $stmt->execute([...hashRespostas($r), $user_id]);
            if (!$stmt->rowCount()) erro('As perguntas já estão cadastradas.');
            break;

        default:
            erro('Ação desconhecida.', 400);
    }
    responder(['ok' => true]);
}

$periodo = $_GET['p'] ?? 'semana';
if (!in_array($periodo, PERIODOS, true)) $periodo = 'semana';

// contas antigas ainda não têm perguntas
$stmt = $pdo->prepare("SELECT answer1 IS NULL FROM users WHERE id = ?");
$stmt->execute([$user_id]);
$semPerguntas = (bool) $stmt->fetchColumn();

// intervalo de datas do período escolhido
$hoje = new DateTimeImmutable('today');
[$inicio, $fim] = match ($periodo) {
    'mes'   => [$hoje->modify('first day of this month'), $hoje->modify('last day of this month')],
    'ano'   => [$hoje->setDate((int)$hoje->format('Y'), 1, 1), $hoje->setDate((int)$hoje->format('Y'), 12, 31)],
    default => [$hoje->modify('-6 days'), $hoje],
};
$intervalo = [$user_id, $inicio->format('Y-m-d'), $fim->format('Y-m-d')];
$filtro = "user_id = ? AND study_date BETWEEN ? AND ?";

// horas por dia
$stmt = $pdo->prepare("SELECT study_date, SUM(hours) FROM study_logs WHERE $filtro GROUP BY study_date");
$stmt->execute($intervalo);
$porDia = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

// gráfico incluindo os dias (ou meses) sem estudo
$meses = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
$dias  = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
$grafico = [];
for ($d = $inicio; $d <= $fim; $d = $d->modify('+1 day')) {
    $rotulo = match ($periodo) {
        'ano'   => $meses[(int)$d->format('n') - 1],
        'mes'   => $d->format('d'),
        default => $dias[(int)$d->format('w')] . ' ' . $d->format('d'),
    };
    $grafico[$rotulo] = ($grafico[$rotulo] ?? 0) + (float)($porDia[$d->format('Y-m-d')] ?? 0);
}

$stmt = $pdo->prepare("SELECT subject materia, SUM(hours) total FROM study_logs WHERE $filtro GROUP BY subject ORDER BY total DESC");
$stmt->execute($intervalo);
$materias = $stmt->fetchAll();

$stmt = $pdo->prepare("SELECT id, subject materia, hours horas, study_date data FROM study_logs WHERE $filtro ORDER BY study_date DESC, id DESC LIMIT 8");
$stmt->execute($intervalo);
$registros = $stmt->fetchAll();

$stmt = $pdo->prepare("SELECT DISTINCT subject FROM study_logs WHERE user_id = ? ORDER BY subject");
$stmt->execute([$user_id]);
$sugestoes = $stmt->fetchAll(PDO::FETCH_COLUMN);

$stmt = $pdo->prepare("SELECT hours FROM goals WHERE user_id = ? AND period = ?");
$stmt->execute([$user_id, $periodo]);
$meta = (int) $stmt->fetchColumn();

// objetivos: pendentes primeiro
$stmt = $pdo->prepare("SELECT id, description descricao, status FROM plans WHERE user_id = ? ORDER BY status, id DESC");
$stmt->execute([$user_id]);
$objetivos = $stmt->fetchAll();

// histórico completo por dia, para a sequência e o calendário
$stmt = $pdo->prepare("SELECT study_date, SUM(hours) FROM study_logs WHERE user_id = ? AND study_date <= ? GROUP BY study_date ORDER BY study_date");
$stmt->execute([$user_id, $hoje->format('Y-m-d')]);
$historico = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

$recorde = $corrida = 0;
$anterior = null;
foreach (array_keys($historico) as $data) {
    $dia = new DateTimeImmutable($data);
    $corrida = $anterior && $anterior->modify('+1 day') == $dia ? $corrida + 1 : 1;
    $recorde = max($recorde, $corrida);
    $anterior = $dia;
}
// a sequência continua valendo se o último estudo foi ontem
$sequencia = $anterior && $anterior >= $hoje->modify('-1 day') ? $corrida : 0;

// últimas 53 semanas, começando em um domingo
$calendario = [];
for ($d = $hoje->modify('-' . (52 * 7 + (int)$hoje->format('w')) . ' days'); $d <= $hoje; $d = $d->modify('+1 day')) {
    $data = $d->format('Y-m-d');
    $calendario[] = ['data' => $data, 'horas' => (float) ($historico[$data] ?? 0)];
}

responder([
    'periodo'      => $periodo,
    'hoje'         => $hoje->format('Y-m-d'),
    'semPerguntas' => $semPerguntas,
    'totalHoras'   => (float) array_sum($porDia),
    'diasEstudo'   => count($porDia),
    'meta'         => $meta,
    'grafico'      => array_map(fn($r, $h) => ['rotulo' => (string) $r, 'horas' => $h], array_keys($grafico), $grafico),
    'materias'     => array_map(fn($m) => ['materia' => $m['materia'], 'total' => (float) $m['total']], $materias),
    'registros'    => array_map(fn($r) => [...$r, 'horas' => (float) $r['horas']], $registros),
    'sugestoes'    => $sugestoes,
    'objetivos'    => $objetivos,
    'sequencia'    => $sequencia,
    'recorde'      => $recorde,
    'estudouHoje'  => isset($historico[$hoje->format('Y-m-d')]),
    'calendario'   => $calendario,
]);
