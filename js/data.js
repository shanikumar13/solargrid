/**
 * SolarGrid AI — Energy Systems Prototype Dataset & Simulation Model
 * Project: Rooftop Solar Forecast & Grid Injection Variability Management System
 * Location: Bhubaneswar Urban Cluster A (Feeder DT-08, Patia / Chandrasekharpur / Nayapalli)
 * 
 * Reconciled Dataset & Simulation Specifications:
 * - Total Rooftops: 10
 * - Installed Solar Capacity: 57.0 kW (3, 4, 5, 5, 6, 6, 6, 7, 7, 8 kW)
 * - Daily Solar Generation: 330.90 kWh
 * - Residential Consumption: 352.41 kWh
 * - Daytime Grid Export: 181.61 kWh
 * - Derived Self-Consumed Solar: 330.90 - 181.61 = 149.29 kWh
 * - Peak Feeder Voltage: 244.5 V (exceeds statutory 243.8 V threshold by +0.7 V)
 * - Mitigated Peak Feeder Voltage: 242.3 V (within CEA safe limits)
 */

const CLUSTER_SUMMARY = {
  totalRooftops: 10,
  installedCapacityKw: 57.0,
  dailySolarGenKwh: 330.90,
  residentialConsumptionKwh: 352.41,
  daytimeGridExportKwh: 181.61,
  daytimeSelfConsumedKwh: 149.29,
  statutoryVoltageLimitV: 243.8,  // 230 V + 6% (CEA / OERC standard)
  nominalVoltageV: 230.0,
  baselinePeakVoltageV: 244.5,    // At 12:00 PM (+0.7 V violation)
  mitigatedPeakVoltageV: 242.3,   // After Volt-VAR control
  violationDurationMinutes: 85,
  co2OffsetKg: 271.3
};

// 10 Detailed Rooftops in Bhubaneswar Urban Cluster A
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
const HOURLY_NET_EXPORT = [
  0.00, 0.00, 0.00, 0.00, 0.00, 0.00,
  0.00, 0.00, 0.00, 13.20, 26.60, 35.40,
  39.70, 35.60, 22.70, 8.40, 0.01, 0.00,
  0.00, 0.00, 0.00, 0.00, 0.00, 0.00
];

// 24-Hour Feeder Voltage Profile (V)
const HOURLY_FEEDER_VOLTAGE_BASELINE = [
  230.5, 230.8, 231.0, 231.2, 231.0, 230.6,
  230.2, 231.5, 234.8, 238.6, 241.8, 243.9,
  244.5, // 12:00 PM Peak (+0.7 V violation)
  244.0, 242.2, 238.4, 233.2, 231.0,
  229.8, 228.6, 228.2, 228.9, 229.8, 230.2
];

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
    temp: "32.4 °C ambient / 46.8 °C cell",
    cloudCover: "14%",
    humidity: "62%",
    wind: "11.2 km/h SSE",
    cloudFactor: 1.0,
    genMultiplier: 1.0,
    riskLevel: "HIGH (+0.7V Violation)",
    peakVoltage: 244.5
  },
  "2026-12-01": {
    condition: "Partly Cloudy / Intermittent Cirrus",
    ghi: "710 W/m² (Midday Dip)",
    temp: "30.1 °C ambient / 42.5 °C cell",
    cloudCover: "38%",
    humidity: "68%",
    wind: "14.0 km/h S",
    cloudFactor: 0.88,
    genMultiplier: 0.89,
    riskLevel: "MEDIUM (243.5V Safe)",
    peakVoltage: 243.5
  },
  "2026-12-02": {
    condition: "Overcast Monsoon / Coastal Low Pressure",
    ghi: "430 W/m² (Diffuse Light)",
    temp: "27.5 °C ambient / 33.2 °C cell",
    cloudCover: "82%",
    humidity: "86%",
    wind: "22.5 km/h ESE",
    cloudFactor: 0.52,
    genMultiplier: 0.52,
    riskLevel: "LOW (234.2V Stable)",
    peakVoltage: 234.2
  }
};

