/**
 * SolarGrid AI — Shared Common Controller
 * Provides shared navbar active state, simulation date persistence (localStorage),
 * toast alerts, notifications drawer, and demo story walkthrough.
 */

(function () {
  'use strict';

  // --- 1. Simulation Date Persistence Across All Pages ---
  const DEFAULT_DATE = '2026-11-30';
  function getSimulationDate() {
    try {
      return localStorage.getItem('solarGrid_simDate') || DEFAULT_DATE;
    } catch (e) {
      return DEFAULT_DATE;
    }
  }

  function setSimulationDate(newDate) {
    try {
      localStorage.setItem('solarGrid_simDate', newDate);
    } catch (e) {}
    window.dispatchEvent(new CustomEvent('solarGrid:dateChanged', { detail: { date: newDate } }));
  }

  // --- 2. Active Navbar Item Highlighting ---
  function highlightActiveNavLink() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link, .nav-item a, .mobile-nav-link');
    
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (!href) return;
      const targetPage = href.split('/').pop().split('#')[0];
      
      if (currentPath === targetPage || 
         (currentPath === '' && targetPage === 'index.html') ||
         (currentPath === 'index.html' && targetPage === 'index.html')) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });
  }

  // --- 3. Toast Notifications ---
  window.showToast = function (title, message, type = 'info', duration = 4000) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `sg-toast sg-toast-${type}`;
    
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    } else if (type === 'warning' || type === 'danger') {
      iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    } else {
      iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    }

    toast.innerHTML = `
      <div class="toast-icon">${iconSvg}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-msg">${message}</div>
      </div>
      <button class="toast-close" aria-label="Close">&times;</button>
    `;

    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.classList.add('hide');
      setTimeout(() => toast.remove(), 300);
    });

    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);

    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300);
      }
    }, duration);
  };

  // --- 4. Notification Center Drawer ---
  function initNotifications() {
    const bellBtn = document.getElementById('notifBellBtn');
    const drawer = document.getElementById('notifDrawer');
    const closeBtn = document.getElementById('closeNotifDrawer');
    const backdrop = document.getElementById('notifBackdrop');

    if (bellBtn && drawer) {
      bellBtn.addEventListener('click', () => {
        drawer.classList.toggle('open');
        if (backdrop) backdrop.classList.toggle('open');
      });
    }

    if (closeBtn && drawer) {
      closeBtn.addEventListener('click', () => {
        drawer.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
      });
    }

    if (backdrop && drawer) {
      backdrop.addEventListener('click', () => {
        drawer.classList.remove('open');
        backdrop.classList.remove('open');
      });
    }
  }

  // --- 5. Mobile Navigation Hamburger Menu ---
  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobileMenuToggle');
    const mobileDrawer = document.getElementById('mobileNavDrawer');
    const mobileClose = document.getElementById('closeMobileNav');

    if (toggleBtn && mobileDrawer) {
      toggleBtn.addEventListener('click', () => {
        mobileDrawer.classList.toggle('open');
      });
    }

    if (mobileClose && mobileDrawer) {
      mobileClose.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
      });
    }
  }

  // --- 6. Demo Story Guided Walkthrough Bar ---
  const STORY_STEPS = [
    { page: 'index.html', title: '1. Project Overview & Architecture', desc: 'Review the problem statement and system structure for Bhubaneswar Feeder DT-08.' },
    { page: 'dashboard.html', title: '2. Cluster Command Dashboard', desc: 'Observe the 6 core KPIs and the live +0.7 V overvoltage incident alert.' },
    { page: 'solar-forecast.html', title: '3. Solar Forecast & Weather', desc: 'Inspect the 24-hour generation curve and execute the solar forecast model.' },
    { page: 'grid-monitoring.html', title: '4. Feeder Voltage & Injection', desc: 'Examine reverse power injection and analyze voltage stability.' },
    { page: 'rooftop-fleet.html', title: '5. 10 Rooftop Fleet Telemetry', desc: 'Search, filter, and inspect prosumer telemetry and distances from DT-08.' },
    { page: 'smart-recommendations.html', title: '6. Autonomous Mitigations', desc: 'Trigger smart inverters & BESS charging to clamp voltage safely below 243.8 V.' },
    { page: 'about.html', title: '7. Standards & Honesty Rule', desc: 'Review IEEE 1547 / CEA standards compliance and simulated dataset disclosures.' }
  ];

  function initDemoStory() {
    const demoBtn = document.getElementById('demoStoryBtn');
    let tourBar = document.getElementById('demoStoryBar');
    
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        if (!tourBar) {
          createDemoBar();
        } else {
          tourBar.classList.toggle('visible');
        }
      });
    }

    function createDemoBar() {
      tourBar = document.createElement('div');
      tourBar.id = 'demoStoryBar';
      tourBar.className = 'demo-story-bar visible';

      const currentPath = window.location.pathname.split('/').pop() || 'index.html';
      let currentIdx = STORY_STEPS.findIndex(s => s.page === currentPath);
      if (currentIdx === -1) currentIdx = 0;

      const currentStep = STORY_STEPS[currentIdx];
      const prevStep = currentIdx > 0 ? STORY_STEPS[currentIdx - 1] : null;
      const nextStep = currentIdx < STORY_STEPS.length - 1 ? STORY_STEPS[currentIdx + 1] : null;

      tourBar.innerHTML = `
        <div class="demo-story-content">
          <div class="demo-story-badge">JUDGE DEMO MODE</div>
          <div class="demo-story-info">
            <strong>${currentStep.title}</strong>
            <span>${currentStep.desc}</span>
          </div>
        </div>
        <div class="demo-story-actions">
          ${prevStep ? `<a href="${prevStep.page}" class="btn btn-sm btn-outline-light">&larr; Prev</a>` : `<button disabled class="btn btn-sm btn-outline-light disabled">&larr; Prev</button>`}
          <span class="demo-step-counter">Step ${currentIdx + 1} of ${STORY_STEPS.length}</span>
          ${nextStep ? `<a href="${nextStep.page}" class="btn btn-sm btn-primary">Next: ${nextStep.title.split('.')[1].trim()} &rarr;</a>` : `<a href="index.html" class="btn btn-sm btn-success">Restart Tour &circlearrowright;</a>`}
          <button id="closeDemoBar" class="btn btn-sm btn-icon" title="Close Tour">&times;</button>
        </div>
      `;

      document.body.appendChild(tourBar);
      document.getElementById('closeDemoBar').addEventListener('click', () => {
        tourBar.classList.remove('visible');
      });
    }
  }

  // --- 7. Initialization on DOMContentLoaded ---
  document.addEventListener('DOMContentLoaded', () => {
    highlightActiveNavLink();
    initNotifications();
    initMobileMenu();
    initDemoStory();

    // Setup Date Picker
    const datePicker = document.getElementById('simDatePicker');
    if (datePicker) {
      datePicker.value = getSimulationDate();
      datePicker.addEventListener('change', (e) => {
        const selected = e.target.value;
        setSimulationDate(selected);
        window.showToast('Simulation Date Updated', `Loaded simulated telemetry data for ${selected}`, 'info');
      });
    }
  });

  // Export functions to window
  window.SolarGridCommon = {
    getSimulationDate,
    setSimulationDate,
    highlightActiveNavLink
  };

})();
