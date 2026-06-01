# Devgn Cinex - HR Analytics Dashboard

Welcome to the **Devgn Cinex HR Analytics Dashboard** repository. This is a premium, fully interactive, and visually stunning web-based dashboard designed to map and analyze talent metrics, attrition indices, satisfaction grids, and retention strategies for the workforce of **Devgn Cinex** studios.

The application dynamically parses, indexes, and visualizes raw HR records directly in the browser using client-side execution, offering a zero-dependency, lightning-fast exploration tool.

---

## 🎨 Design System & Branding (Cinema Noir Theme)

Designed around the **Devgn Cinex** official logo brand assets:
- **Primary Palette**: Obsidian Black (`#030305`), Metallic Platinum Silver (`#e5e5e5`), and Cinematic Gold (`#d4af37`).
- **Accent Pops**: Glowing Sapphire Blue (for active workforce indices), Electric Violet (for trend analysis), Emerald Green (for positive retention counts), and Crimson Red (for highlighting attrition warnings).
- **Aesthetics**: Fully responsive layout utilizing glassmorphism overlays (`backdrop-filter: blur`), subtle golden card hover boundaries, customized luxury sliders, and dark-theme scrollbars.

---

## 🚀 Key Features Included

### 1. Executive KPI Panel
Calculates and updates key workforce metrics in real-time as filters are selected:
- **Total Talent**: Cumulative roster headcount.
- **Active Crews**: Workforce currently active on projects.
- **Attrition Count**: Total number of departed staff members.
- **Attrition Rate (%)**: Dynamic turnover rate percentage.
- **Average Age**: Mean age of the current selection.
- **Average Tenure**: Average years of experience across talent.

### 2. Live Interactive Visualizations (ApexCharts)
- **Attrition by Salary Slab**: A horizontal stacked bar chart mapping active vs. departed employees across distinct salary brackets.
- **Gender Attrition Split**: An interactive donut chart illustrating the gender distribution of attrition.
- **Headcount by Department**: A vertical stacked column chart showing the active and attrition proportions across departments.
- **Attrition Rate Trend by Total Experience**: A smooth area chart displaying the historical relationship between experience levels and employee turnover rate.
- **Age Group Distribution**: A clean bar chart plotting the headcount across five age buckets (18-25, 26-35, 36-45, 46-55, 55+).

### 3. Interactive Attrition & Satisfaction Heatmap
- An interactive **Job Satisfaction vs. Job Role Matrix** mapping low-to-high satisfaction columns against roles.
- The cells dynamically shade matching gold values based on attrition density.
- **Drill-down Capability**: Clicking any cell in this table immediately updates and filters the Employee Explorer below to focus on those specific individuals.

### 4. Live Workforce Retention Simulator (What-If Analysis)
Allows managers to test hypothetical workplace retention policies and see predictions updated in real-time:
- **Proposed Salary Hike Slider**: Simulate retention rates with salary boosts up to +15%.
- **Work-Life Balance Slider**: Simulate effects of improving the workplace environment.
- **Overtime Reduction Slider**: Simulate the retention impact of reducing overtime shifts.
- Updates the **Simulated Attrition Rate** and counts **Retained Employees** dynamically on the fly.

### 5. Automated Strategy & Risk Alerts Feed
Scans workforce rows on loading to trigger intelligent risk alerts:
- **IT Department Spikes**: Warns when IT attrition goes above critical percentages.
- **Overtime Burnout**: Flags when high ratios of overtime workers are leaving the studio.
- **Relationship Concerns**: Flags potential management structure breakdowns.

### 6. Interactive Sidebar & Global Filters
- Filter lists for **Departments**, **Age Groups**, and **Genders** dynamically generated with real-time employee counts in badges.
- The **"All" option is pinned to the very top** of each sidebar category to allow quick global resets.
- Includes a global "Reset Filters" action button.

### 7. Employee Roster Explorer (Data Grid)
- Search inputs to look up specific employees by ID or Job Role.
- Interactive satisfaction indicator badges.
- Paginated table layout showing detailed metrics for drill-down.

---

## 🛠️ Technology Stack

- **Core Structure**: HTML5 Semantic Architecture
- **Styling**: Vanilla CSS3 (Custom Variables, Flexbox, CSS Grid, Backdrop Blur)
- **Logic**: Vanilla ES6 Javascript (No heavy framework overhead)
- **CSV Parser**: PapaParse (Via CDN) for client-side parsing of `HR_Analytics-4.csv`
- **Charts**: ApexCharts (Via CDN) for responsive vector visualizations
- **Iconography**: Lucide Icons (Via CDN)

---

## 📂 Project Structure

```
hr-dashboard/
│
├── HR_Analytics-4.csv    # The raw employee dataset
├── index.html            # Dashboard structure and layout
├── index.css             # Luxury branding design variables & widgets styling
├── app.js                # Core JS logic: parsing, reactive filtering, simulator, and charts
└── README.md             # Project documentation (this file)
```

---

## ⚙️ How to Run Locally

Since the dashboard dynamically fetches the dataset file using web requests, it must be run on a local HTTP server (browsers block local CSV file requests on the `file://` protocol due to CORS policy).

### Option 1: Python (Built-in)
Open a terminal in the project directory and run:
```bash
python -m http.server 8000
```
Then visit: [http://localhost:8000](http://localhost:8000)

### Option 2: Node.js (http-server)
If you have Node.js installed, run:
```bash
npx http-server -p 8000
```
Then visit: [http://localhost:8000](http://localhost:8000)
