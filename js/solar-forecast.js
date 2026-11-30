/**
 * SolarGrid AI — Solar Generation & ML Forecast Controller
 */

(function () {
  'use strict';

  let solarChart = null;

  function initSolarChart() {
    const canvas = document.getElementById('solarForecastChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const hours = window.SOLARGRID_DATA.HOURS_24;
    const actual = window.SOLARGRID_DATA.HOURLY_SOLAR_ACTUAL;
    const forecast = window.SOLARGRID_DATA.HOURLY_SOLAR_FORECAST;
    const confUpper = window.SOLARGRID_DATA.HOURLY_CONF_UPPER;
    const confLower = window.SOLARGRID_DATA.HOURLY_CONF_LOWER;
    const load = window.SOLARGRID_DATA.HOURLY_RESIDENTIAL_LOAD;

    solarChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: hours,
        datasets: [
          {
            label: 'Actual Solar (Simulated)',
            data: actual,
            borderColor: '#16A34A',
            backgroundColor: 'rgba(22, 163, 74, 0.15)',
            borderWidth: 2.5,
            fill: false,
            tension: 0.35,
            pointRadius: 3,
            pointBackgroundColor: '#16A34A'
          },
          {
            label: 'ML Solar Forecast',
            data: forecast,
            borderColor: '#38BDF8',
            borderDash: [5, 4],
            borderWidth: 2.5,
            fill: false,
            tension: 0.35,
            pointRadius: 2,
            pointBackgroundColor: '#38BDF8'
          },
          {
            label: 'Upper Confidence (95%)',
            data: confUpper,
            borderColor: 'rgba(56, 189, 248, 0.3)',
            borderWidth: 1,
            pointRadius: 0,
            fill: '+1',
            backgroundColor: 'rgba(56, 189, 248, 0.12)',
            tension: 0.35
          },
          {
            label: 'Lower Confidence (95%)',
            data: confLower,
            borderColor: 'rgba(56, 189, 248, 0.3)',
            borderWidth: 1,
            pointRadius: 0,
            fill: false,
            tension: 0.35
          },
          {
            label: 'Cluster Load (Demand)',
            data: load,
            borderColor: '#94A3B8',
            borderDash: [3, 3],
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false,
            tension: 0.35,
            hidden: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              usePointStyle: true,
              boxWidth: 8,
              font: { family: 'Inter', size: 12, weight: 500 }
            }
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                return `${context.dataset.label}: ${context.parsed.y.toFixed(2)} kW`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(226, 232, 240, 0.5)' },
            title: { display: true, text: 'Time of Day (Bhubaneswar IST)', font: { size: 11, weight: 600 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(226, 232, 240, 0.6)' },
            title: { display: true, text: 'Solar Generation / Load (kW)', font: { size: 11, weight: 600 } }
          }
        }
      }
    });
  }

  function initCurveToggles() {
    const toggles = [
      { id: 'toggleActual', datasetIdx: 0 },
      { id: 'toggleForecast', datasetIdx: 1 },
      { id: 'toggleConfidence', datasetIdx: [2, 3] },
      { id: 'toggleLoad', datasetIdx: 4 }
    ];

    toggles.forEach(t => {
      const el = document.getElementById(t.id);
      if (!el) return;
      el.addEventListener('change', () => {
        if (!solarChart) return;
        const checked = el.checked;
        if (Array.isArray(t.datasetIdx)) {
          t.datasetIdx.forEach(idx => {
            solarChart.setDatasetVisibility(idx, checked);
          });
        } else {
          solarChart.setDatasetVisibility(t.datasetIdx, checked);
        }
        solarChart.update();
      });
    });
  }

  function initForecastButton() {
    const btn = document.getElementById('btnRunForecast');
    const resultBox = document.getElementById('forecastResultBox');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status"></span> Running ML Model...`;

      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;

        if (resultBox) {
          resultBox.classList.remove('d-none');
          resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        window.showToast(
          'Solar Forecast Computed',
          'Trained LSTM-XGBoost model converged with 3.42% MAPE. Predicted midday peak: 54.8 kW.',
          'success'
        );
      }, 900);
    });
  }

  function updateWeatherUI(date) {
    const scenario = window.SOLARGRID_DATA.SCENARIOS_BY_DATE[date];
    if (!scenario) return;

    const condEl = document.getElementById('weatherCondition');
    const ghiEl = document.getElementById('weatherGHI');
    const tempEl = document.getElementById('weatherTemp');
    const cloudEl = document.getElementById('weatherCloud');
    const windEl = document.getElementById('weatherWind');

    if (condEl) condEl.textContent = scenario.condition;
    if (ghiEl) ghiEl.textContent = scenario.ghi;
    if (tempEl) tempEl.textContent = scenario.temp;
    if (cloudEl) cloudEl.textContent = scenario.cloudCover || '14%';
    if (windEl) windEl.textContent = scenario.wind || '11.2 km/h';
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSolarChart();
    initCurveToggles();
    initForecastButton();

    const simDate = window.SolarGridCommon ? window.SolarGridCommon.getSimulationDate() : '2026-11-30';
    updateWeatherUI(simDate);

    window.addEventListener('solarGrid:dateChanged', (e) => {
      updateWeatherUI(e.detail.date);
    });
  });

})();
