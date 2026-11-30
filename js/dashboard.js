/**
 * SolarGrid AI — Main Dashboard Controller
 */

(function () {
  'use strict';

  let isMitigated = false;

  function animateValue(el, target, decimals = 1, duration = 1000) {
    if (!el) return;
    const start = 0;
    const startTime = performance.now();

    function step(timestamp) {
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const val = start + (target - start) * ease;
      el.textContent = val.toFixed(decimals);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals);
      }
    }

    requestAnimationFrame(step);
  }

  function initKPIs() {
    const data = window.SOLARGRID_DATA.CLUSTER_SUMMARY;
    
    animateValue(document.getElementById('kpiRooftops'), data.totalRooftops, 0);
    animateValue(document.getElementById('kpiCapacity'), data.installedCapacityKw, 1);
    animateValue(document.getElementById('kpiGeneration'), data.dailySolarGenKwh, 2);
    animateValue(document.getElementById('kpiConsumption'), data.residentialConsumptionKwh, 2);
    animateValue(document.getElementById('kpiExport'), data.daytimeGridExportKwh, 2);
    animateValue(document.getElementById('kpiVoltage'), isMitigated ? data.mitigatedPeakVoltageV : data.baselinePeakVoltageV, 1);

    const selfConsumedEl = document.getElementById('kpiSelfConsumed');
    if (selfConsumedEl) {
      selfConsumedEl.textContent = `${data.daytimeSelfConsumedKwh.toFixed(2)} kWh`;
    }
  }

  function updateVoltageStatus(mitigated) {
    isMitigated = mitigated;
    const data = window.SOLARGRID_DATA.CLUSTER_SUMMARY;
    const voltageCard = document.getElementById('cardPeakVoltage');
    const voltageVal = document.getElementById('kpiVoltage');
    const voltageBadge = document.getElementById('badgePeakVoltage');
    const incidentBanner = document.getElementById('voltageIncidentBanner');
    const bannerMsg = document.getElementById('incidentBannerMsg');
    const quickMitigateBtn = document.getElementById('btnQuickMitigate');

    if (mitigated) {
      if (voltageVal) voltageVal.textContent = data.mitigatedPeakVoltageV.toFixed(1);
      if (voltageCard) {
        voltageCard.classList.remove('kpi-danger');
        voltageCard.classList.add('kpi-success');
      }
      if (voltageBadge) {
        voltageBadge.className = 'status-chip status-normal';
        voltageBadge.innerHTML = '<span>●</span> 242.3 V (Safe)';
      }
      if (incidentBanner) {
        incidentBanner.className = 'incident-banner incident-banner-success';
      }
      if (bannerMsg) {
        bannerMsg.innerHTML = '<strong>FEEDER VOLTAGE STABILIZED:</strong> Smart Volt-VAR Q-V reactive power absorption is active. Peak voltage reduced to <strong>242.3 V</strong> (safely below 243.8 V statutory limit).';
      }
      if (quickMitigateBtn) {
        quickMitigateBtn.textContent = 'Reset to Baseline (Simulate)';
        quickMitigateBtn.className = 'btn btn-sm btn-outline-success';
      }
    } else {
      if (voltageVal) voltageVal.textContent = data.baselinePeakVoltageV.toFixed(1);
      if (voltageCard) {
        voltageCard.classList.remove('kpi-success');
        voltageCard.classList.add('kpi-danger');
      }
      if (voltageBadge) {
        voltageBadge.className = 'status-chip status-critical';
        voltageBadge.innerHTML = '<span>●</span> Above 243.8 V limit';
      }
      if (incidentBanner) {
        incidentBanner.className = 'incident-banner incident-banner-critical';
      }
      if (bannerMsg) {
        bannerMsg.innerHTML = '<strong>CRITICAL OVERVOLTAGE DETECTED:</strong> Midday reverse solar injection caused terminal feeder voltage to reach <strong>244.5 V</strong> at 12:00 PM (+0.7 V above CEA statutory limit of 243.8 V). Action required to prevent inverter trippings.';
      }
      if (quickMitigateBtn) {
        quickMitigateBtn.textContent = 'Quick Mitigate (Volt-VAR)';
        quickMitigateBtn.className = 'btn btn-sm btn-danger';
      }
    }
  }

  function initQuickMitigate() {
    const btn = document.getElementById('btnQuickMitigate');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const nextState = !isMitigated;
      updateVoltageStatus(nextState);

      if (nextState) {
        window.showToast(
          'Volt-VAR Mitigation Active',
          'Absorbing 14.8 kVAR inductive reactive power. Feeder voltage dropped from 244.5 V to 242.3 V.',
          'success'
        );
      } else {
        window.showToast(
          'Baseline Restored',
          'Restored unmitigated feeder state. Overvoltage risk returned (+0.7 V violation).',
          'warning'
        );
      }
    });
  }

  // Mini summary chart on dashboard
  function initMiniSummaryChart() {
    const canvas = document.getElementById('miniSolarSummaryChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const hours = window.SOLARGRID_DATA.HOURS_24;
    const actual = window.SOLARGRID_DATA.HOURLY_SOLAR_ACTUAL;
    const load = window.SOLARGRID_DATA.HOURLY_RESIDENTIAL_LOAD;

    new Chart(canvas, {
      type: 'line',
      data: {
        labels: hours,
        datasets: [
          {
            label: 'Solar Generation (kW)',
            data: actual,
            borderColor: '#16A34A',
            backgroundColor: 'rgba(22, 163, 74, 0.1)',
            fill: true,
            tension: 0.35,
            borderWidth: 2,
            pointRadius: 0
          },
          {
            label: 'Cluster Demand (kW)',
            data: load,
            borderColor: '#64748B',
            borderDash: [4, 4],
            fill: false,
            tension: 0.35,
            borderWidth: 1.5,
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { boxWidth: 12, font: { size: 11, family: 'Inter' } }
          },
          tooltip: {
            mode: 'index',
            intersect: false
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { maxTicksLimit: 8, font: { size: 10 } }
          },
          y: {
            grid: { color: 'rgba(226, 232, 240, 0.6)' },
            ticks: { font: { size: 10 } },
            title: { display: true, text: 'Power (kW)', font: { size: 10 } }
          }
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initKPIs();
    initQuickMitigate();
    initMiniSummaryChart();

    window.addEventListener('solarGrid:dateChanged', (e) => {
      const date = e.detail.date;
      const scenario = window.SOLARGRID_DATA.SCENARIOS_BY_DATE[date];
      if (scenario) {
        const dateNote = document.getElementById('dashDateScenarioNote');
        if (dateNote) {
          dateNote.textContent = `${scenario.condition} • Peak Feeder Voltage: ${scenario.peakVoltage} V`;
        }
      }
    });
  });

})();
