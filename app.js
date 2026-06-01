// State Management
let allData = [];
let filteredData = [];

const filterState = {
    department: 'All',
    ageGroup: 'All',
    gender: 'All',
    search: '',
    page: 1,
    pageSize: 10
};

// ApexCharts Instances
let salaryChartInstance = null;
let genderChartInstance = null;
let deptChartInstance = null;
let experienceChartInstance = null;
let ageDistChartInstance = null;

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEventListeners();
});

// Load and Parse CSV Data
function loadData() {
    Papa.parse('HR_Analytics-4.csv', {
        download: true,
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: function(results) {
            allData = results.data;
            // Clean up missing/empty values in crucial fields
            allData.forEach(row => {
                row.Department = row.Department ? row.Department.trim() : 'Unknown';
                row.AgeGroup = row.AgeGroup ? row.AgeGroup.trim() : 'Unknown';
                row.Gender = row.Gender ? row.Gender.trim() : 'Unknown';
                row.Attrition = row.Attrition ? row.Attrition.trim() : 'No';
                row.SalarySlab = row.SalarySlab ? row.SalarySlab.trim() : 'Unknown';
                row.JobRole = row.JobRole ? row.JobRole.trim() : 'Unknown';
            });
            
            applyFilters();
            buildSidebarFilters();
            initSimulator();
            lucide.createIcons();
        },
        error: function(err) {
            console.error('Error parsing CSV:', err);
        }
    });
}

// Set up UI Event Listeners
function setupEventListeners() {
    // Reset Filters Button
    document.getElementById('reset-all-btn').addEventListener('click', () => {
        filterState.department = 'All';
        filterState.ageGroup = 'All';
        filterState.gender = 'All';
        filterState.search = '';
        filterState.page = 1;
        
        document.getElementById('employee-search').value = '';
        
        applyFilters();
        updateSidebarSelections();
    });

    // Employee Search Input
    document.getElementById('employee-search').addEventListener('input', (e) => {
        filterState.search = e.target.value;
        filterState.page = 1;
        applyFilters({ updateCharts: false });
    });

    // Pagination Buttons
    document.getElementById('btn-prev-page').addEventListener('click', () => {
        if (filterState.page > 1) {
            filterState.page--;
            renderEmployeeTable();
        }
    });

    document.getElementById('btn-next-page').addEventListener('click', () => {
        const totalPages = Math.ceil(filteredData.length / filterState.pageSize);
        if (filterState.page < totalPages) {
            filterState.page++;
            renderEmployeeTable();
        }
    });
}

// Build Sidebar Navigation Filters with 'All' at the Top
function buildSidebarFilters() {
    // Helper to generate a filter list with 'All' positioned at the top
    const generateFilterList = (id, fieldName, stateKey) => {
        const rawValues = [...new Set(allData.map(r => r[fieldName]))].filter(Boolean).sort();
        const container = document.getElementById(id);
        container.innerHTML = '';
        
        // Put 'All' at the very top
        const items = ['All', ...rawValues];
        
        items.forEach(val => {
            const count = val === 'All' ? allData.length : allData.filter(r => r[fieldName] === val).length;
            const btn = document.createElement('button');
            btn.className = `filter-btn ${filterState[stateKey] === val ? 'active' : ''}`;
            btn.dataset.type = stateKey;
            btn.dataset.value = val;
            btn.innerHTML = `${val} <span class="badge">${count}</span>`;
            btn.addEventListener('click', () => handleFilterClick(stateKey, val));
            container.appendChild(btn);
        });
    };

    generateFilterList('dept-filter-list', 'Department', 'department');
    generateFilterList('age-filter-list', 'AgeGroup', 'ageGroup');
    generateFilterList('gender-filter-list', 'Gender', 'gender');
}

// Update Active CSS classes on sidebar filters
function updateSidebarSelections() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        const type = btn.dataset.type;
        const val = btn.dataset.value;
        if (filterState[type] === val) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Handle Filter Selection
function handleFilterClick(type, value) {
    filterState[type] = value;
    filterState.page = 1;
    updateSidebarSelections();
    applyFilters();
}

