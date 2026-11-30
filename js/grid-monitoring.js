/**
 * SolarGrid AI — Grid Monitoring & Feeder Stability Controller
 */

(function () {
  'use strict';

  let voltageChart = null;
  let injectionChart = null;
  let isVoltVarActive = false;

  function initVoltageChart() {
    const canvas = document.getElementById('feederVoltageChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const hours = window.SOLARGRID_DATA.HOURS_24;
    const baseline = window.SOLARGRID_DATA.HOURLY_FEEDER_VOLTAGE_BASELINE;
    const mitigated = window.SOLARGRID_DATA.HOURLY_FEEDER_VOLTAGE_MITIGATED;
    const limit = window.SOLARGRID_DATA.CLUSTER_SUMMARY.statutoryVoltageLimitV;
    const thresholdData = hours.map(() => limit);

    voltageChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: hours,
        datasets: [
          {
            label: 'Feeder Voltage (Baseline / Unmitigated)',
            data: baseline,
            borderColor: '#DC2626',
            backgroundColor: 'rgba(220, 38, 38, 0.08)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.35,
            pointRadius: (ctx) => (ctx.raw >= limit ? 5 : 2),
            pointBackgroundColor: (ctx) => (ctx.raw >= limit ? '#DC2626' : '#94A3B8')
          },
          {
            label: 'Mitigated Voltage (Volt-VAR Q-V Control)',
            data: mitigated,
            borderColor: '#16A34A',
            borderDash: [4, 3],
            borderWidth: 2.5,
            fill: false,
            tension: 0.35,
            pointRadius: 2,
            hidden: !isVoltVarActive
          },
          {
            label: 'Statutory Upper Limit (243.8 V, +6%)',
            data: thresholdData,
            borderColor: '#E11D48',
            borderDash: [6, 6],
            borderWidth: 2,
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { usePointStyle: true, boxWidth: 8, font: { family: 'Inter', size: 12 } }
          },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return `${ctx.dataset.label}: ${ctx.parsed.y.toFixed(1)} V`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(226, 232, 240, 0.5)' },
            title: { display: true, text: 'Feeder Timestamp (IST)', font: { size: 11, weight: 600 } }
          },
          y: {
            min: 226,
            max: 247,
            grid: { color: 'rgba(226, 232, 240, 0.6)' },
            title: { display: true, text: 'Feeder Terminal Voltage (Volts)', font: { size: 11, weight: 600 } }
          }
        }
      }
    });
  }

  function initInjectionChart() {
    const canvas = document.getElementById('gridInjectionChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const hours = window.SOLARGRID_DATA.HOURS_24;
    const netExport = window.SOLARGRID_DATA.HOURLY_NET_EXPORT;
    const localDemand = window.SOLARGRID_DATA.HOURLY_RESIDENTIAL_LOAD;

    injectionChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: hours,
        datasets: [
          {
            label: 'Reverse Grid Injection (Export kW)',
            data: netExport,
            backgroundColor: 'rgba(245, 158, 11, 0.85)',
            borderColor: '#F59E0B',
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: 'Cluster Local Demand (kW)',
            data: localDemand,
            backgroundColor: 'rgba(56, 189, 248, 0.45)',
            borderColor: '#38BDF8',
            borderWidth: 1,
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { boxWidth: 12, font: { family: 'Inter', size: 12 } }
          },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return `${ctx.dataset.label}: ${ctx.parsed.y.toFixed(2)} kW`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            title: { display: true, text: 'Time of Day', font: { size: 11, weight: 600 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(226, 232, 240, 0.6)' },
            title: { display: true, text: 'Power (kW)', font: { size: 11, weight: 600 } }
          }
        }
      }
    });
  }

  function initStabilityAnalysis() {
    const btn = document.getElementById('btnAnalyzeGrid');
    const resultBox = document.getElementById('stabilityResultBox');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status"></span> Simulating Load Flow...`;

      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;

        if (resultBox) {
          resultBox.classList.remove('d-none');
          resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        window.showToast(
          'Grid Stability Analysis Complete',
          'Identified 85-minute overvoltage period (peak 244.5 V). Recommendation: Apply Volt-VAR Q-V curve.',
          'danger'
        );
      }, 950);
    });
  }

  function initVoltVarToggle() {
    const toggle = document.getElementById('toggleVoltVarMode');
    if (!toggle) return;

    toggle.addEventListener('change', (e) => {
      isVoltVarActive = e.target.checked;
      if (voltageChart) {
        voltageChart.setDatasetVisibility(1, isVoltVarActive);
        voltageChart.update();
      }

      const statusBadge = document.getElementById('voltVarStatusBadge');
      if (statusBadge) {
        if (isVoltVarActive) {
          statusBadge.className = 'status-chip status-normal';
          statusBadge.innerHTML = '<span>●</span> Volt-VAR Active (242.3 V Safe)';
          window.showToast('Volt-VAR Simulation Enabled', 'Reactive power absorption active. Voltage clamped to 242.3 V.', 'success');
        } else {
          statusBadge.className = 'status-chip status-critical';
          statusBadge.innerHTML = '<span>●</span> Baseline Mode (244.5 V Violation)';
          window.showToast('Volt-VAR Simulation Disabled', 'Restored unmitigated baseline. Voltage peak at 244.5 V.', 'warning');
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initVoltageChart();
    initInjectionChart();
    initStabilityAnalysis();
    initVoltVarToggle();
  });

})();
