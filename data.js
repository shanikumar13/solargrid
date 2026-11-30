/**
 * SolarGrid AI - Bhubaneswar Urban Clusters Telemetry Data
 * Simulation Model for 11kV Distribution Feeder DT-08 (Patia-Chandrasekharpur corridor)
 * Note: All metrics are derived from realistic physics-based PV and load flow simulation models.
 */

const CLUSTER_METADATA = {
    projectName: "Rooftop Solar Forecast & Grid Injection Variability Management System",
    shortName: "SolarGrid AI - Bhubaneswar",
    cluster: "Bhubaneswar Urban Feeder 11kV - Cluster 04 (Patia / Chandrasekharpur / Saheed Nagar)",
    substation: "Patia 33/11kV Primary Substation",
    transformerId: "DT-08 (630 kVA, 11kV / 433V)",
    discom: "TPCODL (Tata Power Central Odisha Distribution Limited)",
    location: "Bhubaneswar, Odisha (20.2961° N, 85.8245° E)",
    statutoryVoltageLimit: 243.8, // 230 V nominal + 6% statutory upper bound (CEA / OERC standard)
    nominalVoltage: 230.0,
    lowerVoltageLimit: 216.2,     // 230 V nominal - 6% statutory lower bound
    lastSimulationRun: "Today, 11:00 AM IST",
    weather: {
        condition: "Partly Clear / Strong Insolation",
        ghi: "825 W/m²",
        ambientTemp: "32.4 °C",
        cellTemp: "46.8 °C",
        cloudCover: "14%",
        humidity: "62%",
        uvIndex: "8.4 (Very High)",
        windSpeed: "11.2 km/h SSE"
    }
};

const SUMMARY_KPIS = {
    totalRooftops: 10,
    installedCapacityKw: 57.0,
    dailySolarGenKwh: 330.90,
    residentialConsumptionKwh: 352.41,
    daytimeGridExportKwh: 181.61,
    peakFeederVoltage: 244.50,
    voltageViolationDurationMinutes: 85,
    netFeederImportKwh: 203.12,
    carbonOffsetKg: 271.3
};

