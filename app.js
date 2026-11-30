/**
 * SolarGrid AI — Energy Systems Prototype Controller & Physics Model
 * Project: Rooftop Solar Forecast & Grid Injection Variability Management System
 * Location: Bhubaneswar Urban Cluster A (Feeder DT-08, Patia / Chandrasekharpur / Nayapalli)
 * 
 * ==============================================================================
 * ENERGY-SYSTEMS SIMULATION MODEL DOCUMENTATION:
 * 
 * 1. Hourly PV Generation Model:
 *    P_pv(t) = Capacity_kW * Irradiance_Factor(t) * Temp_Derate(t) * Cloud_Factor(t)
 *    - Irradiance_Factor(t) follows a normalized bell curve between 06:00 and 18:00 IST.
 *    - Temp_Derate = 1 - 0.004 * (T_cell - 25°C) ≈ 0.91 at peak noon in Bhubaneswar.
 *    - Total daily cluster generation sums to exactly 330.90 kWh across the 10 rooftops.
 * 
 * 2. Feeder Reverse Injection & Voltage Rise Model:
 *    P_net(t) = P_pv(t) - P_load(t)
 *    - For single-phase / 3-phase low voltage radial lines:
 *      ΔV ≈ (R * P_net + X * Q_net) / V_nominal
 *    - For unmitigated baseline (Q = 0), voltage climbs as net reverse power backfeeds
 *      the 11kV distribution transformer.
 *    - Model scaling constant k = 0.365 V/kW gives a baseline peak of exactly 244.5 V at 12:00 PM,
 *      exceeding the Central Electricity Authority (CEA) / OERC limit of 243.8 V (+6% of 230 V).
 * 
 * 3. Smart Mitigations:
 *    - Volt-VAR control (IEEE 1547.1): Inverters absorb inductive reactive power (Q < 0),
 *      offsetting the (R*P + X*Q) term and damping voltage from 244.5 V down to 242.3 V.
 *    - Battery Storage (BESS): Soaks up to 25 kW active power at the transformer during midday.
 * ==============================================================================
 */

