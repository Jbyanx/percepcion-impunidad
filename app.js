/* ═══════════════════════════════════════════════════════
   SIMULADOR SISTÉMICO – Cultura Ciudadana Santa Marta
   Variables: V1–V10 (según tabla del modelo)
═══════════════════════════════════════════════════════ */

const START_YEAR = 2024;
const END_YEAR   = 2040;
const N          = END_YEAR - START_YEAR + 1;   // 17 puntos
const YEARS      = Array.from({ length: N }, (_, i) => START_YEAR + i);

/* Valores iniciales (línea de base 2024) */
const BASE_V3  = 100;   // conductas indebidas: índice relativo
const BASE_V1  = 40;    // cultura ciudadana: índice ×100
const BASE_V8  = 45;    // cumplimiento normas: %

/* ───────────────────────────────────────────────────── */
/*  ESTADO DE LOS CHARTS                                 */
/* ───────────────────────────────────────────────────── */
let chartV3, chartV1V8;

/* ───────────────────────────────────────────────────── */
/*  INIT                                                 */
/* ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

    /* — Chart V3: Conductas Indebidas — */
    const ctxV3 = document.getElementById('chartV3').getContext('2d');
    chartV3 = new Chart(ctxV3, {
        type: 'line',
        data: {
            labels: YEARS,
            datasets: [
                {
                    label: 'Línea de base',
                    data: Array(N).fill(BASE_V3),
                    borderColor: '#555555',
                    borderWidth: 1.5,
                    pointRadius: 0,
                    borderDash: [4, 4],
                    fill: false,
                    tension: 0
                },
                {
                    label: 'Escenario actual',
                    data: [],
                    borderColor: '#00acc1',
                    backgroundColor: 'rgba(0,172,193,0.08)',
                    borderWidth: 2.5,
                    pointRadius: 2,
                    pointHoverRadius: 5,
                    fill: true,
                    tension: 0.35
                }
            ]
        },
        options: chartOptions('Índice (base 2024 = 100)', 0, 200)
    });

    /* — Chart V1 + V8: Cultura y Cumplimiento — */
    const ctxV1 = document.getElementById('chartV1V8').getContext('2d');
    chartV1V8 = new Chart(ctxV1, {
        type: 'line',
        data: {
            labels: YEARS,
            datasets: [
                {
                    label: 'Línea base (V1)',
                    data: Array(N).fill(BASE_V1),
                    borderColor: '#aaa',
                    borderWidth: 1,
                    borderDash: [4, 4],
                    pointRadius: 0,
                    fill: false,
                    tension: 0
                },
                {
                    label: 'Cultura Ciudadana V1 (×100)',
                    data: [],
                    borderColor: '#1e7e34',
                    backgroundColor: 'rgba(30,126,52,0.07)',
                    borderWidth: 2.5,
                    pointRadius: 2,
                    pointHoverRadius: 5,
                    fill: true,
                    tension: 0.35
                },
                {
                    label: 'Cumplimiento Normas V8 (%)',
                    data: [],
                    borderColor: '#1565c0',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    pointRadius: 2,
                    pointHoverRadius: 5,
                    borderDash: [5, 3],
                    fill: false,
                    tension: 0.35
                }
            ]
        },
        options: chartOptions('%  /  Índice ×100', 0, 100)
    });

    /* — Sliders — */
    document.querySelectorAll('.sl-track').forEach(s => s.addEventListener('input', run));
    document.getElementById('btn_reset').addEventListener('click', resetSliders);

    run();
});