// Apply Selected Filter States to Data
function applyFilters(options = { updateCharts: true }) {
    filteredData = allData.filter(row => {
        const matchDept = filterState.department === 'All' || row.Department === filterState.department;
        const matchAge = filterState.ageGroup === 'All' || row.AgeGroup === filterState.ageGroup;
        const matchGender = filterState.gender === 'All' || row.Gender === filterState.gender;
        
        let matchSearch = true;
        if (filterState.search.trim() !== '') {
            const query = filterState.search.toLowerCase();
            const empId = String(row.EmpID || '').toLowerCase();
            const role = String(row.JobRole || '').toLowerCase();
            matchSearch = empId.includes(query) || role.includes(query);
        }
        
        return matchDept && matchAge && matchGender && matchSearch;
    });

    updateKPIs();
    renderEmployeeTable();
    
    if (options.updateCharts) {
        renderCharts();
        renderSatisfactionMatrix();
        updateSimulator();
        generateRiskAlerts();
    }
}

// Update KPI Stats Cards
function updateKPIs() {
    const total = filteredData.length;
    const attritionCount = filteredData.filter(r => r.Attrition === 'Yes').length;
    const active = total - attritionCount;
    const attritionRate = total > 0 ? ((attritionCount / total) * 100).toFixed(1) : 0;
    
    const sumAge = filteredData.reduce((acc, r) => acc + (r.Age || 0), 0);
    const avgAge = total > 0 ? (sumAge / total).toFixed(1) : 0;
    
    const sumExp = filteredData.reduce((acc, r) => acc + (r['TotalExperience(Years)'] || 0), 0);
    const avgExp = total > 0 ? (sumExp / total).toFixed(1) : 0;

    document.getElementById('kpi-total-emp').textContent = total.toLocaleString();
    document.getElementById('kpi-active-emp').textContent = active.toLocaleString();
    document.getElementById('kpi-attr-count').textContent = attritionCount.toLocaleString();
    document.getElementById('kpi-attr-rate').textContent = `${attritionRate}%`;
    document.getElementById('kpi-avg-age').textContent = avgAge;
    document.getElementById('kpi-avg-exp').textContent = `${avgExp} yrs`;
}

// Render All ApexCharts (with visually beautiful color schemes combining gold, silver, and appealing color offsets)
function renderCharts() {
    renderSalaryChart();
    renderGenderChart();
    renderDeptChart();
    renderExperienceChart();
    renderAgeDistChart();
}

// 1. Attrition by Salary Slab Chart
function renderSalaryChart() {
    const slabs = [...new Set(allData.map(r => r.SalarySlab))].filter(Boolean);
    const seriesYes = [];
    const seriesNo = [];

    slabs.forEach(slab => {
        const slabData = filteredData.filter(r => r.SalarySlab === slab);
        const yesCount = slabData.filter(r => r.Attrition === 'Yes').length;
        const noCount = slabData.length - yesCount;
        seriesYes.push(yesCount);
        seriesNo.push(noCount);
    });

    const options = {
        series: [
            { name: 'Active', data: seriesNo, color: '#e5e5e5' }, // Silver
            { name: 'Attrition', data: seriesYes, color: '#d4af37' } // Gold
        ],
        chart: {
            type: 'bar',
            height: 280,
            stacked: true,
            toolbar: { show: false },
            background: 'transparent'
        },
        plotOptions: {
            bar: {
                horizontal: true,
                barHeight: '55%',
                borderRadius: 4
            }
        },
        stroke: { width: 1, colors: ['#0e0e14'] },
        xaxis: {
            categories: slabs,
            labels: { style: { colors: '#a1a1aa', fontFamily: 'Outfit' } }
        },
        yaxis: {
            labels: { style: { colors: '#a1a1aa', fontFamily: 'Outfit' } }
        },
        tooltip: { theme: 'dark' },
        legend: {
            position: 'top',
            horizontalAlign: 'right',
            labels: { colors: '#ffffff', fontFamily: 'Outfit' }
        },
        grid: { borderColor: 'rgba(255, 255, 255, 0.04)' }
    };

    if (salaryChartInstance) salaryChartInstance.destroy();
    salaryChartInstance = new ApexCharts(document.querySelector("#salary-chart"), options);
    salaryChartInstance.render();
}

