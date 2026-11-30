/**
 * SolarGrid AI — Landing Page Controller
 */

(function () {
  'use strict';

  function animateCount(el, target, decimals = 0, duration = 1200) {
    if (!el) return;
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = start + (target - start) * ease;
      el.textContent = current.toFixed(decimals);

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target.toFixed(decimals);
      }
    }

    requestAnimationFrame(update);
  }

  function initLandingMetrics() {
    const summary = window.SOLARGRID_DATA ? window.SOLARGRID_DATA.CLUSTER_SUMMARY : {
      totalRooftops: 10,
      installedCapacityKw: 57.0,
      dailySolarGenKwh: 330.90,
      baselinePeakVoltageV: 244.5
    };

    const countRooftops = document.getElementById('heroCountRooftops');
    const countCapacity = document.getElementById('heroCountCapacity');
    const countGen = document.getElementById('heroCountGen');
    const countVoltage = document.getElementById('heroCountVoltage');

    if (countRooftops) animateCount(countRooftops, summary.totalRooftops, 0);
    if (countCapacity) animateCount(countCapacity, summary.installedCapacityKw, 1);
    if (countGen) animateCount(countGen, summary.dailySolarGenKwh, 1);
    if (countVoltage) animateCount(countVoltage, summary.baselinePeakVoltageV, 1);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLandingMetrics();

    // Listen for simulation date changes
    window.addEventListener('solarGrid:dateChanged', (e) => {
      const date = e.detail.date;
      const scenario = window.SOLARGRID_DATA.SCENARIOS_BY_DATE[date];
      if (scenario) {
        const scenarioEl = document.getElementById('heroScenarioBadge');
        if (scenarioEl) {
          scenarioEl.textContent = `${scenario.condition} • Peak: ${scenario.peakVoltage} V`;
        }
      }
    });
  });

})();