// 10 Detailed Rooftops in Bhubaneswar Urban Cluster
const ROOFTOPS_DATA = [
    {
        id: "RF-BBI-01",
        owner: "Dr. A. K. Patnaik",
        locality: "Patia, Sector 5",
        capacityKw: 6.0,
        generationKwh: 35.20,
        consumptionKwh: 28.40,
        gridExportKwh: 19.80,
        gridImportKwh: 13.00,
        voltageV: 241.8,
        inverterBrand: "Fronius Primo 6.0",
        smartInverterEnabled: true,
        phase: "Phase R",
        distanceFromDtM: 140,
        status: "normal",
        statusText: "Normal"
    },
    {
        id: "RF-BBI-02",
        owner: "Er. Subhashree Mohapatra",
        locality: "Chandrasekharpur, Ph-2",
        capacityKw: 8.5,
        generationKwh: 49.80,
        consumptionKwh: 42.10,
        gridExportKwh: 28.50,
        gridImportKwh: 20.80,
        voltageV: 244.2,
        inverterBrand: "SolarEdge SE8000H",
        smartInverterEnabled: true,
        phase: "Phase Y",
        distanceFromDtM: 380,
        status: "warning",
        statusText: "Overvoltage Risk (+0.4V)"
    },
    {
        id: "RF-BBI-03",
        owner: "Bhubaneswar Villa Residents",
        locality: "Saheed Nagar, Block A",
        capacityKw: 5.0,
        generationKwh: 29.10,
        consumptionKwh: 38.60,
        gridExportKwh: 11.20,
        gridImportKwh: 20.70,
        voltageV: 239.5,
        inverterBrand: "SMA Sunny Boy 5.0",
        smartInverterEnabled: false,
        phase: "Phase B",
        distanceFromDtM: 80,
        status: "normal",
        statusText: "Normal"
    },
    {
        id: "RF-BBI-04",
        owner: "Rajendra Nayak & Sons",
        locality: "Nayapalli, VIP Colony",
        capacityKw: 7.0,
        generationKwh: 41.30,
        consumptionKwh: 33.20,
        gridExportKwh: 24.60,
        gridImportKwh: 16.50,
        voltageV: 244.5, // PEAK FEEDER VOLTAGE!
        inverterBrand: "Huawei SUN2000-6KTL",
        smartInverterEnabled: true,
        phase: "Phase R",
        distanceFromDtM: 420,
        status: "warning",
        statusText: "Critical Peak (244.5V)"
    },
    {
        id: "RF-BBI-05",
        owner: "Prof. S. R. Jena",
        locality: "Jayadev Vihar, Lane 4",
        capacityKw: 4.5,
        generationKwh: 26.20,
        consumptionKwh: 39.80,
        gridExportKwh: 9.40,
        gridImportKwh: 23.00,
        voltageV: 238.2,
        inverterBrand: "GoodWe GW5000",
        smartInverterEnabled: false,
        phase: "Phase Y",
        distanceFromDtM: 110,
        status: "normal",
        statusText: "Normal"
    },
    {
        id: "RF-BBI-06",
        owner: "Ananya Mishra",
        locality: "Khandagiri Enclave",
        capacityKw: 6.0,
        generationKwh: 34.80,
        consumptionKwh: 36.50,
        gridExportKwh: 18.20,
        gridImportKwh: 19.90,
        voltageV: 240.6,
        inverterBrand: "Growatt MIN 6000TL-X",
        smartInverterEnabled: true,
        phase: "Phase B",
        distanceFromDtM: 210,
        status: "normal",
        statusText: "Normal"
    },
    {
        id: "RF-BBI-07",
        owner: "Cyber Heights Apartments",
        locality: "Infocity, Cyber Ridge",
        capacityKw: 9.0,
        generationKwh: 52.40,
        consumptionKwh: 48.20,
        gridExportKwh: 31.50,
        gridImportKwh: 27.30,
        voltageV: 244.1,
        inverterBrand: "Sungrow SG8.0RT",
        smartInverterEnabled: true,
        phase: "Phase R",
        distanceFromDtM: 390,
        status: "warning",
        statusText: "Overvoltage Risk (+0.3V)"
    },
    {
        id: "RF-BBI-08",
        owner: "KIIT Faculty Housing #12",
        locality: "KIIT Area, Zone 3",
        capacityKw: 3.5,
        generationKwh: 20.30,
        consumptionKwh: 26.70,
        gridExportKwh: 9.10,
        gridImportKwh: 15.50,
        voltageV: 239.8,
        inverterBrand: "Enphase IQ7+ Micro",
        smartInverterEnabled: true,
        phase: "Phase Y",
        distanceFromDtM: 160,
        status: "normal",
        statusText: "Normal"
    },
    {
        id: "RF-BBI-09",
        owner: "Kalinga Green Homes",
        locality: "Rasulgarh, Green Park",
        capacityKw: 4.5,
        generationKwh: 25.80,
        consumptionKwh: 34.00,
        gridExportKwh: 15.10,
        gridImportKwh: 23.30,
        voltageV: 243.9,
        inverterBrand: "Delta RPI M6A",
        smartInverterEnabled: false,
        phase: "Phase B",
        distanceFromDtM: 350,
        status: "warning",
        statusText: "Statutory Limit (+0.1V)"
    },
    {
        id: "RF-BBI-10",
        owner: "Manas Routray",
        locality: "Baramunda, Delta Col.",
        capacityKw: 3.0,
        generationKwh: 16.00,
        consumptionKwh: 24.91,
        gridExportKwh: 14.21,
        gridImportKwh: 23.12,
        voltageV: 240.2,
        inverterBrand: "Solis 3.0K-4G",
        smartInverterEnabled: true,
        phase: "Phase R",
        distanceFromDtM: 220,
        status: "normal",
        statusText: "Normal"
    }
];

// Hourly Profiles for 24 Hours
const HOURLY_TIMESTAMPS = [
    "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", 
    "12:00", "12:30", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"
];

