// Gráfico
const cor = nome => getComputedStyle(document.body).getPropertyValue(nome).trim();
let grafico = null;

function desenharGrafico() {
    if (typeof Chart === 'undefined') return; // sem internet, o resto continua funcionando
    if (grafico) grafico.destroy();

    grafico = new Chart(document.getElementById('grafico'), {
        type: 'bar',
        data: {
            labels: dadosGrafico.rotulos,
            datasets: [{ label: 'Horas', data: dadosGrafico.valores, backgroundColor: cor('--primary'), borderRadius: 4, maxBarThickness: 40 }]
        },
        options: {
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false }, ticks: { color: cor('--text-sub') } },
                y: { beginAtZero: true, suggestedMax: 4, border: { display: false }, grid: { color: cor('--border') }, ticks: { color: cor('--text-sub') } }
            }
        }
    });
}
desenharGrafico();

// Tema
document.getElementById('theme-toggle').addEventListener('click', () => {
    const claro = document.body.classList.toggle('light-theme');
    document.cookie = `theme=${claro ? 'light' : 'dark'}; path=/; max-age=31536000`;
    desenharGrafico();
});

// Modais
document.querySelectorAll('[data-abrir]').forEach(botao =>
    botao.addEventListener('click', () => document.getElementById(botao.dataset.abrir).showModal()));

document.querySelectorAll('dialog').forEach(modal =>
    modal.addEventListener('click', e => {
        // fecha no "Cancelar" ou clicando fora
        if (e.target === modal || e.target.hasAttribute('data-fechar')) modal.close();
    }));
