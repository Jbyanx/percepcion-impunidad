let simulationChart;
const startYear = 2024;
const endYear = 2040;
const years = Array.from({length: endYear - startYear + 1}, (_, i) => startYear + i);

document.addEventListener('DOMContentLoaded', () => {
    const ctx = document.getElementById('simulationChart').getContext('2d');
    simulationChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [
                {
                    label: 'Conductas Indebidas (V11)',
                    data: [],
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.3
                },
                {
                    label: 'Confianza Institucional (V6)',
                    data: [],
                    borderColor: '#3498db',
                    backgroundColor: 'transparent',
                    borderWidth: 3,
                    borderDash: [5, 5],
                    fill: false,
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, max: 200, title: { display: true, text: 'Índice Relativo' } },
                x: { title: { display: true, text: 'Años' } }
            }
        }
    });

    const sliders = document.querySelectorAll('input[type="range"]');
    sliders.forEach(slider => {
        slider.addEventListener('input', updateDashboard);
    });

    updateDashboard();
});

function updateDashboard() {
    // 1. Leer las 7 variables
    const v3_val = parseInt(document.getElementById('v3').value); // Supervisión (Bueno)
    const v1_val = parseInt(document.getElementById('v1').value); // Sanciones (Bueno)
    const v4_val = parseInt(document.getElementById('v4').value); // Tiempo Respuesta Lento (Malo)
    
    const v7_val = parseInt(document.getElementById('v7').value); // Cultura (Bueno)
    const v9_val = parseInt(document.getElementById('v9').value); // Deserción (Malo)
    
    const v14_val = parseInt(document.getElementById('v14').value); // Impunidad (Malo)
    const v13_val = parseInt(document.getElementById('v13').value); // Ocupación Espacio (Malo)

    // 2. Actualizar textos en la UI
    document.getElementById('val_v3').innerText = v3_val + '%';
    document.getElementById('val_v1').innerText = v1_val + '%';
    document.getElementById('val_v4').innerText = v4_val + '%';
    document.getElementById('val_v7').innerText = v7_val + '%';
    document.getElementById('val_v9').innerText = v9_val + '%';
    document.getElementById('val_v14').innerText = v14_val + '%';
    document.getElementById('val_v13').innerText = v13_val + '%';

    let dataIndebidas = [];
    let dataConfianza = [];
    let currentIndebidas = 100;
    let currentConfianza = 30;

    // 3. Simulación año a año
    for (let i = 0; i < years.length; i++) {
        dataIndebidas.push(currentIndebidas);
        dataConfianza.push(currentConfianza);

        // Variables que EMPEORAN la situación (Suman a las conductas indebidas)
        let impImpunidad = (v14_val - 50) * 0.10;
        let impLentitud = (v4_val - 50) * 0.05;
        let impDesercion = (v9_val - 50) * 0.06;
        let impOcupacion = (v13_val - 50) * 0.05;
        let fuerzasNegativas = impImpunidad + impLentitud + impDesercion + impOcupacion;

        // Variables que MEJORAN la situación (Restan a las conductas indebidas)
        let impSupervision = (v3_val - 50) * 0.07;
        let impSancion = (v1_val - 50) * 0.07;
        let impCultura = (v7_val - 50) * 0.09;
        let fuerzasPositivas = impSupervision + impSancion + impCultura;

        // Ecuación 1: Las conductas indebidas
        let cambioIndebidas = fuerzasNegativas - fuerzasPositivas;
        currentIndebidas += cambioIndebidas;
        if(currentIndebidas < 0) currentIndebidas = 0;

        // Ecuación 2: La confianza institucional (Se comporta a la inversa)
        let cambioConfianza = fuerzasPositivas - (fuerzasNegativas * 0.8);
        currentConfianza += cambioConfianza;
        if(currentConfianza < 0) currentConfianza = 0;
        if(currentConfianza > 100) currentConfianza = 100;
    }

    // 4. Actualizar gráfico y KPI
    simulationChart.data.datasets[0].data = dataIndebidas;
    simulationChart.data.datasets[1].data = dataConfianza;
    simulationChart.update();

    const valorFinal = dataIndebidas[dataIndebidas.length - 1];
    const variacionPorcentual = ((valorFinal - 100) / 100) * 100;
    const kpiDisplay = document.getElementById('kpi_display');
    
    if (variacionPorcentual > 0) {
        kpiDisplay.innerText = `+${variacionPorcentual.toFixed(1)}%`;
        kpiDisplay.style.color = 'var(--danger-red)';
    } else {
        kpiDisplay.innerText = `${variacionPorcentual.toFixed(1)}%`;
        kpiDisplay.style.color = 'var(--success-green)';
    }
}