// Solar Generation in kW: Simulated Actual vs Machine Learning Forecast Model
const HOURLY_SOLAR_GENERATION = {
    labels: HOURLY_TIMESTAMPS,
    actualKw:   [ 1.4,  6.8, 16.2, 29.5, 41.2, 50.8, 54.6, 55.8, 52.4, 43.1, 28.9, 14.2,  4.1,  0.4 ],
    forecastKw: [ 1.1,  6.2, 15.5, 28.4, 42.8, 49.6, 53.9, 54.9, 53.1, 44.5, 30.2, 15.0,  3.8,  0.2 ],
    upperConfidenceKw: [ 1.8, 7.8, 18.0, 32.0, 45.5, 53.5, 57.2, 58.0, 56.0, 47.0, 32.5, 17.0, 5.0, 0.8 ],
    lowerConfidenceKw: [ 0.6, 4.8, 13.0, 25.0, 38.0, 46.0, 50.0, 51.5, 49.0, 41.0, 27.0, 12.5, 2.5, 0.0 ]
};

// Feeder Grid Voltage Profile (V) and Reverse Power Flow Injection (kW)
const HOURLY_GRID_METRICS = {
    labels: HOURLY_TIMESTAMPS,
    voltageProfileV: [
        231.5, 232.8, 235.2, 238.4, 241.6, 243.6, 
        244.5, // 12:00 Peak!
        244.5, // 12:30 Critical Sustained Peak!
        244.1, 242.3, 239.5, 236.2, 233.0, 230.8
    ],
    voltageMitigatedV: [
        231.5, 232.8, 234.8, 237.2, 239.8, 241.5, 
        242.2, 242.4, 242.0, 241.1, 238.6, 235.8, 232.9, 230.8
    ],
    statutoryLimitV: 243.8,
    gridInjectionKw: [
        0.0,   1.2,   8.4,  19.5,  30.8,  41.5,  
        46.8,  48.2,  44.1,  33.5,  18.6,   4.5,   0.0,   0.0 
    ],
    localDemandKw: [
        18.5, 21.0, 22.4, 24.1, 25.6, 26.8,
        25.2, 24.8, 26.1, 27.5, 28.0, 28.9, 31.4, 34.2
    ]
};