// 2. Gender split of Attrition
function renderGenderChart() {
    const attrData = filteredData.filter(r => r.Attrition === 'Yes');
    const males = attrData.filter(r => r.Gender === 'Male').length;
    const females = attrData.filter(r => r.Gender === 'Female').length;
    const others = attrData.length - males - females;

    const series = [];
    const labels = [];
    const colors = [];

    if (males > 0) { series.push(males); labels.push('Male'); colors.push('#e5e5e5'); } // Silver
    if (females > 0) { series.push(females); labels.push('Female'); colors.push('#d4af37'); } // Gold
    if (others > 0) { series.push(others); labels.push('Other'); colors.push('#52525b'); } // Muted

    const options = {
        series: series,
        labels: labels,
        colors: colors,
        chart: {
            type: 'donut',
            height: 280,
            background: 'transparent'
        },
        stroke: { show: false },
        plotOptions: {
            pie: {
                donut: {
                    size: '72%',
                    labels: {
                        show: true,
                        name: { show: true, color: '#a1a1aa', fontFamily: 'Outfit' },
                        value: { show: true, color: '#ffffff', fontFamily: 'Outfit', formatter: val => val },
                        total: { show: true, label: 'Attrition', color: '#d4af37', formatter: w => w.globals.seriesTotals.reduce((a, b) => a + b, 0) }
                    }
                }
            }
        },
        legend: {
            position: 'bottom',
            labels: { colors: '#ffffff', fontFamily: 'Outfit' }
        },
        tooltip: { theme: 'dark' }
    };

    if (genderChartInstance) genderChartInstance.destroy();
    genderChartInstance = new ApexCharts(document.querySelector("#gender-chart"), options);
    genderChartInstance.render();
}

// 3. Headcount & Attrition by Department (Using an appealing Silver & Gold theme with a pop of cyan)
function renderDeptChart() {
    const depts = [...new Set(allData.map(r => r.Department))].filter(Boolean);
    const activeData = [];
    const attrData = [];

    depts.forEach(dept => {
        const deptRows = filteredData.filter(r => r.Department === dept);
        const attrition = deptRows.filter(r => r.Attrition === 'Yes').length;
        attrData.push(attrition);
        activeData.push(deptRows.length - attrition);
    });

    const options = {
        series: [
            { name: 'Active', data: activeData, color: '#007aff' }, // Pop of Sapphire Blue
            { name: 'Attrition', data: attrData, color: '#d4af37' } // Brand Gold
        ],
        chart: {
            type: 'bar',
            height: 280,
            stacked: true,
            toolbar: { show: false },
            background: 'transparent'
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: '50%',
                borderRadius: 4
            }
        },
        xaxis: {
            categories: depts,
            labels: { style: { colors: '#a1a1aa', fontFamily: 'Outfit' } }
        },
        yaxis: {
            labels: { style: { colors: '#a1a1aa', fontFamily: 'Outfit' } }
        },
        grid: { borderColor: 'rgba(255, 255, 255, 0.04)' },
        tooltip: { theme: 'dark' },
        legend: {
            position: 'top',
            labels: { colors: '#ffffff', fontFamily: 'Outfit' }
        }
    };

    if (deptChartInstance) deptChartInstance.destroy();
    deptChartInstance = new ApexCharts(document.querySelector("#dept-chart"), options);
    deptChartInstance.render();
}

// 4. Attrition Rate Trend by Total Experience (Using an appealing Gold-to-Purple Area Gradient)
function renderExperienceChart() {
    const expYears = [...new Set(filteredData.map(r => r['TotalExperience(Years)']))]
        .filter(y => y !== null && y !== undefined)
        .sort((a, b) => a - b);
        
    const attritionRates = [];

    expYears.forEach(year => {
        const records = filteredData.filter(r => r['TotalExperience(Years)'] === year);
        const yesCount = records.filter(r => r.Attrition === 'Yes').length;
        attritionRates.push(parseFloat(((yesCount / records.length) * 100).toFixed(1)));
    });

    const options = {
        series: [{
            name: 'Attrition Rate (%)',
            data: attritionRates,
            color: '#af52de' // Pop of Electric Violet
        }],
        chart: {
            type: 'area',
            height: 280,
            toolbar: { show: false },
            background: 'transparent'
        },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.4,
                opacityTo: 0.02,
                stops: [0, 95]
            }
        },
        stroke: { curve: 'smooth', width: 2.5 },
        xaxis: {
            categories: expYears,
            title: { text: 'Years of Experience', style: { color: '#a1a1aa', fontFamily: 'Outfit' } },
            labels: { style: { colors: '#a1a1aa', fontFamily: 'Outfit' } }
        },
        yaxis: {
            title: { text: 'Rate (%)', style: { color: '#a1a1aa', fontFamily: 'Outfit' } },
            labels: { style: { colors: '#a1a1aa', fontFamily: 'Outfit' } }
        },
        grid: { borderColor: 'rgba(255, 255, 255, 0.04)' },
        tooltip: { theme: 'dark' }
    };

    if (experienceChartInstance) experienceChartInstance.destroy();
    experienceChartInstance = new ApexCharts(document.querySelector("#experience-chart"), options);
    experienceChartInstance.render();
}

