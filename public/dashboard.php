<?php
session_start();
require_once '../config/db.php';
require_once '../controllers/perguntas.php';

date_default_timezone_set('America/Sao_Paulo');

if (!isset($_SESSION['user_id'])) {
    header('Location: index.php');
    exit;
}

$user_id = $_SESSION['user_id'];

$periodos = [
    'semana' => ['nome' => 'Semana', 'meta' => 'Meta da semana', 'intervalo' => 'nos últimos 7 dias'],
    'mes'    => ['nome' => 'Mês',    'meta' => 'Meta do mês',    'intervalo' => 'neste mês'],
    'ano'    => ['nome' => 'Ano',    'meta' => 'Meta do ano',    'intervalo' => 'neste ano'],
];
$periodo = $_GET['p'] ?? 'semana';
if (!isset($periodos[$periodo])) $periodo = 'semana';

//User
$stmt = $pdo->prepare("SELECT username FROM users WHERE id = ?");
$stmt->execute([$user_id]);
$nomeUsuario = $stmt->fetchColumn() ?? 'Usuário';

// contas antigas ainda não têm perguntas
$stmt = $pdo->prepare("SELECT answer1 IS NULL FROM users WHERE id = ?");
$stmt->execute([$user_id]);
$semPerguntas = (bool) $stmt->fetchColumn();