// Smart Mitigations & Actions Data
const SMART_RECOMMENDATIONS = [
    {
        id: "REC-01",
        title: "Battery Energy Storage System (BESS) Charging Dispatch",
        category: "Storage Management",
        priority: "High Priority",
        severityClass: "badge-critical",
        icon: "battery-charging",
        actionSummary: "Dispatch 25 kW / 60 kWh community battery storage located at Chandrasekharpur DT-08 between 11:30 and 14:00.",
        reason: "Midday solar generation exceeds cluster demand by 48.2 kW. Soaking up to 55 kWh of surplus rooftop solar directly absorbs reverse power flow and prevents feeder overvoltage.",
        expectedImpact: "Lowers peak feeder voltage by 1.4 V; reduces grid injection spikes; saves surplus green energy for evening peak hours.",
        status: "Ready for Dispatch",
        recommendedWindow: "11:30 AM - 02:00 PM",
        actionBtnText: "Dispatch BESS Charging",
        applied: false
    },
    {
        id: "REC-02",
        title: "Smart Inverter Volt-VAR Control (Q-V Reactive Absorption)",
        category: "Volt-VAR Optimization",
        priority: "Immediate Automated",
        severityClass: "badge-danger",
        icon: "cpu",
        actionSummary: "Trigger IEEE 1547 / CEA compliant Q-V droop curve on smart inverters at RF-BBI-02, RF-BBI-04, and RF-BBI-07.",
        reason: "Feeder lateral lines extending over 380m experience an inductive voltage rise to 244.5 V. Absorbing 14.8 kVAR of inductive reactive power dampens line voltage without active power curtailment.",
        expectedImpact: "Brings feeder terminal voltage down from 244.5 V to 242.1 V (safely beneath the 243.8 V statutory upper bound).",
        status: "Armed / Automated",
        recommendedWindow: "Active when V > 243.0 V",
        actionBtnText: "Trigger Volt-VAR Curve",
        applied: false
    },
    {
        id: "REC-03",
        title: "Dynamic Solar Export Soft-Curtailment Protocol",
        category: "Contingency Curtailment",
        priority: "Contingency Stage 2",
        severityClass: "badge-warning",
        icon: "shield-alert",
        actionSummary: "Issue dynamic export limit setpoint (15% active power throttling) to high-capacity commercial prosumers if BESS and Volt-VAR saturate.",
        reason: "Maintains distribution transformer thermal loading below 90% and safeguards residential single-phase appliances from prolonged overvoltage stress.",
        expectedImpact: "Guarantees 100% compliance with TPCODL grid code during extreme solar irradiance spikes (>950 W/m²).",
        status: "Standby",
        recommendedWindow: "Triggered on V > 244.2 V sustained > 15 mins",
        actionBtnText: "Arm Soft Curtailment",
        applied: false
    },
    {
        id: "REC-04",
        title: "Demand Side Response: Community Water Pump & EV Shifting",
        category: "Demand Side Integration",
        priority: "Medium Priority",
        severityClass: "badge-info",
        icon: "zap",
        actionSummary: "Broadcast solar soak tariff signal to automate Saheed Nagar and Nayapalli community borehole pumps and EV chargers.",
        reason: "Shifting 18 kW of flexible municipal and residential water pumping load into the 12:00-13:30 window matches local supply with local consumption.",
        expectedImpact: "Increases self-consumption ratio from 45.1% to 61.8%, minimizing feeder backfeeding losses.",
        status: "Active Signal",
        recommendedWindow: "12:00 PM - 01:30 PM",
        actionBtnText: "Broadcast DR Signal",
        applied: false
    }
];

// Project Architecture & Background for the "About Project" modal
const ABOUT_PROJECT_CONTENT = {
    title: "Rooftop Solar Forecast & Grid Injection Variability Management System for Bhubaneswar Urban Clusters",
    lead: "An end-to-end cyber-physical analytics and control platform designed to resolve distribution grid voltage violations, reverse power flows, and solar intermittency across high-density urban solar clusters in Bhubaneswar, Odisha.",
    sections: [
        {
            heading: "Context & Engineering Challenge in Bhubaneswar",
            body: "Under the PM Surya Ghar Muft Bijli Yojana and Odisha Renewable Energy Policy, residential rooftop solar penetration is accelerating rapidly across urban clusters such as Patia, Chandrasekharpur, Nayapalli, and Saheed Nagar. However, traditional 11kV/433V distribution feeders operated by TPCODL were designed solely for unidirectional radial power flow. During high noon irradiance (11:30 AM - 1:30 PM), excess solar electricity is injected backwards into secondary distribution lines, causing local voltages to swell up to 244.5 V—exceeding the CEA statutory limit of 243.8 V (+6% of nominal 230V). This causes inverter trip-offs, appliance degradation, and transformer phase imbalances."
        },
        {
            heading: "Core Objectives & Architecture",
            body: "This system provides a four-tier solution: (1) Machine learning solar irradiance and generation forecasting (incorporating Bay of Bengal coastal monsoon dynamics), (2) Real-time quasi-dynamic load flow and reverse injection tracking, (3) Automated overvoltage violation alerting, and (4) Smart mitigation dispatching (BESS charging, Smart Inverter Volt-VAR autonomous droop, and prosumer demand response)."
        },
        {
            heading: "Mathematical Framework & Grid Code Standards",
            body: "Complies with CEA Technical Standards for Connectivity of the Distributed Generation Resources (2019 Amendments) and IEEE 1547-2018. The Volt-VAR control operates on a piece-wise linear Q(V) characteristic where inverters consume inductive reactive power when V terminal exceeds 1.04 p.u. (239.2 V) up to max capacity at 1.06 p.u. (243.8 V)."
        }
    ]
};