/* ───────────────────────────────────────────────────── */
/*  OPCIONES COMPARTIDAS DE CHART                        */
/* ───────────────────────────────────────────────────── */
function chartOptions(yLabel, yMin, yMax) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 200 },
        interaction: { mode: 'index', intersect: false },
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#fff',
                borderColor: '#ccc',
                borderWidth: 1,
                titleColor: '#333',
                bodyColor: '#555',
                padding: 10,
                callbacks: {
                    label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y.toFixed(1)}`
                }
            }
        },
        scales: {
            y: {
                min: yMin, max: yMax,
                grid: { color: '#e8eaed' },
                ticks: { color: '#6b7280', font: { size: 10 }, maxTicksLimit: 6 },
                title: { display: true, text: yLabel, color: '#9ca3af', font: { size: 10 } }
            },
            x: {
                grid: { color: '#f0f2f4' },
                ticks: {
                    color: '#6b7280',
                    font: { size: 10 },
                    callback: (_, i) => YEARS[i] % 5 === 0 ? YEARS[i] : ''
                }
            }
        }
    };
}

/* ───────────────────────────────────────────────────── */
/*  MOTOR PRINCIPAL                                      */
/* ───────────────────────────────────────────────────── */
function run() {
    /* 1. Leer sliders */
    const v2  = +document.getElementById('v2').value  / 100;  // Percepción impunidad [0-1] (negativo)
    const v4  = +document.getElementById('v4').value  / 100;  // Sanciones aplicadas  [0-1] (positivo)
    const v5  = +document.getElementById('v5').value  / 100;  // Supervisión          [0-1] (positivo)
    const v6  = +document.getElementById('v6').value  / 100;  // Confianza inst.      [0-1] (positivo)
    const v7  = +document.getElementById('v7').value  / 100;  // Educación ciudadana  [0-1] (positivo)
    const v9  = +document.getElementById('v9').value  / 100;  // Participación        [0-1] (positivo)
    const v10 = +document.getElementById('v10').value / 100;  // Efecto vecindario    [0-1] (negativo)

    /* 2. Actualizar etiquetas de status */
    updateStatus('st_v2',  v2,  true);
    updateStatus('st_v10', v10, true);
    updateStatus('st_v4',  v4,  false);
    updateStatus('st_v5',  v5,  false);
    updateStatus('st_v6',  v6,  false);
    updateStatus('st_v7',  v7,  false);
    updateStatus('st_v9',  v9,  false);

    /* 3. ECUACIONES SISTÉMICAS
       ─────────────────────────────────────────────────
       Basadas en dinámica de sistemas (Forrester/Meadows):

       A) FUERZA INSTITUCIONAL (disuasión + legitimidad)
          - Sanciones y supervisión se potencian entre sí
          - La confianza actúa como multiplicador de adherencia
          - La participación ciudadana amplifica el control
       
       B) FUERZA CULTURAL (norma internalizada)
          - Educación genera cambio lento pero acumulativo
          - La confianza institucional es condición necesaria
            para que la educación tenga efecto real
       
       C) FUERZA NEGATIVA (normalización de infracción)
          - Impunidad percibida + efecto vecindario crean
            bucle reforzador no-lineal: cuanto más alto es
            el deterioro acumulado, más se acelera
          - Interacción multiplicativa v2×v10 captura el
            contagio social de las conductas indebidas
       ─────────────────────────────────────────────────
    */

    // Fuerza institucional (disuasiva + participativa)
    const F_inst = (
        v4 * 0.38 +               // sanciones efectivas
        v5 * 0.32                 // supervisión territorial
    ) * (1 + v9 * 0.35)           // participación amplifica
      * (1 + v6 * 0.18);          // confianza multiplica legitimidad

    // Fuerza cultural (lenta, estructural)
    const F_cult = (
        v7 * 0.28 +               // educación ciudadana
        v6 * 0.18 +               // confianza genera adhesión voluntaria
        v9 * 0.12                 // participación refuerza norma colectiva
    ) * (0.6 + v6 * 0.8);         // sin confianza la cultura no se consolida

    // Fuerza negativa (impunidad + contagio social)
    const F_neg = (
        v2 * 0.45 +               // impunidad percibida
        v10 * 0.30                // efecto vecindario (imitación)
    ) * (1 + v2 * v10 * 0.55);    // interacción cuadrática: bucle reforzador

    // Tasa de cambio neta (delta por año)
    // Positivo → conductas suben; Negativo → conductas bajan
    const DELTA_BASE = F_neg - F_inst - F_cult;

    /* 4. SIMULACIÓN AÑO A AÑO */
    let v3_idx = BASE_V3;
    let v1_idx = BASE_V1;
    let v8_pct = BASE_V8;

    const d_v3 = [], d_v1 = [], d_v8 = [];

    for (let i = 0; i < N; i++) {
        d_v3.push(+v3_idx.toFixed(2));
        d_v1.push(+v1_idx.toFixed(2));
        d_v8.push(+v8_pct.toFixed(2));

        // Retroalimentación acumulada: si ya hay mucho deterioro,
        // el efecto vecindario se amplifica (bucle R1)
        const acum_feedback = Math.max(0, (v3_idx - 100) / 100);
        const loop_R1 = acum_feedback * v10 * 0.90;

        // V3: conductas indebidas (variable síntoma)
        v3_idx += DELTA_BASE * 5.5 + loop_R1 * 2.8;
        v3_idx = clamp(v3_idx, 0, 200);

        // V1: cultura ciudadana – inversa amortiguada (inercia cultural alta)
        // El deterioro cultural es más lento que el sintomático (V3)
        // pero también más difícil de revertir (histéresis)
        v1_idx += (-DELTA_BASE * 3.2 - loop_R1 * 1.8) * 0.75;
        v1_idx = clamp(v1_idx, 0, 100);

        // V8: cumplimiento de normas – ligado a V1 + impulso de educación
        // Se ajusta con lag (no responde instantáneamente)
        const target_v8 = v1_idx * 0.88 + v7 * 18;
        v8_pct += (target_v8 - v8_pct) * 0.22;
        v8_pct = clamp(v8_pct, 0, 100);
    }

    /* 5. ACTUALIZAR GRÁFICOS */
    chartV3.data.datasets[1].data = d_v3;
    chartV3.update('none');

    chartV1V8.data.datasets[1].data = d_v1;
    chartV1V8.data.datasets[2].data = d_v8;
    chartV1V8.update('none');

    /* 6. ACTUALIZAR KPIs */
    const finalV3 = d_v3[d_v3.length - 1];
    const finalV1 = d_v1[d_v1.length - 1];
    const finalV8 = d_v8[d_v8.length - 1];

    const pct = ((finalV3 - BASE_V3) / BASE_V3 * 100);
    const pctStr = (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%';

    const kpiDelta = document.getElementById('kpi_delta');
    kpiDelta.textContent = pctStr;
    kpiDelta.className = 'kpi-big ' + (pct > 20 ? 'danger' : pct > 0 ? 'warn' : 'ok');

    document.getElementById('kpi_sub').textContent = 'conductas indebidas al 2040';

    const kpiC = document.getElementById('kpi_cultura');
    kpiC.textContent = (finalV1 / 100).toFixed(2);
    kpiC.className = 'kpi-sm-val green' + (finalV1 < 30 ? ' danger' : '');

    const kpiK = document.getElementById('kpi_cumpl');
    kpiK.textContent = finalV8.toFixed(1) + '%';
    kpiK.className = 'kpi-sm-val blue' + (finalV8 < 30 ? ' danger' : '');

    /* 7. BADGE DE ESCENARIO */
    const badge = document.getElementById('scenario_badge');
    if (pct > 35) {
        badge.className = 'scenario-badge critical';
        badge.textContent = `⚠ Colapso normativo: +${pct.toFixed(0)}% de conductas indebidas. El bucle de impunidad domina el sistema.`;
    } else if (pct > 10) {
        badge.className = 'scenario-badge warning';
        badge.textContent = `⚡ Deterioro moderado (+${pct.toFixed(0)}%). Recuperable con mayor supervisión y participación ciudadana.`;
    } else if (pct <= 0) {
        badge.className = 'scenario-badge stable';
        badge.textContent = `✓ Escenario de mejora (${pct.toFixed(1)}%). Las intervenciones superan la presión negativa. Cumplimiento: ${finalV8.toFixed(1)}%.`;
    } else {
        badge.className = 'scenario-badge';
        badge.textContent = `→ Estabilización frágil (+${pct.toFixed(1)}%). Se requiere impulso en educación y confianza institucional.`;
    }
}

/* ───────────────────────────────────────────────────── */
/*  HELPERS                                              */
/* ───────────────────────────────────────────────────── */
function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
}

const STATUS_LABELS = {
    bad: [
        [0, 20,  'muy bajo'],
        [20, 40, 'bajo'],
        [40, 60, 'moderado'],
        [60, 80, 'alto'],
        [80, 101,'muy alto']
    ],
    good: [
        [0, 20,  'muy bajo'],
        [20, 40, 'bajo'],
        [40, 60, 'status quo'],
        [60, 80, 'alto'],
        [80, 101,'muy alto']
    ]
};

function updateStatus(id, val01, isBad) {
    const labels = isBad ? STATUS_LABELS.bad : STATUS_LABELS.good;
    const v = val01 * 100;
    const el = document.getElementById(id);
    for (const [lo, hi, label] of labels) {
        if (v >= lo && v < hi) { el.textContent = label; return; }
    }
}

/* ───────────────────────────────────────────────────── */
/*  RESET                                                */
/* ───────────────────────────────────────────────────── */
const DEFAULTS = { v2: 75, v4: 30, v5: 35, v6: 25, v7: 40, v9: 30, v10: 60 };

function resetSliders() {
    Object.entries(DEFAULTS).forEach(([id, val]) => {
        document.getElementById(id).value = val;
    });
    run();
}

/* ───────────────────────────────────────────────────── */
/*  DICCIONARIO TOGGLE                                   */
/* ───────────────────────────────────────────────────── */
function toggleDict() {
    const wrap   = document.getElementById('dict_wrap');
    const toggle = document.getElementById('dict_toggle');
    const open   = wrap.style.display === 'none';
    wrap.style.display = open ? 'block' : 'none';
    toggle.classList.toggle('open', open);
    toggle.textContent = (open ? '▼' : '▶') + ' Diccionario de Variables del Modelo';
}