// 5. Age Group Distribution Column Chart (Using beautiful Silver gradient)
function renderAgeDistChart() {
    const ageGroups = ['18-25', '26-35', '36-45', '46-55', '55+'];
    const counts = ageGroups.map(group => filteredData.filter(r => r.AgeGroup === group).length);

    const options = {
        series: [{
            name: 'Headcount',
            data: counts,
            color: '#e5e5e5' // Silver bars
        }],
        chart: {
            type: 'bar',
            height: 280,
            toolbar: { show: false },
            background: 'transparent'
        },
        plotOptions: {
            bar: {
                borderRadius: 4,
                columnWidth: '45%'
            }
        },
        xaxis: {
            categories: ageGroups,
            labels: { style: { colors: '#a1a1aa', fontFamily: 'Outfit' } }
        },
        yaxis: {
            labels: { style: { colors: '#a1a1aa', fontFamily: 'Outfit' } }
        },
        grid: { borderColor: 'rgba(255, 255, 255, 0.04)' },
        tooltip: { theme: 'dark' }
    };

    if (ageDistChartInstance) ageDistChartInstance.destroy();
    ageDistChartInstance = new ApexCharts(document.querySelector("#age-dist-chart"), options);
    ageDistChartInstance.render();
}

// Render Satisfaction Matrix Table
function renderSatisfactionMatrix() {
    const roles = [...new Set(allData.map(r => r.JobRole))].filter(Boolean).sort();
    const tbody = document.getElementById('satisfaction-matrix-body');
    tbody.innerHTML = '';

    // Calculate dynamic range color density based on maximum value
    let maxCount = 1;
    roles.forEach(role => {
        for (let sat = 1; sat <= 4; sat++) {
            const count = filteredData.filter(r => r.JobRole === role && r.JobSatisfaction === sat && r.Attrition === 'Yes').length;
            if (count > maxCount) maxCount = count;
        }
    });

    roles.forEach(role => {
        const row = document.createElement('tr');
        const roleCell = document.createElement('td');
        roleCell.textContent = role;
        row.appendChild(roleCell);

        let rowTotal = 0;

        for (let sat = 1; sat <= 4; sat++) {
            const cell = document.createElement('td');
            const count = filteredData.filter(r => r.JobRole === role && r.JobSatisfaction === sat && r.Attrition === 'Yes').length;
            rowTotal += count;
            
            cell.textContent = count;
            cell.className = 'matrix-cell';
            
            // Set Gold color intensity based on count ratio
            if (count > 0) {
                const ratio = count / maxCount;
                cell.style.background = `rgba(212, 175, 55, ${0.12 + ratio * 0.68})`;
                cell.style.color = '#000000';
            } else {
                cell.style.background = 'rgba(255, 255, 255, 0.01)';
                cell.style.color = 'var(--text-muted)';
            }
            
            cell.addEventListener('click', () => {
                // Clicking a block dynamically filters roster explorer to those specific employees
                filterState.search = role;
                document.getElementById('employee-search').value = role;
                applyFilters({ updateCharts: false });
            });
            
            row.appendChild(cell);
        }

        const totalCell = document.createElement('td');
        totalCell.textContent = rowTotal;
        totalCell.style.fontWeight = 'bold';
        totalCell.style.color = rowTotal > 0 ? '#d4af37' : 'var(--text-muted)';
        row.appendChild(totalCell);

        tbody.appendChild(row);
    });
}

