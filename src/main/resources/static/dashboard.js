// ================== GLOBAL CONSTANTS ==================
const pageTitle = document.getElementById('pageTitle');
const pageSubtitle = document.getElementById('pageSubtitle');
const actionBanner = document.getElementById('actionBanner');

// Modal elements
const technicianModal = document.getElementById('technicianModal');
const technicianForm = document.getElementById('technicianForm');
const machineModal = document.getElementById('machineModal');
const machineForm = document.getElementById('machineForm');
const workOrderModal = document.getElementById('workOrderModal');
const workOrderForm = document.getElementById('workOrderForm');
const dateModal = document.getElementById('dateModal');
const reassignModal = document.getElementById('reassignModal');
const reassignForm = document.getElementById('reassignForm');
const chartModal = document.getElementById('chartModal');
const modalChartCanvas = document.getElementById('modalChartCanvas');
let modalChartInstance = null;
const yearModal = document.getElementById('yearModal');
const yearSelector = document.getElementById('yearSelector');

// ================== DATA ==================
let machines = JSON.parse(localStorage.getItem('machines')) || [
    { id: 'CNC-35A', name: 'CNC Lathe', status: 'Online', lastService: '2026-03-12', location: 'Pune' },
    { id: 'LAT-67D', name: 'Lathe Unit', status: 'Maintenance', lastService: '2026-02-28', location: 'Mumbai' },
    { id: 'WLD-23C', name: 'Welding Cell', status: 'Offline', lastService: '2026-01-18', location: 'Nagpur' },
    { id: 'PRS-89Q', name: 'Press Line', status: 'Online', lastService: '2026-03-22', location: 'Pune' }
];

let workOrders = JSON.parse(localStorage.getItem('workOrders')) || [
    { id: 'WO-1001', machine: 'CNC-35A', issue: 'Alignment issue', technician: 'Rohit Patil', status: 'Pending', createdDate: '2026-04-01', dueDate: '2026-04-05' },
    { id: 'WO-1002', machine: 'LAT-67D', issue: 'Oil leak', technician: 'Priya Sharma', status: 'In Progress', createdDate: '2026-04-02', dueDate: '2026-04-06' },
    { id: 'WO-1003', machine: 'WLD-23C', issue: 'Power fault', technician: 'Vikas Jain', status: 'Done', createdDate: '2026-03-30', dueDate: '2026-04-03' },
    { id: 'WO-1004', machine: 'PRS-89Q', issue: 'Sensor replacement', technician: 'Neha Deshmukh', status: 'Pending', createdDate: '2026-04-03', dueDate: '2026-04-07' }
];

let technicians = JSON.parse(localStorage.getItem('technicians')) || [
    { id: 1, name: 'Rohit Patil', phone: '+91 98765 43210', tasks: 2, status: 'Available' },
    { id: 2, name: 'Priya Sharma', phone: '+91 91234 56789', tasks: 1, status: 'Busy' },
    { id: 3, name: 'Vikas Jain', phone: '+91 99876 54321', tasks: 3, status: 'Available' },
    { id: 4, name: 'Neha Deshmukh', phone: '+91 97654 32109', tasks: 1, status: 'Busy' }
];

let editingMachine = null;
let editingTechnician = null;

const sectionData = {
    dashboard: { title: 'Dashboard', subtitle: 'Welcome back, Admin User' },
    overview: { title: 'Machine Overview', subtitle: 'Full details of all machines' },
    workorders: { title: 'Work Orders', subtitle: 'Maintenance requests / tasks' },
    assignedtasks: { title: 'Assigned Tasks', subtitle: 'Technician assigned and in-progress tasks' },
    technicians: { title: 'Technicians', subtitle: 'Technician management' },
    reports: { title: 'Reports', subtitle: 'Analytics page' },
    settings: { title: 'Settings', subtitle: 'System configuration' },
    profile: { title: 'Profile Page', subtitle: 'Name, Email, Role, Logout button' }
};

// ================== STORAGE ==================
function saveMachines() {
    localStorage.setItem('machines', JSON.stringify(machines));
}

function saveTechnicians() {
    localStorage.setItem('technicians', JSON.stringify(technicians));
}

function saveWorkOrders() {
    localStorage.setItem('workOrders', JSON.stringify(workOrders));
}