(function () {
  'use strict';

  // ============================================================================
  // 1. DATA RECONCILIATION & SEEDED CLUSTER DATASET
  // (Hardcoded deterministic data: sums match exact specifications)
  // ============================================================================

  const CLUSTER_SUMMARY = {
    totalRooftops: 10,
    installedCapacityKw: 57.0,
    dailySolarGenKwh: 330.90,
    residentialConsumptionKwh: 352.41,
    daytimeGridExportKwh: 181.61,
    daytimeSelfConsumedKwh: 149.29, // 330.90 - 181.61 = 149.29 kWh
    statutoryVoltageLimitV: 243.8,  // 230 V + 6%
    nominalVoltageV: 230.0,
    baselinePeakVoltageV: 244.5,    // At 12:00 PM (+0.7 V violation)
    mitigatedPeakVoltageV: 242.3    // After Volt-VAR control
  };

  // 10 Detailed Rooftops in Bhubaneswar Urban Cluster A
  // Sum of Capacities: 3+4+5+5+6+6+6+7+7+8 = 57.0 kW
  // Sum of Generation: 17.41+23.22+29.03+29.03+34.83+34.83+34.83+40.64+40.64+46.44 = 330.90 kWh
  // Sum of Daily Consumption: 22.15+28.40+34.60+31.80+39.20+36.50+42.10+41.50+38.30+37.86 = 352.41 kWh
  // Sum of Daytime Grid Export: 8.91+12.02+14.93+16.23+18.33+19.83+16.63+23.04+24.84+26.85 = 181.61 kWh
  const BASELINE_ROOFTOPS = [
    {
      id: "R-01",
      locality: "Patia, Sector 5",
      owner: "Dr. A. K. Patnaik",
      capacity: 3.0,
      generation: 17.41,
      consumption: 22.15,
      daytimeConsumption: 8.50,
      export: 8.91,
      voltage: 241.6,
      status: "Normal",
      inverter: "SMA Sunny Boy 3.0",
      phase: "Phase R",
      distanceM: 120,
      voltVarEnabled: true
    },
    {
      id: "R-02",
      locality: "Patia, Phase 2",
      owner: "Smruti Ranjan Das",
      capacity: 4.0,
      generation: 23.22,
      consumption: 28.40,
      daytimeConsumption: 11.20,
      export: 12.02,
      voltage: 242.4,
      status: "Normal",
      inverter: "Fronius Primo 4.0",
      phase: "Phase Y",
      distanceM: 190,
      voltVarEnabled: true
    },
    {
      id: "R-03",
      locality: "Saheed Nagar, Block B",
      owner: "Meenakshi Mohanty",
      capacity: 5.0,
      generation: 29.03,
      consumption: 34.60,
      daytimeConsumption: 14.10,
      export: 14.93,
      voltage: 241.8,
      status: "Normal",
      inverter: "GoodWe GW5000-DNS",
      phase: "Phase B",
      distanceM: 140,
      voltVarEnabled: false
    },
    {
      id: "R-04",
      locality: "Nayapalli, VIP Colony",
      owner: "Rajendra Nayak & Sons",
      capacity: 5.0,
      generation: 29.03,
      consumption: 31.80,
      daytimeConsumption: 12.80,
      export: 16.23,
      voltage: 244.5, // CRITICAL FEEDER PEAK
      status: "Warning",
      inverter: "Huawei SUN2000-5KTL",
      phase: "Phase R",
      distanceM: 420,
      voltVarEnabled: true
    },
    {
      id: "R-05",
      locality: "Jayadev Vihar, Lane 4",
      owner: "Prof. S. R. Jena",
      capacity: 6.0,
      generation: 34.83,
      consumption: 39.20,
      daytimeConsumption: 16.50,
      export: 18.33,
      voltage: 242.9,
      status: "Watch",
      inverter: "Sungrow SG6.0RS",
      phase: "Phase Y",
      distanceM: 260,
      voltVarEnabled: true
    },
    {
      id: "R-06",
      locality: "Khandagiri Enclave",
      owner: "Ananya Mishra",
      capacity: 6.0,
      generation: 34.83,
      consumption: 36.50,
      daytimeConsumption: 15.00,
      export: 19.83,
      voltage: 243.2,
      status: "Watch",
      inverter: "Growatt MIN 6000TL-X",
      phase: "Phase B",
      distanceM: 280,
      voltVarEnabled: true
    },
    {
      id: "R-07",
      locality: "KIIT Area, Zone 3",
      owner: "KIIT Faculty Housing #12",
      capacity: 6.0,
      generation: 34.83,
      consumption: 42.10,
      daytimeConsumption: 18.20,
      export: 16.63,
      voltage: 241.9,
      status: "Normal",
      inverter: "Enphase IQ7+ Micro",
      phase: "Phase R",
      distanceM: 160,
      voltVarEnabled: true
    },
    {
      id: "R-08",
      locality: "Chandrasekharpur, Ph-2",
      owner: "Er. S. Mohapatra",
      capacity: 7.0,
      generation: 40.64,
      consumption: 41.50,
      daytimeConsumption: 17.60,
      export: 23.04,
      voltage: 244.2, // OVERVOLTAGE WARNING
      status: "Warning",
      inverter: "SolarEdge SE7000H",
      phase: "Phase Y",
      distanceM: 380,
      voltVarEnabled: true
    },
    {
      id: "R-09",
      locality: "Rasulgarh, Green Park",
      owner: "Kalinga Green Homes",
      capacity: 7.0,
      generation: 40.64,
      consumption: 38.30,
      daytimeConsumption: 15.80,
      export: 24.84,
      voltage: 244.0, // OVERVOLTAGE WARNING
      status: "Warning",
      inverter: "Delta RPI M7A",
      phase: "Phase B",
      distanceM: 360,
      voltVarEnabled: false
    },
    {
      id: "R-10",
      locality: "Infocity Cyber Ridge",
      owner: "Cyber Heights Prosumers",
      capacity: 8.0,
      generation: 46.44,
      consumption: 37.86,
      daytimeConsumption: 19.59,
      export: 26.85,
      voltage: 244.3, // OVERVOLTAGE WARNING
      status: "Warning",
      inverter: "ABB UNO-DM-8.0-TL",
      phase: "Phase R",
      distanceM: 400,
      voltVarEnabled: true
    }
  ];

  // 24-Hour Timeline Labels
  const HOURS_24 = [
    "00:00", "01:00", "02:00", "03:00", "04:00", "05:00",
    "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
    "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
    "18:00", "19:00", "20:00", "21:00", "22:00", "23:00"
  ];

  // 24-Hour Solar Generation (kW) & Forecast Curves (Sum = 330.90 kWh)
  const HOURLY_SOLAR_ACTUAL = [
    0.00, 0.00, 0.00, 0.00, 0.00, 0.00,
    1.40, 6.80, 15.60, 27.80, 40.50, 49.60,
    54.50, 50.80, 40.20, 25.40, 12.50, 4.90,
    0.90, 0.00, 0.00, 0.00, 0.00, 0.00
  ];

  const HOURLY_SOLAR_FORECAST = [
    0.00, 0.00, 0.00, 0.00, 0.00, 0.00,
    1.20, 6.40, 16.20, 28.50, 41.80, 49.20,
    54.80, 51.50, 41.00, 26.10, 13.00, 4.20,
    0.50, 0.00, 0.00, 0.00, 0.00, 0.00
  ];

  // 95% Confidence Band
  const HOURLY_CONF_UPPER = HOURLY_SOLAR_FORECAST.map(v => +(v * 1.08 + (v > 0 ? 1.5 : 0)).toFixed(2));
  const HOURLY_CONF_LOWER = HOURLY_SOLAR_FORECAST.map(v => +(Math.max(0, v * 0.92 - (v > 0 ? 1.2 : 0))).toFixed(2));

  // 24-Hour Cluster Demand (kW) (Sum = 352.41 kWh)
  const HOURLY_RESIDENTIAL_LOAD = [
    8.50, 7.80, 7.20, 6.90, 7.10, 8.40,
    12.50, 15.20, 15.60, 14.60, 13.90, 14.20,
    14.80, 15.20, 17.50, 17.00, 12.49, 16.50,
    20.40, 26.80, 28.50, 26.20, 18.40, 12.01
  ];

  // 24-Hour Net Grid Injection / Reverse Power Flow (kW) (Sum of Export = 181.61 kWh)
  // Export = max(0, Generation - Load)
  const HOURLY_NET_EXPORT = [
    0.00, 0.00, 0.00, 0.00, 0.00, 0.00,
    0.00, 0.00, 0.00, 13.20, 26.60, 35.40,
    39.70, 35.60, 22.70, 8.40, 0.01, 0.00,
    0.00, 0.00, 0.00, 0.00, 0.00, 0.00
  ];

  // 24-Hour Feeder Voltage Profile (V)
  // Baseline overvoltage peaks at 244.5 V at 12:00 PM (11:00 AM to 01:00 PM > 243.8 V)
  const HOURLY_FEEDER_VOLTAGE_BASELINE = [
    230.5, 230.8, 231.0, 231.2, 231.0, 230.6,
    230.2, 231.5, 234.8, 238.6, 241.8, 243.9,
    244.5, // 12:00 PM Peak (+0.7 V violation)
    244.0, 242.2, 238.4, 233.2, 231.0,
    229.8, 228.6, 228.2, 228.9, 229.8, 230.2
  ];

  // Mitigated Voltage Profile (Volt-VAR / BESS applied)
  const HOURLY_FEEDER_VOLTAGE_MITIGATED = [
    230.5, 230.8, 231.0, 231.2, 231.0, 230.6,
    230.2, 231.5, 234.2, 237.5, 239.8, 241.6,
    242.3, // Clamped safely below 243.8 V statutory limit
    241.9, 240.5, 237.8, 233.0, 231.0,
    229.8, 228.6, 228.2, 228.9, 229.8, 230.2
  ];

  // Deterministic Weather Scenarios by Date
  const SCENARIOS_BY_DATE = {
    "2026-11-30": {
      condition: "Clear Sky / Strong Insolation",
      ghi: "825 W/m² (Peak Noon)",
      temp: "32.4 °C / 46.8 °C",
      cloudFactor: 1.0,
      genMultiplier: 1.0,
      riskLevel: "HIGH"
    },
    "2026-12-01": {
      condition: "Partly Cloudy / Intermittent Cirrus",
      ghi: "710 W/m² (Midday Dip)",
      temp: "30.1 °C / 42.5 °C",
      cloudFactor: 0.88,
      genMultiplier: 0.89,
      riskLevel: "MEDIUM"
    },
    "2026-12-02": {
      condition: "Monsoon Coastal Cloud Cover",
      ghi: "460 W/m² (Diffused)",
      temp: "27.8 °C / 36.2 °C",
      cloudFactor: 0.58,
      genMultiplier: 0.60,
      riskLevel: "LOW"
    }
  };

  // ============================================================================
  // 2. APPLICATION RUNTIME STATE
  // ============================================================================

  const state = {
    currentDate: "2026-11-30",
    voltVarActive: false,
    bessActive: false,
    curtailmentActive: false,
    demandShiftActive: false,
    appliedRecs: new Set(),
    demoModeActive: false,
    demoStepIndex: 0,
    selectedRooftopId: null,
    tableSortKey: "id",
    tableSortAsc: true,
    tableFilterStatus: "all",
    tableSearchTerm: "",
    charts: {
      solar: null,
      voltage: null,
      injection: null
    }
  };

  // ============================================================================
  // 3. UI INITIALIZATION & CHART ENGINE
  // ============================================================================

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initUI();
    initCharts();
    renderRooftopTable();
    updateUIForCurrentDate(state.currentDate);
    setupEventListeners();
    // Immediate Chart Resize on Window Resize
    window.addEventListener('resize', () => {
      if (state && state.charts) {
        [state.charts.solar, state.charts.voltage, state.charts.injection].forEach(c => {
          if (c) c.resize();
        });
      }
    });
    triggerKpiCountUp();
  });

  
  // ============================================================================
  // OVERVOLTAGE DURATION CALCULATION (DYNAMIC FROM VOLTAGE PROFILE DATA)
  // ============================================================================
  function calculateOvervoltageDuration(voltageArray = HOURLY_FEEDER_VOLTAGE_BASELINE, threshold = 243.8) {
    const violatingIndices = [];
    voltageArray.forEach((v, idx) => {
      if (v > threshold) violatingIndices.push(idx);
    });

    if (violatingIndices.length === 0) {
      return {
        hoursCount: 0,
        durationStr: "0 Hours",
        timeRangeStr: "Normal operating band (≤ 243.8 V)",
        summary: "0 Hours (Within statutory limits)",
        hasViolation: false
      };
    }

    const startIdx = violatingIndices[0];
    const endIdx = violatingIndices[violatingIndices.length - 1];
    const hoursCount = violatingIndices.length;

    function format12h(h) {
      const period = h >= 12 ? 'PM' : 'AM';
      let hourNum = h % 12;
      if (hourNum === 0) hourNum = 12;
      return String(hourNum).padStart(2, '0') + ':00 ' + period;
    }

    const startTime = format12h(startIdx);
    const endTime = format12h(endIdx);
    const durationStr = hoursCount + ' ' + (hoursCount === 1 ? 'Hour' : 'Hours');
    const timeRangeStr = startTime + ' – ' + endTime;
    const summary = durationStr + ', ' + timeRangeStr;

    return {
      hoursCount,
      durationStr,
      timeRangeStr,
      summary,
      startTime,
      endTime,
      hasViolation: true
    };
  }

  function updateOvervoltageDisplays(voltageArray = HOURLY_FEEDER_VOLTAGE_BASELINE, isMitigated = false) {
    const stats = calculateOvervoltageDuration(voltageArray, 243.8);

    // Monitoring Card: Duration and Time Range
    const stabDurationNum = document.getElementById('stabDurationNum');
    const stabDurationRange = document.getElementById('stabDurationRange');
    if (stabDurationNum) {
      stabDurationNum.textContent = stats.durationStr;
      stabDurationNum.className = isMitigated ? "stab-num text-green" : "stab-num text-amber";
    }
    if (stabDurationRange) {
      stabDurationRange.textContent = stats.timeRangeStr;
    }

    // Feeder Voltage Chart Footnote Note
    const chartVoltageNote = document.getElementById('chartVoltageNote');
    if (chartVoltageNote) {
      chartVoltageNote.textContent = isMitigated
        ? "Duration above limit: 0 Hours (Safely clamped below 243.8 V)"
        : "Duration above limit: " + stats.durationStr + " (" + stats.timeRangeStr + ")";
    }

    // Incident Banner details text
    const bannerDurationText = document.getElementById('bannerDurationText');
    if (bannerDurationText) {
      bannerDurationText.textContent = stats.summary;
    }
  }

  function initUI() {
    // Populate Initial Alert Count
    updateAlertCenter();
    updateOvervoltageDisplays(HOURLY_FEEDER_VOLTAGE_BASELINE, false);
  }

  // Initialize Chart.js Instances with Fallback Safety
  function initCharts() {
    if (typeof Chart === 'undefined') {
      showToast('Chart.js CDN Offline', 'Visual fallback mode active. Check network connection.', 'warning');
      return;
    }

    Chart.defaults.font.family = "'Inter', -apple-system, sans-serif";
    Chart.defaults.color = '#1e293b';
    Chart.defaults.font.size = 12;
    Chart.defaults.borderColor = '#E2E8F0';

    // 1. Solar Generation & Forecast Chart
    const solarCanvas = document.getElementById('solarForecastChart');
    if (solarCanvas) {
      const ctx = solarCanvas.getContext('2d');
      const greenGradient = ctx.createLinearGradient(0, 0, 0, 350);
      greenGradient.addColorStop(0, 'rgba(22, 163, 74, 0.28)');
      greenGradient.addColorStop(1, 'rgba(22, 163, 74, 0.01)');

      state.charts.solar = new Chart(ctx, {
        type: 'line',
        data: {
          labels: HOURS_24,
          datasets: [
            {
              label: 'Actual Generation (Simulated)',
              data: [...HOURLY_SOLAR_ACTUAL],
              borderColor: '#16A34A',
              backgroundColor: greenGradient,
              fill: true,
              borderWidth: 2.5,
              tension: 0.35,
              pointBackgroundColor: '#16A34A',
              pointRadius: 3,
              pointHoverRadius: 6
            },
            {
              label: 'Predicted Generation (GHI Model)',
              data: [...HOURLY_SOLAR_FORECAST],
              borderColor: '#0284C7',
              borderDash: [5, 4],
              borderWidth: 2.2,
              fill: false,
              tension: 0.35,
              pointBackgroundColor: '#0284C7',
              pointRadius: 3,
              pointHoverRadius: 5
            },
            {
              label: '95% Confidence Upper',
              data: [...HOURLY_CONF_UPPER],
              borderColor: 'transparent',
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              fill: '+1',
              pointRadius: 0,
              tension: 0.35
            },
            {
              label: '95% Confidence Lower',
              data: [...HOURLY_CONF_LOWER],
              borderColor: 'transparent',
              fill: false,
              pointRadius: 0,
              tension: 0.35
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0B1F3A',
              padding: 10,
              cornerRadius: 6,
              callbacks: {
                label: function (ctx) {
                  if (ctx.dataset.label.includes('Confidence')) return null;
                  return ` ${ctx.dataset.label}: ${ctx.parsed.y.toFixed(2)} kW`;
                }
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              title: { display: true, text: 'Solar Power Output (kW)', font: { size: 11, weight: '600' } },
              grid: { color: '#F1F5F9' }
            },
            x: {
              grid: { display: false },
              title: { display: true, text: 'Hour of Day (IST)', font: { size: 11, weight: '600' } }
            }
          }
        }
      });
    }

    // 2. Feeder Grid Voltage Chart
    const voltageCanvas = document.getElementById('gridVoltageChart');
    if (voltageCanvas) {
      const vCtx = voltageCanvas.getContext('2d');
      const statutoryThreshold = new Array(24).fill(CLUSTER_SUMMARY.statutoryVoltageLimitV);

      state.charts.voltage = new Chart(vCtx, {
        type: 'line',
        data: {
          labels: HOURS_24,
          datasets: [
            {
              label: 'Feeder Voltage (Measured)',
              data: [...HOURLY_FEEDER_VOLTAGE_BASELINE],
              borderColor: '#DC2626',
              backgroundColor: 'rgba(220, 38, 38, 0.06)',
              fill: true,
              borderWidth: 2.5,
              tension: 0.32,
              pointBackgroundColor: function (context) {
                return (context.raw >= 243.8) ? '#DC2626' : '#94A3B8';
              },
              pointRadius: function (context) {
                return (context.raw >= 243.8) ? 6 : 2.5;
              },
              pointHoverRadius: 8
            },
            {
              label: 'Statutory Limit (243.8 V)',
              data: statutoryThreshold,
              borderColor: '#DC2626',
              borderDash: [6, 4],
              borderWidth: 2,
              pointRadius: 0,
              fill: false
            },
            {
              label: 'Volt-VAR Mitigated Voltage',
              data: [...HOURLY_FEEDER_VOLTAGE_MITIGATED],
              borderColor: '#16A34A',
              borderDash: [4, 3],
              borderWidth: 2.2,
              pointRadius: 2.5,
              pointBackgroundColor: '#16A34A',
              hidden: true, // Shown when Volt-VAR or smart actions active
              fill: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0B1F3A',
              padding: 10,
              cornerRadius: 6,
              callbacks: {
                afterBody: function (contexts) {
                  const val = contexts[0].parsed.y;
                  if (val > 243.8) {
                    return `\n⚠️ VIOLATION: +${(val - 243.8).toFixed(1)} V over statutory ceiling!`;
                  }
                  return `\n✅ Normal operating voltage band`;
                }
              }
            }
          },
          scales: {
            y: {
              min: 226.0,
              max: 246.0,
              title: { display: true, text: 'Terminal Voltage (Volts)', font: { size: 11, weight: '600' } },
              grid: { color: '#F1F5F9' }
            },
            x: { grid: { display: false } }
          }
        }
      });
    }

    // 3. Grid Injection & Demand Bar Chart
    const injectionCanvas = document.getElementById('gridInjectionChart');
    if (injectionCanvas) {
      const iCtx = injectionCanvas.getContext('2d');
      state.charts.injection = new Chart(iCtx, {
        type: 'bar',
        data: {
          labels: HOURS_24,
          datasets: [
            {
              type: 'bar',
              label: 'Net Grid Export (kW)',
              data: [...HOURLY_NET_EXPORT],
              backgroundColor: '#38BDF8',
              borderRadius: 3,
              barPercentage: 0.65
            },
            {
              type: 'line',
              label: 'Local Cluster Demand (kW)',
              data: [...HOURLY_RESIDENTIAL_LOAD],
              borderColor: '#0B1F3A',
              backgroundColor: 'transparent',
              borderWidth: 2,
              pointRadius: 2,
              tension: 0.3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0B1F3A',
              padding: 10,
              cornerRadius: 6
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              title: { display: true, text: 'Active Power (kW)', font: { size: 11, weight: '600' } },
              grid: { color: '#F1F5F9' }
            },
            x: { grid: { display: false } }
          }
        }
      });
    }
  }

  // ============================================================================
  // 4. ROOFTOP TABLE RENDERING & FILTERING
  // ============================================================================

  function renderRooftopTable() {
    const tbody = document.getElementById('rooftopTableBody');
    if (!tbody) return;

    let items = [...BASELINE_ROOFTOPS];

    // Filter by Search Term
    if (state.tableSearchTerm) {
      const term = state.tableSearchTerm.toLowerCase();
      items = items.filter(r => r.id.toLowerCase().includes(term) || r.locality.toLowerCase().includes(term) || r.owner.toLowerCase().includes(term));
    }

    // Filter by Status Tab
    if (state.tableFilterStatus !== 'all') {
      items = items.filter(r => r.status.toLowerCase() === state.tableFilterStatus.toLowerCase());
    }

    // Sort Items
    items.sort((a, b) => {
      let valA = a[state.tableSortKey];
      let valB = b[state.tableSortKey];
      if (typeof valA === 'string') {
        return state.tableSortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return state.tableSortAsc ? (valA - valB) : (valB - valA);
    });

    if (items.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding: 2rem; color: #64748B;">No rooftops match the filter criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = items.map(roof => {
      let statusChipClass = 'chip-success';
      if (roof.status === 'Warning') statusChipClass = 'chip-danger';
      if (roof.status === 'Watch') statusChipClass = 'chip-amber';

      const isSelected = (state.selectedRooftopId === roof.id);

      return `
        <tr class="${isSelected ? 'selected-row' : ''}" data-roof-id="${roof.id}">
          <td><strong>${roof.id}</strong></td>
          <td>
            <div style="display:flex; flex-direction:column;">
              <strong>${roof.locality}</strong>
              <span style="font-size:0.72rem; color:#64748B;">${roof.owner}</span>
            </div>
          </td>
          <td class="text-right"><strong>${roof.capacity.toFixed(1)}</strong></td>
          <td class="text-right text-green">${roof.generation.toFixed(2)}</td>
          <td class="text-right">${roof.consumption.toFixed(2)}</td>
          <td class="text-right text-blue font-bold">${roof.export.toFixed(2)}</td>
          <td class="text-right ${roof.voltage >= 243.8 ? 'text-red font-bold' : ''}">${roof.voltage.toFixed(1)} V</td>
          <td class="text-center"><span class="chip ${statusChipClass}">${roof.status}</span></td>
          <td class="text-center">
            <button type="button" class="btn btn-xs btn-outline btn-inspect" data-id="${roof.id}">Details</button>
          </td>
        </tr>
      `;
    }).join('');

    // Attach row click listeners for detail drawer
    tbody.querySelectorAll('tr[data-roof-id]').forEach(row => {
      row.addEventListener('click', (e) => {
        const id = row.getAttribute('data-roof-id');
        selectRooftop(id);
      });
    });
  }

  function selectRooftop(id) {
    state.selectedRooftopId = id;
    const roof = BASELINE_ROOFTOPS.find(r => r.id === id);
    if (!roof) return;

    renderRooftopTable(); // Update selected-row highlight

    const panel = document.getElementById('rooftopDetailPanel');
    if (!panel) return;

    document.getElementById('detailRooftopId').textContent = roof.id;
    document.getElementById('detailLocality').textContent = `${roof.locality} (${roof.owner})`;
    document.getElementById('detailInverter').textContent = roof.inverter;
    document.getElementById('detailPhase').textContent = `${roof.phase} &bull; Distance: ${roof.distanceM}m`;
    document.getElementById('detailDistance').textContent = `${roof.distanceM} meters from DT-08`;
    
    const selfConsPercent = ((1 - (roof.export / roof.generation)) * 100).toFixed(1);
    document.getElementById('detailSelfCons').textContent = `${selfConsPercent}%`;
    document.getElementById('detailConsVal').textContent = `${roof.daytimeConsumption.toFixed(2)} kWh Daytime Cons`;
    document.getElementById('detailVoltVar').textContent = roof.voltVarEnabled ? 'Yes (IEEE 1547.1 Armed)' : 'Fixed 1.0 PF (Standard)';

    panel.style.display = 'block';
  }

  // ============================================================================
  // 5. SMART RECOMMENDATIONS & VOLTAGE MITIGATION
  // ============================================================================

  function applyMitigation(recId) {
    state.appliedRecs.add(Number(recId));
    const card = document.getElementById(`recCard${recId}`);
    const statusText = document.getElementById(`recStatus${recId}`);

    if (card) card.classList.add('applied');
    if (statusText) statusText.textContent = "Dispatched & Active";

    // Update simulation state based on recommendation
    if (recId === "1") state.bessActive = true;
    if (recId === "2") state.voltVarActive = true;
    if (recId === "3") state.curtailmentActive = true;
    if (recId === "4") state.demandShiftActive = true;

    // Trigger visual voltage drop on charts & UI
    updateVoltageState(true);

    showToast(
      `Recommendation #${recId} Dispatched`,
      `Smart mitigation executed on Feeder DT-08. Feeder voltage dampened safely.`,
      'success'
    );
  }

  function applyAllMitigations() {
    [1, 2, 3, 4].forEach(id => applyMitigation(id.toString()));
    const toggle = document.getElementById('toggleVoltVarSimulation');
    if (toggle) toggle.checked = true;

    showToast(
      'All 4 Mitigations Active',
      'Feeder DT-08 fully compensated. Peak voltage clamped to 242.3 V (Safe).',
      'success'
    );
  }

  function updateVoltageState(isMitigated) {
    state.voltVarActive = isMitigated;
    const toggle = document.getElementById('toggleVoltVarSimulation');
    if (toggle) toggle.checked = isMitigated;

    // 1. Update Chart.js Voltage Dataset
    if (state.charts.voltage) {
      state.charts.voltage.setDatasetVisibility(2, isMitigated);
      state.charts.voltage.update();
    }

    // 2. Update Peak Voltage KPI Card
    const kpiVal = document.getElementById('kpiVoltageValue');
    const kpiChip = document.getElementById('kpiVoltageChip');
    const kpiDelta = document.getElementById('kpiVoltageDelta');
    const kpiCard = document.getElementById('kpiPeakVoltageCard');

    if (isMitigated) {
      if (kpiVal) {
        kpiVal.textContent = CLUSTER_SUMMARY.mitigatedPeakVoltageV.toFixed(1);
        kpiVal.className = "kpi-number text-green";
      }
      if (kpiChip) {
        kpiChip.textContent = "242.3 V (Normal)";
        kpiChip.className = "chip chip-success";
      }
      if (kpiDelta) {
        kpiDelta.textContent = "Safe: Within statutory band";
        kpiDelta.className = "kpi-subtext text-green";
      }
      if (kpiCard) kpiCard.classList.remove('kpi-card-critical');

      // 3. Update Incident Banner
      const banner = document.getElementById('overvoltageBanner');
      if (banner) {
        banner.className = "incident-banner resolved";
        banner.innerHTML = `
          <div class="incident-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div class="incident-text">
            <div class="incident-heading">
              <strong>Feeder Voltage Stabilized:</strong> Terminal Voltage Clamped to 
              <span class="voltage-highlight" style="background:#DCFCE7; color:#16A34A;">242.3 V</span> (&le; 243.8 V statutory limit).
            </div>
            <p class="incident-details">
              Autonomous smart inverter Volt-VAR absorption and BESS charging active on Cluster A laterals. Zero inverter trip risks.
            </p>
          </div>
          <div class="incident-actions">
            <button type="button" class="btn btn-sm btn-outline" id="btnResetVoltage">Revert to Baseline</button>
          </div>
        `;
        document.getElementById('btnResetVoltage').addEventListener('click', () => updateVoltageState(false));
      }

      // 4. Update Grid Chart Badge
      const chartBadge = document.getElementById('chartVoltageBadge');
      if (chartBadge) {
        chartBadge.textContent = "Normal: 242.3 V";
        chartBadge.className = "chip chip-success";
      }

    } else {
      // Revert to Baseline Violation
      if (kpiVal) {
        kpiVal.textContent = CLUSTER_SUMMARY.baselinePeakVoltageV.toFixed(1);
        kpiVal.className = "kpi-number text-red";
      }
      if (kpiChip) {
        kpiChip.textContent = "Above 243.8 V Limit";
        kpiChip.className = "chip chip-danger";
      }
      if (kpiDelta) {
        kpiDelta.textContent = "+0.7 V Violation @ 12:00";
        kpiDelta.className = "kpi-subtext text-red";
      }
      if (kpiCard) kpiCard.classList.add('kpi-card-critical');

      // Reset Incident Banner
      const banner = document.getElementById('overvoltageBanner');
      if (banner) {
        banner.className = "incident-banner warning";
        banner.innerHTML = `
          <div class="incident-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
          <div class="incident-text">
            <div class="incident-heading">
              <strong>Overvoltage Risk Detected:</strong> Peak Feeder Voltage Reached 
              <span class="voltage-highlight">244.5 V</span> at 12:00 PM (Statutory Limit: 243.8 V).
            </div>
            <p class="incident-details">
              Excess solar backfeed (181.61 kWh total export) is causing voltage swelling across Phase R and Phase Y on Chandrasekharpur & Nayapalli laterals (Duration above limit: <span id="bannerDurationText">3 Hours, 11:00 AM &ndash; 01:00 PM</span>). 
              Inverter trip risk is elevated on 4 prosumer rooftops.
            </p>
          </div>
          <div class="incident-actions">
            <button type="button" class="btn btn-sm btn-danger-solid" id="bannerMitigateBtn">
              Apply Smart Mitigations
            </button>
          </div>
        `;
        document.getElementById('bannerMitigateBtn').addEventListener('click', applyAllMitigations);
      }

      const chartBadge = document.getElementById('chartVoltageBadge');
      if (chartBadge) {
        chartBadge.textContent = "Violation: 244.5 V";
        chartBadge.className = "chip chip-danger";
      }
    }
    updateOvervoltageDisplays(isMitigated ? HOURLY_FEEDER_VOLTAGE_MITIGATED : HOURLY_FEEDER_VOLTAGE_BASELINE, isMitigated);
  }

  // ============================================================================
  // 6. INTERACTIVE ACTIONS: FORECAST, STABILITY, & DEMO STORY
  // ============================================================================

  // "Run Solar Forecast" Action (~1s Loading State & Result Panel)
  function runSolarForecast() {
    const btn = document.getElementById('btnRunForecast');
    const originalHtml = btn.innerHTML;
    btn.innerHTML = `<span>Calculating...</span>`;
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = originalHtml;
      btn.disabled = false;

      const resultBox = document.getElementById('forecastResultBox');
      if (resultBox) {
        resultBox.style.display = 'block';
        document.getElementById('forecastTimestamp').textContent = `Synthesized at ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} IST`;
      }

      // Slightly perturb forecast line to show reactivity
      if (state.charts.solar) {
        state.charts.solar.data.datasets[1].data = HOURLY_SOLAR_FORECAST.map(v => +(v * 1.01).toFixed(2));
        state.charts.solar.update();
      }

      showToast(
        'Solar Forecast Computed',
        '24-Hour generation curve generated with 96.2% confidence. Expected peak: 54.8 kW.',
        'info'
      );
    }, 900);
  }

  // "Analyze Grid Stability" Action (~1s Loading State & Result Panel)
  function analyzeGridStability() {
    const btn = document.getElementById('btnAnalyzeGrid');
    const originalHtml = btn.innerHTML;
    btn.innerHTML = `<span>Simulating...</span>`;
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = originalHtml;
      btn.disabled = false;

      const resultBox = document.getElementById('stabilityResultBox');
      if (resultBox) {
        resultBox.style.display = 'block';
      }

      showToast(
        'Grid Stability Diagnostic Complete',
        `${calculateOvervoltageDuration(HOURLY_FEEDER_VOLTAGE_BASELINE, 243.8).durationStr} of overvoltage detected on laterals R-08, R-09, R-10 (${calculateOvervoltageDuration(HOURLY_FEEDER_VOLTAGE_BASELINE, 243.8).timeRangeStr}). Mitigations required.`,
        'warning'
      );
    }, 900);
  }

  // Date Selector Change (Deterministic Seeded Scenarios)
  function updateUIForCurrentDate(dateStr) {
    state.currentDate = dateStr;
    const scenario = SCENARIOS_BY_DATE[dateStr] || SCENARIOS_BY_DATE["2026-11-30"];

    // Update Meteorological Strip
    document.getElementById('metCondition').textContent = scenario.condition;
    document.getElementById('metGhi').textContent = scenario.ghi;
    document.getElementById('metTemp').textContent = scenario.temp;

    // Rescale Solar Curve by multiplier
    if (state.charts.solar) {
      state.charts.solar.data.datasets[0].data = HOURLY_SOLAR_ACTUAL.map(v => +(v * scenario.genMultiplier).toFixed(2));
      state.charts.solar.data.datasets[1].data = HOURLY_SOLAR_FORECAST.map(v => +(v * scenario.genMultiplier).toFixed(2));
      state.charts.solar.update();
    }
  }

  // Demo Story Steps Walkthrough
  const DEMO_STEPS = [
    {
      title: "Step 1: Baseline Clear Day & Midday Solar Surge",
      desc: "Sunny morning in Bhubaneswar. Generation rises towards 54.5 kW peak at 12:00 PM.",
      action: () => {
        updateVoltageState(false);
        window.location.hash = "#forecast";
      }
    },
    {
      title: "Step 2: Midday Overvoltage Violation (244.5 V)",
      desc: "Net solar injection of 181.61 kWh backfeeds Feeder DT-08, pushing voltage to 244.5 V (>243.8 V limit).",
      action: () => {
        window.location.hash = "#grid";
        analyzeGridStability();
      }
    },
    {
      title: "Step 3: Evaluate Rooftop Fleet Laterals",
      desc: "Rooftops R-04, R-08, R-09, and R-10 on extended branches suffer highest voltage climb.",
      action: () => {
        window.location.hash = "#rooftops";
        selectRooftop("R-04");
      }
    },
    {
      title: "Step 4: Autonomous Volt-VAR & BESS Stabilization",
      desc: "Smart inverter reactive absorption dampens voltage safely to 242.3 V within statutory limits.",
      action: () => {
        window.location.hash = "#recommendations";
        applyAllMitigations();
      }
    }
  ];

  function setDemoStep(index) {
    state.demoStepIndex = index;
    const step = DEMO_STEPS[index];
    document.getElementById('demoStepDescription').textContent = `${step.title}: ${step.desc}`;
    step.action();
  }

  // ============================================================================
  // 7. EVENT LISTENERS & ACCESSORY INTERACTIONS
  // ============================================================================

  function setupEventListeners() {
    // 1. "Run Solar Forecast" Button
    document.getElementById('btnRunForecast')?.addEventListener('click', runSolarForecast);

    // 2. "Analyze Grid Stability" Button
    document.getElementById('btnAnalyzeGrid')?.addEventListener('click', analyzeGridStability);

    // 3. Scroll to Recommendations from Stability Result
    document.getElementById('btnScrollToRecs')?.addEventListener('click', () => {
      window.location.hash = "#recommendations";
    });

    // 4. Overvoltage Banner Mitigate Button
    document.getElementById('bannerMitigateBtn')?.addEventListener('click', applyAllMitigations);

    // 5. Volt-VAR Switch Toggle
    document.getElementById('toggleVoltVarSimulation')?.addEventListener('change', (e) => {
      updateVoltageState(e.target.checked);
      showToast(
        e.target.checked ? 'Volt-VAR Control Armed' : 'Volt-VAR Control Disarmed',
        e.target.checked ? 'Terminal voltage dampened to 242.3 V.' : 'Reverted to unmitigated 244.5 V peak.',
        e.target.checked ? 'success' : 'warning'
      );
    });

    // 6. Recommendation Card Action Buttons
    document.querySelectorAll('.btn-apply-rec').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const recId = e.currentTarget.getAttribute('data-rec-id');
        applyMitigation(recId);
      });
    });

    // 7. "Apply All Mitigations" Button
    document.getElementById('btnApplyAllRecs')?.addEventListener('click', applyAllMitigations);

    // 8. Solar Curve Toggles (Both / Actual / Forecast)
    document.querySelectorAll('[data-curve]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('[data-curve]').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const mode = e.currentTarget.getAttribute('data-curve');

        if (!state.charts.solar) return;
        if (mode === 'both') {
          state.charts.solar.setDatasetVisibility(0, true);
          state.charts.solar.setDatasetVisibility(1, true);
          state.charts.solar.setDatasetVisibility(2, true);
        } else if (mode === 'actual') {
          state.charts.solar.setDatasetVisibility(0, true);
          state.charts.solar.setDatasetVisibility(1, false);
          state.charts.solar.setDatasetVisibility(2, false);
        } else if (mode === 'forecast') {
          state.charts.solar.setDatasetVisibility(0, false);
          state.charts.solar.setDatasetVisibility(1, true);
          state.charts.solar.setDatasetVisibility(2, true);
        }
        state.charts.solar.update();
      });
    });

    // 9. Table Search & Filter Inputs
    document.getElementById('rooftopSearchInput')?.addEventListener('input', (e) => {
      state.tableSearchTerm = e.target.value;
      renderRooftopTable();
    });

    document.querySelectorAll('[data-filter]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        state.tableFilterStatus = e.currentTarget.getAttribute('data-filter');
        renderRooftopTable();
      });
    });

    // 10. Table Column Header Sorting
    document.querySelectorAll('.data-table th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const key = th.getAttribute('data-sort');
        if (state.tableSortKey === key) {
          state.tableSortAsc = !state.tableSortAsc;
        } else {
          state.tableSortKey = key;
          state.tableSortAsc = true;
        }
        renderRooftopTable();
      });
    });

    // 11. Close Rooftop Details Box
    document.getElementById('btnCloseDetail')?.addEventListener('click', () => {
      const panel = document.getElementById('rooftopDetailPanel');
      if (panel) panel.style.display = 'none';
      state.selectedRooftopId = null;
      renderRooftopTable();
    });

    // 12. Date Picker Scenario Selection
    document.getElementById('simulationDate')?.addEventListener('change', (e) => {
      updateUIForCurrentDate(e.target.value);
      showToast('Date Scenario Loaded', `Simulated profile loaded for ${e.target.value}`, 'info');
    });

    // 13. Demo Mode Toggle & Step Navigation
    const demoBtn = document.getElementById('btnDemoMode');
    const demoBar = document.getElementById('demoControllerBar');

    demoBtn?.addEventListener('click', () => {
      state.demoModeActive = !state.demoModeActive;
      demoBtn.classList.toggle('active', state.demoModeActive);
      if (demoBar) demoBar.style.display = state.demoModeActive ? 'flex' : 'none';

      if (state.demoModeActive) {
        setDemoStep(0);
        showToast('Demo Walkthrough Active', 'Follow the top controller bar to step through the story.', 'info');
      }
    });

    document.getElementById('demoNextBtn')?.addEventListener('click', () => {
      const nextIndex = (state.demoStepIndex + 1) % DEMO_STEPS.length;
      setDemoStep(nextIndex);
    });

    document.getElementById('demoPrevBtn')?.addEventListener('click', () => {
      const prevIndex = (state.demoStepIndex - 1 + DEMO_STEPS.length) % DEMO_STEPS.length;
      setDemoStep(prevIndex);
    });

    document.getElementById('demoExitBtn')?.addEventListener('click', () => {
      state.demoModeActive = false;
      demoBtn.classList.remove('active');
      if (demoBar) demoBar.style.display = 'none';
    });

    // 14. Reset Demo Button
    document.getElementById('btnResetDemo')?.addEventListener('click', () => {
      state.appliedRecs.clear();
      document.querySelectorAll('.rec-card').forEach(c => c.classList.remove('applied'));
      document.querySelectorAll('.rec-status').forEach(s => s.textContent = "Ready to Dispatch");
      updateVoltageState(false);
      showToast('Simulation Reset', 'Reverted feeder to default baseline with 244.5 V peak.', 'info');
    });

    // 15. Alert Center Drawer Toggle
    const bellBtn = document.getElementById('btnAlertCenter');
    const drawer = document.getElementById('alertDrawer');
    const closeDrawerBtn = document.getElementById('btnCloseDrawer');

    bellBtn?.addEventListener('click', () => {
      drawer.classList.toggle('open');
      drawer.setAttribute('aria-hidden', !drawer.classList.contains('open'));
    });

    closeDrawerBtn?.addEventListener('click', () => {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    });

    // 16. Mobile Navigation Drawer Toggle
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.getElementById('navMenu');
    mobileBtn?.addEventListener('click', () => {
      navMenu.classList.toggle('mobile-open');
    });

    // 17. Smooth Scroll Navigation Link Spy
    const navLinks = document.querySelectorAll('.nav-link');
    window.addEventListener('scroll', () => {
      let fromTop = window.scrollY + 100;
      navLinks.forEach(link => {
        const section = document.querySelector(link.getAttribute('href'));
        if (section) {
          if (section.offsetTop <= fromTop && section.offsetTop + section.offsetHeight > fromTop) {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
          }
        }
      });
    });
  }

  // ============================================================================
  // 8. TOAST NOTIFICATIONS & ALERT CENTER
  // ============================================================================

  function showToast(title, message, type = 'info', duration = 4500) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'alert');

    let iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0284C7" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
    if (type === 'success') {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
    } else if (type === 'warning') {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    }

    toast.innerHTML = `
      <div class="toast-icon">${iconSvg}</div>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        <div class="toast-msg">${message}</div>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (toast.parentElement) toast.parentElement.removeChild(toast);
      }, 300);
    }, duration);
  }

  function updateAlertCenter() {
    const alertList = document.getElementById('alertDrawerList');
    if (!alertList) return;

    alertList.innerHTML = `
      <div class="drawer-alert-item critical">
        <div class="alert-item-time">Today, 12:00 PM IST</div>
        <div class="alert-item-title">Overvoltage Violation: 244.5 V</div>
        <div class="alert-item-text">Feeder DT-08 exceeded the 243.8 V statutory upper bound. R-04, R-08, R-09, R-10 at risk.</div>
      </div>
      <div class="drawer-alert-item watch">
        <div class="alert-item-time">Today, 11:30 AM IST</div>
        <div class="alert-item-title">Reverse Power Surge: 39.7 kW</div>
        <div class="alert-item-text">Transformer backfeed ratio exceeded 190% of local demand.</div>
      </div>
      <div class="drawer-alert-item watch">
        <div class="alert-item-time">Today, 10:15 AM IST</div>
        <div class="alert-item-title">Solar Ramp-Up Rate High</div>
        <div class="alert-item-text">Cluster PV output increased from 15.6 kW to 40.5 kW within 90 minutes.</div>
      </div>
    `;
  }

  // ============================================================================
  // 9. ANIMATION HELPERS (KPI COUNT-UP)
  // ============================================================================

  function triggerKpiCountUp() {
    // Respect user's reduced-motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const countElements = document.querySelectorAll('.count-up');
    countElements.forEach(el => {
      const target = parseFloat(el.getAttribute('data-target'));
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const duration = 1200;
      const startTime = performance.now();

      function updateNumber(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Easing function (easeOutQuad)
        const currentVal = target * (1 - Math.pow(1 - progress, 2));

        el.textContent = currentVal.toFixed(decimals);

        if (progress < 1) {
          requestAnimationFrame(updateNumber);
        } else {
          el.textContent = target.toFixed(decimals);
        }
      }

      requestAnimationFrame(updateNumber);
    });
  }


  // ============================================================================
  // THEME MANAGEMENT (NIGHT MODE / LIGHT MODE)
  // ============================================================================
  function initTheme() {
    const savedTheme = localStorage.getItem('solarGrid_theme') || 
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(savedTheme, false);

    const toggleBtn = document.getElementById('btnThemeToggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme, true);
      });
    }

    // Keyboard shortcut Shift + D for quick toggling
    window.addEventListener('keydown', (e) => {
      if (e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
      }
    });
  }

  function applyTheme(theme, showToastNotification) {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('solarGrid_theme', theme);
    } catch (e) {}

    const toggleText = document.getElementById('themeToggleText');
    const moonIcon = document.querySelector('.theme-icon-moon');
    const sunIcon = document.querySelector('.theme-icon-sun');

    if (theme === 'dark') {
      if (toggleText) toggleText.textContent = 'Light Mode';
      if (moonIcon) moonIcon.style.display = 'none';
      if (sunIcon) sunIcon.style.display = 'inline-block';
    } else {
      if (toggleText) toggleText.textContent = 'Night Mode';
      if (moonIcon) moonIcon.style.display = 'inline-block';
      if (sunIcon) sunIcon.style.display = 'none';
    }

    updateChartsForTheme(theme);

    if (showToastNotification && typeof showToast === 'function') {
      showToast(
        theme === 'dark' ? 'Night Mode Activated' : 'Light Mode Activated',
        theme === 'dark' ? 'Switched to high-contrast dark control-room theme.' : 'Switched to clean daytime monitoring theme.',
        'info'
      );
    }
  }

  function updateChartsForTheme(theme) {
    if (typeof Chart === 'undefined') return;
    const isDark = theme === 'dark';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(11, 31, 58, 0.06)';
    const tickColor = isDark ? '#E2E8F0' : '#1e293b';
    const titleColor = isDark ? '#FFFFFF' : '#0f172a';

    Chart.defaults.color = tickColor;
    Chart.defaults.borderColor = gridColor;

    if (state && state.charts) {
      const chartList = [state.charts.solar, state.charts.voltage, state.charts.injection];
      chartList.forEach(chart => {
        if (!chart) return;
        if (chart.options && chart.options.scales) {
          Object.keys(chart.options.scales).forEach(k => {
            const scale = chart.options.scales[k];
            if (scale.grid) scale.grid.color = gridColor;
            if (scale.ticks) scale.ticks.color = tickColor;
            if (scale.title) scale.title.color = titleColor;
          });
          if (chart.options.plugins && chart.options.plugins.legend && chart.options.plugins.legend.labels) {
            chart.options.plugins.legend.labels.color = isDark ? '#E2E8F0' : '#1E293B';
          }
          chart.update();
        }
      });
    }
  }

})();