// Render Employee Roster Table
function renderEmployeeTable() {
    const tbody = document.getElementById('employee-table-body');
    tbody.innerHTML = '';

    const start = (filterState.page - 1) * filterState.pageSize;
    const end = start + filterState.pageSize;
    const paginatedItems = filteredData.slice(start, end);

    if (paginatedItems.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 40px 0;">No matching talent found</td></tr>`;
        document.getElementById('pagination-status').textContent = 'Showing 0 of 0';
        document.getElementById('btn-prev-page').disabled = true;
        document.getElementById('btn-next-page').disabled = true;
        return;
    }

    paginatedItems.forEach(emp => {
        const tr = document.createElement('tr');
        
        // Dynamic Satisfaction Stars or color
        const satColors = ['#ff3b30', '#ff9f0a', '#30d158', '#d4af37'];
        const satText = ['Low', 'Medium', 'High', 'Very High'];
        const satValue = emp.JobSatisfaction || 1;
        const satIndicator = `<span style="color: ${satColors[satValue-1]}">●</span> ${satText[satValue-1]}`;

        tr.innerHTML = `
            <td style="font-weight: 600; color: var(--accent-gold);">${emp.EmpID}</td>
            <td>${emp.Age}</td>
            <td>${emp.Gender}</td>
            <td>${emp.Department}</td>
            <td>${emp.JobRole}</td>
            <td>${emp['TotalExperience(Years)']} yrs</td>
            <td>${emp.YearsatCompany} yrs</td>
            <td>${satIndicator}</td>
            <td><span class="badge-attrition ${emp.Attrition.toLowerCase()}">${emp.Attrition}</span></td>
        `;
        tbody.appendChild(tr);
    });

    // Update Pagination controls state
    const totalRecords = filteredData.length;
    const displayEnd = Math.min(end, totalRecords);
    document.getElementById('pagination-status').textContent = `Showing ${start + 1} to ${displayEnd} of ${totalRecords.toLocaleString()} employees`;
    
    document.getElementById('btn-prev-page').disabled = filterState.page === 1;
    document.getElementById('btn-next-page').disabled = end >= totalRecords;
}

// ----------------- NEW FEATURES: LIVE RETENTION SIMULATION -----------------
function initSimulator() {
    const salarySlider = document.getElementById('slider-salary');
    const wlbSlider = document.getElementById('slider-wlb');
    const overtimeSlider = document.getElementById('slider-overtime');

    const updateLabel = (id, text) => {
        document.getElementById(id).textContent = text;
    };

    const runSim = () => {
        const hikeIncrease = parseInt(salarySlider.value);
        const wlbBoost = parseInt(wlbSlider.value);
        const overtimeReduction = parseInt(overtimeSlider.value);

        updateLabel('val-salary', `+${hikeIncrease}%`);
        updateLabel('val-wlb', wlbBoost === 0 ? 'No Change' : wlbBoost === 1 ? 'Moderate WLB boost' : wlbBoost === 2 ? 'Strong WLB boost' : 'Excellent WLB/Environment');
        updateLabel('val-overtime', `${overtimeReduction}% Less`);

        calculateSimulatedData(hikeIncrease, wlbBoost, overtimeReduction);
    };

    salarySlider.addEventListener('input', runSim);
    wlbSlider.addEventListener('input', runSim);
    overtimeSlider.addEventListener('input', runSim);

    runSim();
}

function updateSimulator() {
    // Simply trigger the slider calculation to update numbers with currently filtered data
    if (document.getElementById('slider-salary')) {
        const hikeIncrease = parseInt(document.getElementById('slider-salary').value);
        const wlbBoost = parseInt(document.getElementById('slider-wlb').value);
        const overtimeReduction = parseInt(document.getElementById('slider-overtime').value);
        calculateSimulatedData(hikeIncrease, wlbBoost, overtimeReduction);
    }
}