// ================== DASHBOARD COUNTS ==================
function updateDashboardCounts() {
    const onlineCount = machines.filter(m => m.status === 'Online').length;
    const maintenanceCount = machines.filter(m => m.status === 'Maintenance').length;
    const openWorkOrdersCount = workOrders.filter(order => order.status !== 'Done').length;
    const technicianVisitsCount = technicians.reduce((sum, tech) => sum + (tech.tasks || 0), 0);

    const onlineElement = document.getElementById('onlineCount');
    const maintenanceElement = document.getElementById('maintenanceCount');
    const workOrderElement = document.getElementById('openWorkOrdersCount');
    const technicianVisitsElement = document.getElementById('technicianVisitsCount');

    if (onlineElement) onlineElement.textContent = onlineCount;
    if (maintenanceElement) maintenanceElement.textContent = maintenanceCount;
    if (workOrderElement) workOrderElement.textContent = openWorkOrdersCount;
    if (technicianVisitsElement) technicianVisitsElement.textContent = technicianVisitsCount;
}

// ================== BANNER ==================
let bannerTimeout;
function showBanner(message) {
    if (!actionBanner) return;
    actionBanner.textContent = message;
    actionBanner.style.display = 'block';
    
    if (bannerTimeout) {
        clearTimeout(bannerTimeout);
    }
    bannerTimeout = setTimeout(() => {
        actionBanner.style.display = 'none';
    }, 3000);
}

// ================== SECTION NAVIGATION ==================
function showSection(sectionName) {
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });

    const target = document.getElementById(sectionName);
    if (target) target.classList.add('active');

    if (sectionData[sectionName]) {
        if (pageTitle) pageTitle.textContent = sectionData[sectionName].title;
        if (pageSubtitle) pageSubtitle.textContent = sectionData[sectionName].subtitle;
    }

    document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));
    const btn = document.querySelector(`button[data-section="${sectionName}"]`);
    if (btn && btn.closest('li')) btn.closest('li').classList.add('active');

    // Re-render tables
    if (sectionName === 'assignedtasks') {
        renderAssignedTasksTable();
    } else if (sectionName === 'technicians') {
        renderTechnicianTable();
    } else if (sectionName === 'workorders') {
        renderWorkOrderTable();
    } else if (sectionName === 'overview') {
        renderMachineTable();
    }

    showBanner(`${sectionData[sectionName] ? sectionData[sectionName].title : 'Section'} loaded.`);
}

function openAction(action) {
    if (!action) return;

    if (sectionData[action]) {
        showSection(action);
    }
}

// ================== MACHINE MODALS ==================
function openMachineModal(editData = null) {
    editingMachine = editData;
    if (editData) {
        document.getElementById('machineModalTitle').textContent = 'Edit Machine';
        document.getElementById('machineId').value = editData.id;
        document.getElementById('machineName').value = editData.name;
        document.getElementById('machineStatus').value = editData.status;
        document.getElementById('machineLastService').value = editData.lastService;
        document.getElementById('machineLocation').value = editData.location;
        document.getElementById('machineId').disabled = true;
    } else {
        document.getElementById('machineModalTitle').textContent = 'Add Machine';
        machineForm.reset();
        document.getElementById('machineId').disabled = false;
    }
    machineModal.classList.add('active');
}

function closeMachineModal() {
    machineModal.classList.remove('active');
    editingMachine = null;
}

// ================== MACHINE TABLE ==================
function renderMachineTable() {
    const tbody = document.getElementById('machineTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    machines.forEach(machine => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${machine.id}</td>
            <td>${machine.name}</td>
            <td><span class="status-chip ${machine.status.toLowerCase()}">${machine.status}</span></td>
            <td>${machine.lastService}</td>
            <td>${machine.location}</td>
            <td><button class="edit-btn" data-machine-id="${machine.id}">Edit</button></td>
        `;
        
        row.querySelector('.edit-btn').addEventListener('click', () => {
            openMachineModal({ id: machine.id, name: machine.name, status: machine.status, lastService: machine.lastService, location: machine.location });
        });
        
        tbody.appendChild(row);
    });
}

// ================== WORK ORDER TABLE ==================
function renderWorkOrderTable() {
    const tbody = document.getElementById('workOrderTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    workOrders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.machine}</td>
            <td>${order.issue}</td>
            <td>${order.technician}</td>
            <td><span class="status-chip ${order.status.toLowerCase().replace(/ /g, '-')}">${order.status}</span></td>
        `;
        tbody.appendChild(row);
    });
}