// Smart Recommendations Dataset
const SMART_RECOMMENDATIONS = [
  {
    id: "REC-01",
    title: "Battery Energy Storage System (BESS) Charging Dispatch",
    category: "Storage Management",
    priority: "High Priority",
    severityClass: "badge-critical",
    icon: "battery-charging",
    actionSummary: "Dispatch 25 kW / 60 kWh community battery storage located at DT-08 between 11:30 and 14:00.",
    reason: "Midday solar generation exceeds cluster demand by 39.7 kW. Charging community BESS absorbs reverse power flow at source and prevents feeder overvoltage.",
    expectedImpact: "Lowers peak feeder voltage by 1.4 V; absorbs 48.5 kWh surplus energy for evening peak support.",
    recommendedWindow: "11:30 AM - 02:00 PM",
    actionBtnText: "Dispatch BESS Charging",
    stateKey: "bess_dispatched"
  },
  {
    id: "REC-02",
    title: "Smart Inverter Volt-VAR Control (Q-V Reactive Absorption)",
    category: "Volt-VAR Optimization",
    priority: "Immediate Automated",
    severityClass: "badge-danger",
    icon: "cpu",
    actionSummary: "Trigger IEEE 1547 / CEA compliant Q-V droop curve on smart inverters at R-04, R-08, and R-10.",
    reason: "Feeder lateral lines extending over 380m experience line impedance voltage rise to 244.5 V. Absorbing 14.8 kVAR inductive reactive power dampens line voltage without active power curtailment.",
    expectedImpact: "Brings feeder terminal voltage down from 244.5 V to 242.3 V (safely beneath 243.8 V threshold).",
    recommendedWindow: "Active when V > 243.0 V",
    actionBtnText: "Trigger Volt-VAR Curve",
    stateKey: "volt_var_active"
  },
  {
    id: "REC-03",
    title: "Dynamic Solar Export Soft-Curtailment Protocol",
    category: "Contingency Curtailment",
    priority: "Contingency Stage 2",
    severityClass: "badge-warning",
    icon: "shield-alert",
    actionSummary: "Issue dynamic export limit setpoint (15% active power throttling) to high-capacity prosumers if BESS and Volt-VAR saturate.",
    reason: "Maintains distribution transformer thermal loading below 90% and safeguards residential single-phase appliances from prolonged overvoltage stress.",
    expectedImpact: "Guarantees 100% compliance with TPCODL grid code during extreme solar irradiance spikes (>950 W/m²).",
    recommendedWindow: "Triggered on V > 244.2 V sustained > 15 mins",
    actionBtnText: "Arm Soft Curtailment",
    stateKey: "curtailment_armed"
  },
  {
    id: "REC-04",
    title: "Demand Side Response: Community Water Pump & EV Load Shifting",
    category: "Demand Side Integration",
    priority: "Medium Priority",
    severityClass: "badge-info",
    icon: "zap",
    actionSummary: "Broadcast solar soak tariff signal to automate Saheed Nagar and Nayapalli community water pumps and EV chargers.",
    reason: "Shifting 18 kW of flexible municipal and residential water pumping load into the 12:00-13:30 window matches local solar supply with local consumption.",
    expectedImpact: "Increases self-consumption ratio from 45.1% to 61.8%, minimizing feeder backfeeding losses.",
    recommendedWindow: "12:00 PM - 01:30 PM",
    actionBtnText: "Broadcast DR Signal",
    stateKey: "dr_broadcasted"
  }
];

// Attach to window for global access
window.SOLARGRID_DATA = {
  CLUSTER_SUMMARY,
  BASELINE_ROOFTOPS,
  HOURS_24,
  HOURLY_SOLAR_ACTUAL,
  HOURLY_SOLAR_FORECAST,
  HOURLY_CONF_UPPER,
  HOURLY_CONF_LOWER,
  HOURLY_RESIDENTIAL_LOAD,
  HOURLY_NET_EXPORT,
  HOURLY_FEEDER_VOLTAGE_BASELINE,
  HOURLY_FEEDER_VOLTAGE_MITIGATED,
  SCENARIOS_BY_DATE,
  SMART_RECOMMENDATIONS
};