function calculateSimulatedData(hikeIncrease, wlbBoost, overtimeReduction) {
    const total = filteredData.length;
    const actualAttrition = filteredData.filter(r => r.Attrition === 'Yes').length;
    const actualRate = total > 0 ? ((actualAttrition / total) * 100) : 0;

    let simulatedAttritionCount = 0;

    filteredData.forEach(row => {
        if (row.Attrition === 'Yes') {
            // Calculate a score starting at 100% chance of leaving. Each factor decreases this risk.
            let riskProbability = 1.0;

            // 1. Compensations: salary hike reduces risk by 4.5% per percent point
            riskProbability -= (hikeIncrease * 0.045);

            // 2. WLB & Environment Boost: reduces risk by 12% per level
            riskProbability -= (wlbBoost * 0.12);

            // 3. Overtime: if employee is currently working Overtime, reducing it drops risk
            if (row.OverTime === 'Yes') {
                riskProbability -= ((overtimeReduction / 100) * 0.18);
            }

            // If probability of leaving drops below 50%, they are simulated as Retained!
            if (riskProbability >= 0.5) {
                simulatedAttritionCount++;
            }
        }
    });

    const simulatedRate = total > 0 ? ((simulatedAttritionCount / total) * 100) : 0;
    const saved = actualAttrition - simulatedAttritionCount;

    document.getElementById('sim-current-rate').textContent = `${actualRate.toFixed(1)}%`;
    document.getElementById('sim-projected-rate').textContent = `${simulatedRate.toFixed(1)}%`;
    document.getElementById('sim-saved-count').textContent = saved > 0 ? `+${saved}` : '0';
}

// ----------------- NEW FEATURES: RISK ALERTS & STRATEGY FEED -----------------
function generateRiskAlerts() {
    const alertsContainer = document.getElementById('retention-alerts-container');
    alertsContainer.innerHTML = '';

    const alerts = [];

    // Analyze IT department attrition rate
    const itRecords = filteredData.filter(r => r.Department === 'IT');
    if (itRecords.length > 0) {
        const itAttrition = itRecords.filter(r => r.Attrition === 'Yes').length;
        const itRate = (itAttrition / itRecords.length) * 100;
        if (itRate > 20) {
            alerts.push({
                title: 'High Attrition Risk in IT Dept',
                desc: `IT workforce shows an attrition rate of ${itRate.toFixed(1)}%. We recommend prioritizing salary hike reviews.`,
                level: 'high',
                icon: 'shield-alert'
            });
        }
    }

    // Analyze Overtime impact
    const otRecords = filteredData.filter(r => r.OverTime === 'Yes');
    if (otRecords.length > 0) {
        const otAttrition = otRecords.filter(r => r.Attrition === 'Yes').length;
        const otRate = (otAttrition / otRecords.length) * 100;
        if (otRate > 25) {
            alerts.push({
                title: 'Overtime Burnout Alert',
                desc: `${otRate.toFixed(1)}% of overtime crew are leaving. Consider introducing shift rotations or workload limits.`,
                level: 'high',
                icon: 'activity'
            });
        }
    }

    // Check relationship satisfaction metrics
    const lowSatisfactionRecords = filteredData.filter(r => r.RelationshipSatisfaction <= 2);
    if (lowSatisfactionRecords.length > 0) {
        const lsAttrition = lowSatisfactionRecords.filter(r => r.Attrition === 'Yes').length;
        const lsRate = (lsAttrition / lowSatisfactionRecords.length) * 100;
        if (lsRate > 15) {
            alerts.push({
                title: 'Manager Relationship Concerns',
                desc: `Employees citing poor relationship satisfaction show ${lsRate.toFixed(1)}% turnover. Recommend manager coaching.`,
                level: 'medium',
                icon: 'smile'
            });
        }
    }

    // Default general advice if there are no specific high risks
    if (alerts.length === 0) {
        alerts.push({
            title: 'Stable Workforce Environment',
            desc: 'Turnover rates are currently within acceptable industry thresholds. Keep tracking team WLB indices.',
            level: 'low',
            icon: 'check-circle'
        });
    }

    // Inject alert nodes dynamically
    alerts.forEach(item => {
        const card = document.createElement('div');
        card.className = 'alert-item';
        card.innerHTML = `
            <div class="alert-icon-box">
                <i data-lucide="${item.icon}" style="color: ${item.level === 'high' ? 'var(--accent-red)' : item.level === 'medium' ? 'var(--accent-gold)' : 'var(--accent-green)'}; width: 20px; height: 20px;"></i>
            </div>
            <div class="alert-content">
                <span class="alert-badge ${item.level}">${item.level}</span>
                <span class="alert-header-text">${item.title}</span>
                <p class="alert-desc">${item.desc}</p>
            </div>
        `;
        alertsContainer.appendChild(card);
    });

    lucide.createIcons();
}