// ================== ASSIGNED TASKS TABLE ==================
function renderAssignedTasksTable() {
    const tbody = document.getElementById('assignedTasksTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    const assignedTasks = workOrders.filter(order => order.status !== 'Pending');
    
    if (assignedTasks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #999;">No assigned tasks yet</td></tr>';
        return;
    }
    
    assignedTasks.forEach(task => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${task.issue}</td>
            <td><button class="date-link" data-task-id="${task.id}" style="background: none; border: none; color: #3b82f6; cursor: pointer; text-decoration: underline;">${task.createdDate}</button></td>
            <td>${task.dueDate}</td>
            <td>${task.technician}</td>
            <td><span class="status-chip ${task.status.toLowerCase().replace(/ /g, '-')}">${task.status}</span></td>
            <td>
                <button class="action-btn" style="font-size: 0.8em; padding: 5px 10px; margin-right: 5px;" data-action="reassignTech" data-task-id="${task.id}">Reassign</button>
                <button class="action-btn" style="font-size: 0.8em; padding: 5px 10px;" data-action="markComplete" data-task-id="${task.id}">Mark Complete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ================== TECHNICIAN MODALS ==================
function openTechnicianModal(editData = null) {
    editingTechnician = editData;
    if (editData) {
        document.getElementById('modalTitle').textContent = 'Edit Technician';
        document.getElementById('techName').value = editData.name;
        document.getElementById('techPhone').value = editData.phone;
        document.getElementById('techStatus').value = editData.status || 'Available';
    } else {
        document.getElementById('modalTitle').textContent = 'Add Technician';
        technicianForm.reset();
    }
    technicianModal.classList.add('active');
}

function closeTechnicianModal() {
    technicianModal.classList.remove('active');
    editingTechnician = null;
}

// ================== TECHNICIAN TABLE ==================
function renderTechnicianTable() {
    const tbody = document.querySelector('#technicians .data-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    technicians.forEach(tech => {
        const row = document.createElement('tr');
        row.dataset.techId = tech.id;
        row.innerHTML = `
            <td>${tech.name}</td>
            <td>${tech.phone}</td>
            <td>${tech.tasks}</td>
            <td><span class="status-chip ${tech.status === 'Available' ? 'available' : 'busy'}">${tech.status}</span></td>
            <td><button class="edit-btn" data-tech-id="${tech.id}">Edit</button></td>
        `;
        
        row.querySelector('.edit-btn').addEventListener('click', () => {
            openTechnicianModal({ id: tech.id, name: tech.name, phone: tech.phone, status: tech.status });
        });
        
        tbody.appendChild(row);
    });
}

// ================== WORK ORDER MODALS ==================
function openWorkOrderModal() {
    const machineSelect = document.getElementById('workOrderMachine');
    machineSelect.innerHTML = '<option value="">Select Machine</option>';
    machines.forEach(machine => {
        const option = document.createElement('option');
        option.value = machine.id;
        option.textContent = `${machine.id} - ${machine.name}`;
        machineSelect.appendChild(option);
    });

    const technicianSelect = document.getElementById('workOrderTechnician');
    technicianSelect.innerHTML = '<option value="">Select Technician</option>';
    technicians.forEach(tech => {
        const option = document.createElement('option');
        option.value = tech.name;
        option.textContent = tech.name;
        technicianSelect.appendChild(option);
    });

    workOrderModal.classList.add('active');
}

function closeWorkOrderModal() {
    workOrderModal.classList.remove('active');
    workOrderForm.reset();
}

// ================== DATE MODALS ==================
function openDateModal(taskId) {
    const task = workOrders.find(t => t.id === taskId);
    if (task) {
        document.getElementById('createdDateDisplay').textContent = task.createdDate;
        document.getElementById('dueDateDisplay').textContent = task.dueDate;
        dateModal.classList.add('active');
    }
}

function closeDateModal() {
    dateModal.classList.remove('active');
}

// ================== REASSIGN TECHNICIAN ==================
function openReassignModal(taskId) {
    const technicianSelect = document.getElementById('reassignTechnician');
    technicianSelect.innerHTML = '<option value="">Select Technician</option>';
    technicians.forEach(tech => {
        const option = document.createElement('option');
        option.value = tech.name;
        option.textContent = `${tech.name} (${tech.status})`;
        technicianSelect.appendChild(option);
    });

    reassignForm.dataset.taskId = taskId;
    reassignModal.classList.add('active');
}

function closeReassignModal() {
    reassignModal.classList.remove('active');
    reassignForm.reset();
}

// ================== CHART MODALS ==================
function openChartModal(reportType) {
    const titleMap = {
        'monthly': 'Monthly Performance Report',
        'fault': 'Fault Analysis Report',
        'downtime': 'Downtime Analysis Report',
        'efficiency': 'Machine Efficiency Report'
    };

    document.getElementById('chartModalTitle').textContent = titleMap[reportType] || 'Report Chart';
    
    if (modalChartInstance) {
        modalChartInstance.destroy();
    }

    const ctx = modalChartCanvas.getContext('2d');
    let config = {};

    if (reportType === 'monthly') {
        config = {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Performance %',
                    data: [78, 82, 79, 85, 88, 90],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(59,130,246,0.18)',
                    fill: true,
                    tension: 0.3,
                    pointRadius: 6
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        };
    } else if (reportType === 'fault') {
        config = {
            type: 'bar',
            data: {
                labels: ['Sensor', 'Power', 'Motor', 'Network'],
                datasets: [{
                    label: 'Number of Faults',
                    data: [12, 18, 26, 9],
                    backgroundColor: ['#10b981', '#f97316', '#ef4444', '#6366f1']
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        };
    } else if (reportType === 'downtime') {
        config = {
            type: 'bar',
            data: {
                labels: ['CNC-35A', 'LAT-67D', 'WLD-23C', 'PRS-89Q'],
                datasets: [{
                    label: 'Downtime (Hours)',
                    data: [5, 12, 3, 8],
                    backgroundColor: '#f87171'
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        };
    } else if (reportType === 'efficiency') {
        config = {
            type: 'doughnut',
            data: {
                labels: ['Efficient', 'Idle', 'Maintenance'],
                datasets: [{
                    data: [72, 18, 10],
                    backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
                    borderWidth: 0
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        };
    }

    modalChartInstance = new Chart(ctx, config);
    chartModal.classList.add('active');
}

function closeChartModal() {
    chartModal.classList.remove('active');
}

// ================== YEAR SELECTOR ==================
if (yearSelector) {
    yearSelector.addEventListener('click', () => {
        yearModal.classList.add('active');
    });
}

document.getElementById('yearCloseBtn')?.addEventListener('click', () => {
    yearModal.classList.remove('active');
});

document.getElementById('applyYearBtn')?.addEventListener('click', () => {
    const year = document.getElementById('selectedYear').value;
    showBanner(`📅 Dashboard filtered for year ${year}`);
    yearModal.classList.remove('active');
});

// ================== EVENT HANDLERS ==================
document.addEventListener('DOMContentLoaded', () => {
    // Sidebar menu clicks
    document.querySelectorAll('.sidebar button.menu-button').forEach(button => {
        button.addEventListener('click', () => {
            const section = button.dataset.section;
            openAction(section);
        });
    });

    // Sidebar menu clicks
document.querySelectorAll('.sidebar button.menu-button').forEach(button => {
    button.addEventListener('click', () => {
        const section = button.dataset.section;
        openAction(section);
    });
});


// 🔥 REPORT BUTTON FIX
document.querySelectorAll('.report-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const report = btn.dataset.report;
        openChartModal(report);
    });
});

document.getElementById('chartCloseBtn').addEventListener('click', closeChartModal);
    // Date link handler
    document.addEventListener('click', (event) => {
        if (event.target.classList.contains('date-link')) {
            const taskId = event.target.dataset.taskId;
            openDateModal(taskId);
        }
    });

    // Assigned Tasks table buttons
    document.body.addEventListener('click', (event) => {
        const taskButton = event.target.closest('#assignedTasksTableBody button[data-action]');
        if (!taskButton) return;

        const action = taskButton.dataset.action;
        const taskId = taskButton.dataset.taskId;

        if (action === 'reassignTech') {
            openReassignModal(taskId);
        } else if (action === 'markComplete') {
            const task = workOrders.find(t => t.id === taskId);
            if (task) {
                task.status = 'Done';
                const tech = technicians.find(t => t.name === task.technician);
                if (tech && tech.tasks > 0) {
                    tech.tasks -= 1;
                    tech.status = tech.tasks > 0 ? 'Busy' : 'Available';
                    saveTechnicians();
                }
                saveWorkOrders();
                renderWorkOrderTable();
                renderAssignedTasksTable();
                renderTechnicianTable();
                updateDashboardCounts();
                showBanner(`✅ Task "${taskId}" marked as completed!`);
            }
        }
    });

    // Machine modal close buttons
    document.getElementById('machineCloseBtn').addEventListener('click', closeMachineModal);
    document.getElementById('machineCancelBtn').addEventListener('click', closeMachineModal);

    // Machine form submit
    machineForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('machineId').value;
        const name = document.getElementById('machineName').value;
        const status = document.getElementById('machineStatus').value;
        const lastService = document.getElementById('machineLastService').value;
        const location = document.getElementById('machineLocation').value;
        
        if (editingMachine && editingMachine.id) {
            const machine = machines.find(m => m.id === editingMachine.id);
            if (machine) {
                machine.name = name;
                machine.status = status;
                machine.lastService = lastService;
                machine.location = location;
            }
            showBanner(`✅ Machine "${name}" updated!`);
        } else {
            machines.push({ id, name, status, lastService, location });
            showBanner(`✅ Machine "${name}" added!`);
        }
        
        saveMachines();
        renderMachineTable();
        updateDashboardCounts();
        closeMachineModal();
    });

    // Technician modal close
    document.querySelector('.close-btn').addEventListener('click', closeTechnicianModal);
    document.getElementById('cancelBtn').addEventListener('click', closeTechnicianModal);

    // Technician form submit
    technicianForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('techName').value;
        const phone = document.getElementById('techPhone').value;
        const status = document.getElementById('techStatus').value;
        
        if (editingTechnician && editingTechnician.id) {
            const tech = technicians.find(t => t.id === editingTechnician.id);
            if (tech) {
                tech.name = name;
                tech.phone = phone;
                tech.status = status;
            }
            showBanner(`✅ Technician "${name}" updated!`);
        } else {
            const newId = Math.max(...technicians.map(t => t.id || 0)) + 1;
            technicians.push({ id: newId, name, phone, tasks: 0, status });
            showBanner(`✅ Technician "${name}" added!`);
        }
        
        saveTechnicians();
        renderTechnicianTable();
        renderAssignedTasksTable();
        updateDashboardCounts();
        closeTechnicianModal();
    });

    // Work Order modal
    document.querySelector('#workOrderModal .close-btn').addEventListener('click', closeWorkOrderModal);
    document.getElementById('workOrderCancelBtn').addEventListener('click', closeWorkOrderModal);

    // Work Order form submit
    workOrderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const machineId = document.getElementById('workOrderMachine').value;
        const issue = document.getElementById('workOrderIssue').value;
        const technician = document.getElementById('workOrderTechnician').value;
        
        if (!machineId || !issue || !technician) {
            showBanner('❌ Please fill all fields');
            return;
        }

        const newId = 'WO-' + (parseInt(workOrders[workOrders.length - 1]?.id.split('-')[1] || 1000) + 1);
        const today = new Date().toISOString().split('T')[0];
        const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        workOrders.push({
            id: newId,
            machine: machineId,
            issue,
            technician,
            status: 'Pending',
            createdDate: today,
            dueDate
        });

        saveWorkOrders();
        renderWorkOrderTable();
        renderAssignedTasksTable();
        updateDashboardCounts();
        showBanner(`✅ Work Order "${newId}" created!`);
        closeWorkOrderModal();
    });

    // Date modal close
    document.querySelector('#dateModal .close-btn').addEventListener('click', closeDateModal);

    // Reassign modal close
    document.querySelector('#reassignModal .close-btn').addEventListener('click', closeReassignModal);
    document.getElementById('reassignCancelBtn').addEventListener('click', closeReassignModal);

    // Reassign form submit
    reassignForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const taskId = reassignForm.dataset.taskId;
        const newTechnician = document.getElementById('reassignTechnician').value;

        const task = workOrders.find(t => t.id === taskId);
        if (task && newTechnician) {
            const oldTechnician = task.technician;
            
            const oldTech = technicians.find(t => t.name === oldTechnician);
            if (oldTech && oldTech.tasks > 0) {
                oldTech.tasks -= 1;
                oldTech.status = oldTech.tasks > 0 ? 'Busy' : 'Available';
            }

            const newTech = technicians.find(t => t.name === newTechnician);
            if (newTech) {
                newTech.tasks += 1;
                newTech.status = 'Busy';
            }

            task.technician = newTechnician;

            saveTechnicians();
            saveWorkOrders();
            renderWorkOrderTable();
            renderAssignedTasksTable();
            renderTechnicianTable();
            updateDashboardCounts();
            showBanner(`✅ Task "${taskId}" reassigned to ${newTechnician}!`);
            closeReassignModal();
        }
    });

    // Modal backdrop click
    window.addEventListener('click', (event) => {
        if (event.target === technicianModal) closeTechnicianModal();
        if (event.target === machineModal) closeMachineModal();
        if (event.target === workOrderModal) closeWorkOrderModal();
        if (event.target === dateModal) closeDateModal();
        if (event.target === reassignModal) closeReassignModal();
        if (event.target === chartModal) closeChartModal();
        if (event.target === yearModal) yearModal.classList.remove('active');
    });

    // Page action buttons
    document.querySelectorAll('.page-content [data-action]:not(.setting-panel button)').forEach(element => {
        element.addEventListener('click', event => {
            const action = event.currentTarget.dataset.action;
            if (action === 'addMachine') {
                openMachineModal();
            } else if (action === 'addTechnician') {
                openTechnicianModal();
            } else if (action === 'createWorkOrder') {
                openWorkOrderModal();
            } else if (sectionData[action]) {
                showSection(action);
            }
        });
    });

    // Settings panel buttons
    document.querySelectorAll('.setting-panel button').forEach(button => {
        button.addEventListener('click', () => {
            const action = button.dataset.action;
            if (action === 'profile') {
                showSection('profile');
            } else if (action === 'logout') {
                showBanner('🚪 Logging out...');
                setTimeout(() => {
                    showBanner('Logged out successfully.');
                }, 1000);
            }
        });
    });

    // Initialize page
    renderMachineTable();
    renderWorkOrderTable();
    renderTechnicianTable();
    renderAssignedTasksTable();
    updateDashboardCounts();
    showSection('dashboard');
    showBanner('Ready. Click anywhere on the dashboard to explore.');

    // Initialize charts
    initializeCharts();
});

