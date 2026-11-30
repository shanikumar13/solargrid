/**
 * SolarGrid AI — Rooftop Fleet Telemetry Controller
 */

(function () {
  'use strict';

  let currentFilter = 'all';
  let searchQuery = '';
  let sortField = 'id';
  let sortAsc = true;

  function renderTable() {
    const tbody = document.getElementById('rooftopTableBody');
    if (!tbody) return;

    let rooftops = [...window.SOLARGRID_DATA.BASELINE_ROOFTOPS];

    // Filter by status
    if (currentFilter !== 'all') {
      rooftops = rooftops.filter(r => r.status.toLowerCase() === currentFilter.toLowerCase());
    }

    // Filter by search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      rooftops = rooftops.filter(r => 
        r.id.toLowerCase().includes(q) ||
        r.owner.toLowerCase().includes(q) ||
        r.locality.toLowerCase().includes(q) ||
        r.inverter.toLowerCase().includes(q)
      );
    }

    // Sort
    rooftops.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (typeof valA === 'string') {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? valA - valB : valB - valA;
    });

    tbody.innerHTML = '';

    if (rooftops.length === 0) {
      tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-muted">No prosumer rooftops match your filter criteria.</td></tr>`;
      return;
    }

    rooftops.forEach(r => {
      const tr = document.createElement('tr');
      tr.className = 'rooftop-row';
      tr.dataset.id = r.id;

      let statusBadge = '';
      if (r.status === 'Warning') {
        statusBadge = `<span class="status-chip status-critical"><span>●</span> ${r.voltage} V Overvoltage</span>`;
      } else if (r.status === 'Watch') {
        statusBadge = `<span class="status-chip status-warning"><span>●</span> ${r.voltage} V High</span>`;
      } else {
        statusBadge = `<span class="status-chip status-normal"><span>●</span> ${r.voltage} V Normal</span>`;
      }

      tr.innerHTML = `
        <td><strong>${r.id}</strong></td>
        <td>
          <div class="fw-semibold">${r.owner}</div>
          <small class="text-muted">${r.locality}</small>
        </td>
        <td class="text-end"><strong>${r.capacity.toFixed(1)}</strong> kW</td>
        <td class="text-end text-success">${r.generation.toFixed(2)} kWh</td>
        <td class="text-end">${r.consumption.toFixed(2)} kWh</td>
        <td class="text-end text-warning fw-semibold">${r.export.toFixed(2)} kWh</td>
        <td>
          <div>${r.phase}</div>
          <small class="text-muted">${r.distanceM} m from DT-08</small>
        </td>
        <td class="text-end ${r.voltage >= 243.8 ? 'text-danger fw-bold' : ''}">${r.voltage.toFixed(1)} V</td>
        <td>${statusBadge}</td>
        <td class="text-center">
          <button class="btn btn-sm btn-outline-primary btn-view-rooftop" data-id="${r.id}">Details</button>
        </td>
      `;

      tbody.appendChild(tr);
    });

    // Attach click events for Details buttons
    document.querySelectorAll('.btn-view-rooftop').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        showRooftopModal(id);
      });
    });

    document.querySelectorAll('.rooftop-row').forEach(row => {
      row.addEventListener('click', () => {
        showRooftopModal(row.dataset.id);
      });
    });
  }

  function showRooftopModal(id) {
    const rooftop = window.SOLARGRID_DATA.BASELINE_ROOFTOPS.find(r => r.id === id);
    if (!rooftop) return;

    const modalTitle = document.getElementById('rooftopModalTitle');
    const modalBody = document.getElementById('rooftopModalBody');
    const modal = document.getElementById('rooftopDetailModal');
    const backdrop = document.getElementById('modalBackdrop');

    if (!modal) return;

    if (modalTitle) modalTitle.textContent = `${rooftop.id} — ${rooftop.owner}`;
    if (modalBody) {
      modalBody.innerHTML = `
        <div class="rooftop-spec-grid">
          <div class="spec-item">
            <span class="spec-label">Locality / Cluster</span>
            <span class="spec-val">${rooftop.locality}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Installed Capacity</span>
            <span class="spec-val fw-bold text-primary">${rooftop.capacity.toFixed(1)} kW</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Inverter Model</span>
            <span class="spec-val">${rooftop.inverter}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Smart Volt-VAR Support</span>
            <span class="spec-val ${rooftop.voltVarEnabled ? 'text-success fw-bold' : 'text-danger'}">
              ${rooftop.voltVarEnabled ? '✓ Enabled (IEEE 1547 compliant)' : '✗ Disabled (Legacy Inverter)'}
            </span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Feeder Distance from DT-08</span>
            <span class="spec-val">${rooftop.distanceM} meters (${rooftop.phase})</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Terminal Feeder Voltage</span>
            <span class="spec-val ${rooftop.voltage >= 243.8 ? 'text-danger fw-bold' : 'text-success'}">${rooftop.voltage.toFixed(1)} V</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Daily Solar Generation</span>
            <span class="spec-val text-success">${rooftop.generation.toFixed(2)} kWh</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Daily Consumption</span>
            <span class="spec-val">${rooftop.consumption.toFixed(2)} kWh</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Daytime Grid Export</span>
            <span class="spec-val text-warning fw-bold">${rooftop.export.toFixed(2)} kWh</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Self-Consumption Ratio</span>
            <span class="spec-val">${(((rooftop.generation - rooftop.export) / rooftop.generation) * 100).toFixed(1)}%</span>
          </div>
        </div>
        ${rooftop.voltage >= 243.8 ? `
          <div class="alert alert-warning mt-3 mb-0">
            <strong>Engineering Notice:</strong> Prosumer is located on an extended lateral branch (${rooftop.distanceM}m). During peak midday export, reverse power flow pushes the feeder terminal voltage beyond 243.8 V. Recommended: Enable autonomous Q(V) reactive droop or schedule local storage charging.
          </div>
        ` : ''}
      `;
    }

    modal.classList.add('show');
    modal.style.display = 'block';
    if (backdrop) backdrop.classList.add('show');
  }

  function initModalClose() {
    const modal = document.getElementById('rooftopDetailModal');
    const closeBtns = document.querySelectorAll('#closeRooftopModal, .btn-close-modal');
    const backdrop = document.getElementById('modalBackdrop');

    const closeModal = () => {
      if (modal) {
        modal.classList.remove('show');
        modal.style.display = 'none';
      }
      if (backdrop) backdrop.classList.remove('show');
    };

    closeBtns.forEach(b => b.addEventListener('click', closeModal));
    if (backdrop) backdrop.addEventListener('click', closeModal);
  }

  function initFilters() {
    const filterPills = document.querySelectorAll('.filter-pill');
    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        filterPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        currentFilter = pill.dataset.filter || 'all';
        renderTable();
      });
    });

    const searchInput = document.getElementById('fleetSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderTable();
      });
    }

    // Sort headers
    document.querySelectorAll('.sortable-th').forEach(th => {
      th.addEventListener('click', () => {
        const field = th.dataset.sort;
        if (sortField === field) {
          sortAsc = !sortAsc;
        } else {
          sortField = field;
          sortAsc = true;
        }
        renderTable();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initFilters();
    initModalClose();
    renderTable();
  });

})();
