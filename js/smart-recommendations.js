/**
 * SolarGrid AI — Smart Recommendations & Autonomous Mitigations Controller
 */

(function () {
  'use strict';

  const actionStates = {
    'REC-01': false,
    'REC-02': false,
    'REC-03': false,
    'REC-04': false
  };

  function updateFeederHealthCard() {
    const activeCount = Object.values(actionStates).filter(Boolean).length;
    const healthBadge = document.getElementById('feederHealthBadge');
    const healthDesc = document.getElementById('feederHealthDesc');
    const healthVoltage = document.getElementById('feederHealthVoltage');

    if (activeCount === 0) {
      if (healthBadge) {
        healthBadge.className = 'status-chip status-critical';
        healthBadge.innerHTML = '<span>●</span> Overvoltage Risk Active (+0.7 V)';
      }
      if (healthDesc) {
        healthDesc.textContent = 'Feeder terminal voltage peaks at 244.5 V at 12:00 PM without mitigation. Reverse power flow causes line swell.';
      }
      if (healthVoltage) healthVoltage.textContent = '244.5 V';
    } else if (actionStates['REC-02'] || activeCount >= 2) {
      if (healthBadge) {
        healthBadge.className = 'status-chip status-normal';
        healthBadge.innerHTML = '<span>●</span> Feeder Stabilized (Compliant)';
      }
      if (healthDesc) {
        healthDesc.textContent = `Applied ${activeCount} mitigation(s). Feeder terminal voltage stabilized safely beneath 243.8 V statutory threshold.`;
      }
      if (healthVoltage) healthVoltage.textContent = '242.3 V';
    } else {
      if (healthBadge) {
        healthBadge.className = 'status-chip status-warning';
        healthBadge.innerHTML = '<span>●</span> Partial Mitigation Active';
      }
      if (healthDesc) {
        healthDesc.textContent = `Applied 1 mitigation. Voltage reduced by -0.8 V. Enable Volt-VAR or BESS for full stabilization.`;
      }
      if (healthVoltage) healthVoltage.textContent = '243.7 V';
    }
  }

  function initRecommendationCards() {
    const container = document.getElementById('recommendationsContainer');
    if (!container) return;

    const recs = window.SOLARGRID_DATA.SMART_RECOMMENDATIONS;
    container.innerHTML = '';

    recs.forEach(r => {
      const card = document.createElement('div');
      card.className = `recommendation-card card ${actionStates[r.id] ? 'mitigation-applied' : ''}`;
      card.id = `card-${r.id}`;

      let priorityChip = '';
      if (r.priority.includes('High') || r.priority.includes('Immediate')) {
        priorityChip = `<span class="badge-chip badge-chip-critical">${r.priority}</span>`;
      } else if (r.priority.includes('Contingency')) {
        priorityChip = `<span class="badge-chip badge-chip-warning">${r.priority}</span>`;
      } else {
        priorityChip = `<span class="badge-chip badge-chip-info">${r.priority}</span>`;
      }

      card.innerHTML = `
        <div class="rec-header">
          <div class="rec-title-wrap">
            <div class="rec-category">${r.category}</div>
            <h3 class="rec-title">${r.title}</h3>
          </div>
          <div class="rec-priority">${priorityChip}</div>
        </div>

        <div class="rec-body">
          <div class="rec-action-summary">
            <strong>Recommended Action:</strong> ${r.actionSummary}
          </div>
          <div class="rec-reason">
            <strong>Grid Physics Reason:</strong> ${r.reason}
          </div>
          <div class="rec-impact">
            <strong>Expected Stability Impact:</strong> ${r.expectedImpact}
          </div>
          <div class="rec-window">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>Target Dispatch Window: <strong>${r.recommendedWindow}</strong></span>
          </div>
        </div>

        <div class="rec-footer">
          <span class="rec-status-tag" id="status-tag-${r.id}">
            ${actionStates[r.id] ? '<span class="text-success fw-bold">✓ Dispatched / Active in Feeder Model</span>' : '<span class="text-muted">○ Standby / Pending Dispatch</span>'}
          </span>
          <button class="btn btn-sm ${actionStates[r.id] ? 'btn-outline-success' : 'btn-primary'} btn-apply-rec" data-id="${r.id}">
            ${actionStates[r.id] ? 'Reset (Simulate)' : r.actionBtnText}
          </button>
        </div>
      `;

      container.appendChild(card);
    });

    // Attach click events
    document.querySelectorAll('.btn-apply-rec').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        toggleAction(id, btn);
      });
    });
  }

  function toggleAction(id, btn) {
    actionStates[id] = !actionStates[id];
    const isNowActive = actionStates[id];
    const card = document.getElementById(`card-${id}`);
    const statusTag = document.getElementById(`status-tag-${id}`);

    if (card) {
      if (isNowActive) card.classList.add('mitigation-applied');
      else card.classList.remove('mitigation-applied');
    }

    if (statusTag) {
      statusTag.innerHTML = isNowActive 
        ? '<span class="text-success fw-bold">✓ Dispatched / Active in Feeder Model</span>' 
        : '<span class="text-muted">○ Standby / Pending Dispatch</span>';
    }

    if (btn) {
      const rec = window.SOLARGRID_DATA.SMART_RECOMMENDATIONS.find(r => r.id === id);
      btn.textContent = isNowActive ? 'Reset (Simulate)' : (rec ? rec.actionBtnText : 'Apply (Simulate)');
      btn.className = `btn btn-sm ${isNowActive ? 'btn-outline-success' : 'btn-primary'} btn-apply-rec`;
    }

    updateFeederHealthCard();

    if (isNowActive) {
      window.showToast(
        'Mitigation Dispatched',
        `Simulated execution of ${id}. Voltage damped and reverse power stabilized.`,
        'success'
      );
    } else {
      window.showToast(
        'Mitigation Reset',
        `Set ${id} back to standby.`,
        'info'
      );
    }
  }

  function initApplyAll() {
    const btnAll = document.getElementById('btnApplyAllMitigations');
    if (!btnAll) return;

    btnAll.addEventListener('click', () => {
      Object.keys(actionStates).forEach(id => {
        actionStates[id] = true;
      });

      initRecommendationCards();
      updateFeederHealthCard();

      window.showToast(
        'All Mitigations Activated',
        'BESS charging, Volt-VAR droop, and demand response applied! Feeder voltage dropped to 242.3 V (Safe).',
        'success'
      );
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initRecommendationCards();
    updateFeederHealthCard();
    initApplyAll();
  });

})();