// ================== CHARTS ==================
function initializeCharts() {
    const machineChartEl = document.getElementById('machineChart');
    if (machineChartEl) {
        new Chart(machineChartEl, {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [70, 20, 10],
                    backgroundColor: ['#34d399', '#f87171', '#94a3b8'],
                    borderWidth: 0
                }]
            },
            options: {
                cutout: '70%',
                plugins: { legend: { display: false } }
            }
        });
    }

    const lineChartEl = document.getElementById('lineChart');
    if (lineChartEl) {
        new Chart(lineChartEl, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
                datasets: [{
                    label: 'Total Downtime',
                    data: [10, 20, 15, 25, 30],
                    borderColor: '#60a5fa',
                    backgroundColor: 'rgba(96,165,250,0.2)',
                    fill: true,
                    tension: 0.35,
                    pointRadius: 3
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } }
            }
        });
    }

    const barChartEl = document.getElementById('barChart');
    if (barChartEl) {
        new Chart(barChartEl, {
            type: 'bar',
            data: {
                labels: ['Sensor', 'Power', 'Motor'],
                datasets: [{
                    label: 'Fault Reports',
                    data: [15, 25, 35],
                    backgroundColor: ['#34d399', '#f87171', '#3b82f6']
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });
    }

    const reportPerformanceChartEl = document.getElementById('reportPerformanceChart');
    if (reportPerformanceChartEl) {
        new Chart(reportPerformanceChartEl, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Performance',
                    data: [78, 82, 79, 85, 88, 90],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(59,130,246,0.18)',
                    fill: true,
                    tension: 0.3,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } }
            }
        });
    }

    const reportFaultChartEl = document.getElementById('reportFaultChart');
    if (reportFaultChartEl) {
        new Chart(reportFaultChartEl, {
            type: 'bar',
            data: {
                labels: ['Sensor', 'Power', 'Motor', 'Network'],
                datasets: [{
                    label: 'Faults',
                    data: [12, 18, 26, 9],
                    backgroundColor: ['#10b981', '#f97316', '#ef4444', '#6366f1']
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });
    }

    const reportEfficiencyChartEl = document.getElementById('reportEfficiencyChart');
    if (reportEfficiencyChartEl) {
        new Chart(reportEfficiencyChartEl, {
            type: 'doughnut',
            data: {
                labels: ['Efficient', 'Idle', 'Maintenance'],
                datasets: [{
                    data: [72, 18, 10],
                    backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }
}

// ✅ LOGOUT BUTTON CLICK
document.getElementById("logoutBtn").addEventListener("click", function () {

    // clear saved login
    localStorage.removeItem("username");
    localStorage.removeItem("userRole");

    // redirect to login page
    window.location.href = "/login.html";
});

