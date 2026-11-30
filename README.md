# SolarGrid AI - Bhubaneswar Urban Clusters

### Rooftop Solar Forecast and Grid Injection Variability Management System
An advanced, responsive, and visually impressive web application prototype designed for monitoring distributed rooftop solar PV generation, predicting midday solar spikes, identifying distribution feeder voltage-rise risks, and dispatching intelligent grid stabilization mitigations in Bhubaneswar, Odisha.

---

## ⚡ Live Highlights & Features

1. **Clean Renewable Energy Dashboard Architecture**
   - Clean white background (`#ffffff` / `#f8fafc`) with dark navy (`#0f172a`), emerald green (`#10b981`), and electric cyan/light-blue (`#0284c7`) accents.
   - Professional typography using **Plus Jakarta Sans** for headings and **Inter** for telemetry metrics.
   - High-density telemetry cards with subtle elevations, rounded corners, and crisp borders.

2. **Feeder DT-08 Telemetry KPIs**
   - **Total Monitored Rooftops:** 10 Sites (Patia, Chandrasekharpur, Nayapalli, Saheed Nagar, etc.)
   - **Installed Solar Capacity:** 57 kWp (Average 5.7 kW/rooftop)
   - **Daily Solar Generation:** 330.90 kWh
   - **Residential Consumption:** 352.41 kWh
   - **Daytime Grid Export:** 181.61 kWh (54.9% of generation backfed)
   - **Peak Feeder Voltage:** 244.5 V (Highlighted with alert badge against the 243.8 V statutory limit)

3. **Solar Generation & Forecast Engine**
   - Interactive dual-series Chart.js visualization: Simulated Actual Generation vs Predicted Generation (kW) with a 95% Confidence Interval band.
   - Bhubaneswar meteorological strip: Global Horizontal Irradiance (GHI: 825 W/m²), ambient and cell temperatures, cloud cover index, and 3.82% MAPE forecast accuracy.
   - Interactive series filter buttons (`All Curves`, `Actual Only`, `Forecast Only`).

4. **Grid Monitoring & Voltage Rise Diagnostics**
   - 24-hour feeder voltage profile with clearly demarcated **243.8 V Statutory Overvoltage Threshold** (+6% of 230 V nominal as per CEA / OERC Grid Code).
   - Highlighting critical peak of **244.5 V** occurring during the 11:30 AM - 1:30 PM solar surge.
   - Interactive **Volt-VAR Simulation Toggle**: enables autonomous smart inverter reactive power absorption and displays the mitigated curve dropping safely to 242.4 V.
   - Hourly Grid Injection Chart showing reverse power flow across the 11kV distribution transformer.

5. **10 Prosumer Rooftops Monitoring Table**
   - Complete breakdown of 10 installations with rooftop ID, owner, locality, installed capacity, generation, consumption, grid export, and terminal voltage.
   - Color-coded status badges: Green for Normal ($\le 242.0\text{ V}$) and Red/Orange for Overvoltage Risk ($> 243.8\text{ V}$).
   - Instant search bar and quick filter pills (`All`, `Overvoltage Risk (4)`, `Normal (6)`).
   - Detailed modal inspection for each prosumer's inverter brand, distance from transformer, and phase connection.

6. **Smart Recommendations & Dispatches**
   - **BESS Charging Dispatch:** Soak 55 kWh surplus solar using community storage.
   - **Smart Inverter Volt-VAR Control:** IEEE 1547 Q-V droop curve absorbing 14.8 kVAR inductive reactive power.
   - **Dynamic Export Soft-Curtailment:** Contingency throttling for commercial prosumers during extreme irradiance.
   - **Demand-Side Response:** Shifting municipal water pumps and EV charging into solar peak hours.
   - Interactive action buttons for each recommendation with real-time feedback and state persistence.

7. **Interactive Prototype Actions**
   - **"Run Solar Forecast" Button:** Triggers numerical weather prediction simulation with progress indicator, updating the forecast curve and launching a detailed forecast modal.
   - **"Analyze Grid Stability" Button:** Solves quasi-dynamic power flow across the feeder, presenting reverse power flow, voltage imbalance factor, and harmonic distortion diagnostics.
   - **"Export Telemetry" Button:** Downloads the 10 rooftop records as a `.csv` file.
   - **Interactive Date Selector:** Updates simulated day profiles.
   - **Live Toast Notification System:** Gives real-time feedback on user interactions.

---

## 🚀 How to Run Locally in VS Code

### Method 1: Using VS Code "Live Server" Extension (Recommended)
1. Open **VS Code**.
2. Go to **File > Open Folder...** and select this project directory:
   ```
   C:\Users\shani kumar\.gemini\antigravity\scratch\solargrid-bhubaneswar
   ```
3. Install the **Live Server** extension (by Ritwick Dey) from the VS Code Extensions tab (`Ctrl+Shift+X`).
4. Right-click `index.html` in the file explorer and select **"Open with Live Server"** (or click **"Go Live"** in the bottom status bar).
5. The application will automatically open in your default browser at `http://127.0.0.1:5500/index.html`.

### Method 2: Direct Browser Launch
Because the application uses standard modern HTML5, CSS3, and JavaScript with CDN-hosted dependencies (Chart.js and Font Awesome), you can run it directly:
- Double-click `index.html` in Windows File Explorer, or
- Drag and drop `index.html` into Google Chrome, Microsoft Edge, or Mozilla Firefox.

### Method 3: Using Python Built-in Server
Open PowerShell in the project directory and execute:
```powershell
python -m http.server 8080
```
Then visit `http://localhost:8080` in your web browser.

---

## 📸 How to Take a Full-Screen (Full-Page) Screenshot

To capture a high-resolution, full-page screenshot of the entire dashboard for presentations, slides, or reports:

### In Google Chrome or Microsoft Edge:
1. Open the dashboard in **Chrome** or **Edge** (`F11` for full screen if desired).
2. Press **`F12`** (or `Ctrl + Shift + I`) to open **Developer Tools**.
3. Press **`Ctrl + Shift + P`** to open the Command Palette inside DevTools.
4. Type:
   ```
   Capture full size screenshot
   ```
5. Press **`Enter`**. Chrome will automatically render the entire webpage from top to bottom and save a crisp, high-resolution PNG image directly into your `Downloads` folder!

### Pro Tip for Presentation Displays:
In DevTools, you can toggle Device Emulation (`Ctrl + Shift + M`), set the resolution to **1920 x 1080** (or **2560 x 1440** 2K QHD), and run `Capture full size screenshot` to get an ultra-crisp presentation graphic with zero browser borders!

---

## 📂 Project Directory Structure

```text
solargrid-bhubaneswar/
├── index.html       # Semantic HTML5 dashboard layout and modals
├── styles.css       # Custom energy-tech design system and animations
├── data.js          # Bhubaneswar feeder dataset & simulation parameters
├── app.js           # Reactive simulation engine, Chart.js charts, and UI controller
└── README.md        # Documentation, running instructions, and presentation guide
```

---

## 🔬 Simulation Model Context
- **Cluster Location:** Patia, Chandrasekharpur, Nayapalli, and Saheed Nagar corridors, Bhubaneswar, Odisha.
- **Distribution Utility:** TPCODL (Tata Power Central Odisha Distribution Limited).
- **Statutory Limit Reference:** Central Electricity Authority (CEA) Technical Standards & OERC Distribution Grid Code: Nominal $230\text{ V} \pm 6\%$ ($216.2\text{ V}$ to $243.8\text{ V}$).
- **Disclaimer:** All dataset values are simulated for research and prototype demonstration purposes.