//actions
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    // Registrar horas
    if (isset($_POST['study_hours'])) {
        $materia = mb_substr(trim($_POST['subject'] ?? ''), 0, 100);
        $horas   = (float) $_POST['study_hours'];
        $data    = $_POST['study_date'] ?? '';
        $dataOk  = DateTime::createFromFormat('Y-m-d', $data);

        if ($materia !== '' && $horas > 0 && $horas <= 24 && $dataOk) {
            $pdo->prepare("INSERT INTO study_logs (user_id, subject, hours, study_date) VALUES (?, ?, ?, ?)")
                ->execute([$user_id, $materia, $horas, $data]);
        }
    }

    // Excluir registro de estudo
    if (isset($_POST['excluir_registro'])) {
        $pdo->prepare("DELETE FROM study_logs WHERE id=? AND user_id=?")
            ->execute([(int)$_POST['excluir_registro'], $user_id]);
    }

    // Salvar meta
    if (isset($_POST['new_goal'])) {
        $stmt = $pdo->prepare("
            INSERT INTO goals (user_id, period, hours)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE hours = VALUES(hours)
        ");
        $stmt->execute([$user_id, $_POST['goal_period'], $_POST['new_goal']]);
    }

    // Novo objetivo
    if (isset($_POST['plan_title'])) {
        $stmt = $pdo->prepare("
            INSERT INTO plans (user_id, description, status)
            VALUES (?, ?, 'pendente')
        ");
        $stmt->execute([$user_id, $_POST['plan_title']]);
    }

    // Concluir objetivo
    if (isset($_POST['completar'])) {
        $pdo->prepare("UPDATE plans SET status='concluido' WHERE id=? AND user_id=?")
            ->execute([(int)$_POST['completar'], $user_id]);
    }

    // Excluir objetivo
    if (isset($_POST['excluir_plano'])) {
        $pdo->prepare("DELETE FROM plans WHERE id=? AND user_id=?")
            ->execute([(int)$_POST['excluir_plano'], $user_id]);
    }

    // Perguntas de segurança (contas antigas)
    if (isset($_POST['respostas']) && respostasPreenchidas($_POST['respostas'])) {
        $pdo->prepare("UPDATE users SET answer1=?, answer2=?, answer3=? WHERE id=?")
            ->execute([...hashRespostas($_POST['respostas']), $user_id]);
    }

    header("Location: dashboard.php?p=$periodo");
    exit;
}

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

// monta o gráfico incluindo os dias (ou meses) sem estudo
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

$totalHoras   = (float) array_sum($porDia);
$diasEstudo   = count($porDia);
$mediaPorDia  = $diasEstudo ? $totalHoras / $diasEstudo : 0;

// horas por matéria
$stmt = $pdo->prepare("SELECT subject, SUM(hours) total FROM study_logs WHERE $filtro GROUP BY subject ORDER BY total DESC");
$stmt->execute($intervalo);
$materias = $stmt->fetchAll();

// últimos registros do período
$stmt = $pdo->prepare("SELECT id, subject, hours, study_date FROM study_logs WHERE $filtro ORDER BY study_date DESC, id DESC LIMIT 8");
$stmt->execute($intervalo);
$registros = $stmt->fetchAll();

// matérias já usadas (sugestões no formulário)
$stmt = $pdo->prepare("SELECT DISTINCT subject FROM study_logs WHERE user_id = ? ORDER BY subject");
$stmt->execute([$user_id]);
$sugestoes = $stmt->fetchAll(PDO::FETCH_COLUMN);

// meta
$stmt = $pdo->prepare("SELECT hours FROM goals WHERE user_id = ? AND period = ?");
$stmt->execute([$user_id, $periodo]);
$meta = (int) $stmt->fetchColumn();
$progresso = $meta > 0 ? min($totalHoras / $meta * 100, 100) : 0;

// objetivos: pendentes primeiro
$stmt = $pdo->prepare("SELECT id, description, status FROM plans WHERE user_id = ? ORDER BY status, id DESC");
$stmt->execute([$user_id]);
$plans = $stmt->fetchAll();

function e($texto) { return htmlspecialchars($texto); }

// 2.5 -> "2h30"
function horas($valor) {
    $min = (int) round($valor * 60);
    return intdiv($min, 60) . 'h' . ($min % 60 ? sprintf('%02d', $min % 60) : '');
}
?>
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cronos Painel</title>
    <link rel="stylesheet" href="../assets/css/dashboard.css">
    <link rel="icon" href="../assets/img/image.png">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body class="<?= ($_COOKIE['theme'] ?? '') === 'light' ? 'light-theme' : '' ?>">

<header class="topo">
    <h1>CRONOS <span>PAINEL</span></h1>
    <div class="usuario">
        <span>Olá, <strong><?= e($nomeUsuario) ?></strong></span>
        <button id="theme-toggle" class="btn btn-fantasma">Tema</button>
        <a href="logout.php" class="btn btn-fantasma">Sair</a>
    </div>
</header>

<main class="pagina">

    <?php if ($semPerguntas): ?>
    <div class="aviso">
        <span>Cadastre suas perguntas de segurança para poder recuperar a senha.</span>
        <button class="btn btn-fantasma" data-abrir="modalPerguntas">Cadastrar</button>
    </div>
    <?php endif; ?>

    <div class="barra">
        <nav class="abas" aria-label="Período">
            <?php foreach ($periodos as $chave => $info): ?>
                <a href="?p=<?= $chave ?>" class="<?= $chave === $periodo ? 'ativa' : '' ?>"><?= $info['nome'] ?></a>
            <?php endforeach; ?>
        </nav>
        <button class="btn btn-principal" data-abrir="modalHoras">+ Registrar estudo</button>
    </div>

    <section class="resumo">
        <article class="card">
            <h2>Estudado <?= $periodos[$periodo]['intervalo'] ?></h2>
            <p class="numero"><?= horas($totalHoras) ?></p>
            <p class="detalhe">
                <?= $diasEstudo ? $diasEstudo . ($diasEstudo > 1 ? ' dias' : ' dia') . ' com estudo · média de ' . horas($mediaPorDia) : 'Nenhum estudo registrado' ?>
            </p>
        </article>

        <article class="card">
            <div class="card-topo">
                <h2><?= $periodos[$periodo]['meta'] ?></h2>
                <button class="btn-link" data-abrir="modalMeta"><?= $meta ? 'Alterar' : 'Definir' ?></button>
            </div>
            <p class="numero"><?= $meta ? round($progresso) . '%' : '—' ?></p>
            <div class="trilho"><div style="width:<?= $progresso ?>%"></div></div>
            <p class="detalhe">
                <?php if (!$meta): ?>Defina uma meta para acompanhar o progresso
                <?php elseif ($totalHoras >= $meta): ?>Meta de <?= $meta ?>h alcançada!
                <?php else: ?>Faltam <?= horas($meta - $totalHoras) ?> de <?= $meta ?>h
                <?php endif; ?>
            </p>
        </article>
    </section>

    <section class="colunas">
        <article class="card">
            <h2>Horas por <?= $periodo === 'ano' ? 'mês' : 'dia' ?></h2>
            <div class="grafico"><canvas id="grafico"></canvas></div>
        </article>

        <article class="card">
            <h2>Por matéria</h2>
            <?php if (!$materias): ?>
                <p class="vazio">As matérias aparecem aqui depois do primeiro registro.</p>
            <?php endif; ?>
            <ul class="materias">
                <?php foreach ($materias as $m): ?>
                <li>
                    <div><span><?= e($m['subject']) ?></span><strong><?= horas($m['total']) ?></strong></div>
                    <div class="trilho"><div style="width:<?= $m['total'] / $materias[0]['total'] * 100 ?>%"></div></div>
                </li>
                <?php endforeach; ?>
            </ul>
        </article>
    </section>

    <section class="colunas">
        <article class="card">
            <h2>Últimos registros</h2>
            <?php if (!$registros): ?>
                <p class="vazio">Nada registrado <?= $periodos[$periodo]['intervalo'] ?>.</p>
            <?php endif; ?>
            <ul class="lista">
                <?php foreach ($registros as $r): ?>
                <li>
                    <time><?= date('d/m', strtotime($r['study_date'])) ?></time>
                    <span class="texto"><?= e($r['subject']) ?></span>
                    <strong><?= horas($r['hours']) ?></strong>
                    <form method="POST" onsubmit="return confirm('Excluir este registro?')">
                        <button name="excluir_registro" value="<?= $r['id'] ?>" class="btn-icone perigo" title="Excluir">✕</button>
                    </form>
                </li>
                <?php endforeach; ?>
            </ul>
        </article>

        <article class="card">
            <h2>Objetivos</h2>
            <form method="POST" class="linha-form">
                <input type="text" name="plan_title" placeholder="Novo objetivo" maxlength="200" required>
                <button class="btn btn-fantasma">Adicionar</button>
            </form>
            <?php if (!$plans): ?>
                <p class="vazio">Nenhum objetivo cadastrado.</p>
            <?php endif; ?>
            <ul class="lista">
                <?php foreach ($plans as $p): $feito = $p['status'] === 'concluido'; ?>
                <li class="<?= $feito ? 'feito' : '' ?>">
                    <span class="texto"><?= e($p['description']) ?></span>
                    <form method="POST">
                        <?php if (!$feito): ?>
                            <button name="completar" value="<?= $p['id'] ?>" class="btn-icone ok" title="Concluir">✓</button>
                        <?php endif; ?>
                        <button name="excluir_plano" value="<?= $p['id'] ?>" class="btn-icone perigo" title="Excluir">✕</button>
                    </form>
                </li>
                <?php endforeach; ?>
            </ul>
        </article>
    </section>
</main>

<dialog id="modalHoras">
    <h2>Registrar estudo</h2>
    <form method="POST">
        <label>Matéria
            <input type="text" name="subject" list="materias" maxlength="100" placeholder="Ex: PHP" autocomplete="off" required>
        </label>
        <datalist id="materias">
            <?php foreach ($sugestoes as $s): ?><option value="<?= e($s) ?>"><?php endforeach; ?>
        </datalist>
        <label>Horas
            <input type="number" name="study_hours" min="0.25" max="24" step="0.25" placeholder="Ex: 1.5" required>
        </label>
        <label>Data
            <input type="date" name="study_date" value="<?= $hoje->format('Y-m-d') ?>" max="<?= $hoje->format('Y-m-d') ?>" required>
        </label>
        <div class="acoes">
            <button type="button" class="btn btn-fantasma" data-fechar>Cancelar</button>
            <button class="btn btn-principal">Salvar</button>
        </div>
    </form>
</dialog>

<dialog id="modalMeta">
    <h2><?= $periodos[$periodo]['meta'] ?></h2>
    <form method="POST">
        <label>Horas desejadas
            <input type="number" name="new_goal" min="1" value="<?= $meta ?: '' ?>" required>
        </label>
        <input type="hidden" name="goal_period" value="<?= $periodo ?>">
        <div class="acoes">
            <button type="button" class="btn btn-fantasma" data-fechar>Cancelar</button>
            <button class="btn btn-principal">Salvar</button>
        </div>
    </form>
</dialog>

<?php if ($semPerguntas): ?>
<dialog id="modalPerguntas">
    <h2>Perguntas de segurança</h2>
    <form method="POST">
        <?php foreach (PERGUNTAS as $n => $pergunta): ?>
        <label><?= $pergunta ?>
            <input type="text" name="respostas[<?= $n ?>]" autocomplete="off" required>
        </label>
        <?php endforeach; ?>
        <div class="acoes">
            <button type="button" class="btn btn-fantasma" data-fechar>Cancelar</button>
            <button class="btn btn-principal">Salvar</button>
        </div>
    </form>
</dialog>
<?php endif; ?>

<script>
    const dadosGrafico = <?= json_encode(['rotulos' => array_map('strval', array_keys($grafico)), 'valores' => array_values($grafico)]) ?>;
</script>
<script src="../assets/js/dashboard.js"></script>
</body>
</html>
