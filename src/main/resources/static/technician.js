// ================== DATA MANAGEMENT ==================
let machines = JSON.parse(localStorage.getItem('machines')) || [];
let workOrders = JSON.parse(localStorage.getItem('workOrders')) || [];
const currentTechName = localStorage.getItem('username') || 'Technician';

// Update profile name
document.querySelector('.profile h4').textContent = currentTechName;
document.querySelector('.topbar p').textContent = `Welcome back, ${currentTechName}`;

// ================== SECTION SWITCHING ==================
function showSection(sectionId) {
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');

    document.querySelectorAll('.sidebar li').forEach(li => {
        li.classList.remove('active');
        if (li.querySelector('button').dataset.section === sectionId) {
            li.classList.add('active');
        }
    });
}

// ================== RENDERING ==================
function renderTasks() {
    const tableBody = document.getElementById('taskTableBody');
    
    let myTasks = [];
    if (currentTechName.toLowerCase() === 'admin') {
        myTasks = workOrders;
    } else {
        myTasks = workOrders.filter(wo => wo.technician === currentTechName);
    }
    
    tableBody.innerHTML = '';
    
    if (myTasks.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 20px; color: #64748b;">No tasks assigned to you.</td></tr>';
    }

    myTasks.forEach(task => {
        const tr = document.createElement('tr');
        const statusClass = task.status.toLowerCase().replace(' ', '-');
        
        let actionBtn = '';
        if (task.status === 'Pending') {
            actionBtn = `<button class="tech-action-btn" onclick="updateTaskStatus('${task.id}', 'In Progress')">Start Task</button>`;
        } else if (task.status === 'In Progress') {
            actionBtn = `<button class="tech-action-btn complete" onclick="updateTaskStatus('${task.id}', 'Done')">Complete</button>`;
        } else {
            actionBtn = `<span style="color:#22c55e; font-weight:bold;">✅ Finished</span>`;
        }

        tr.innerHTML = `
            <td><strong>${task.machine}</strong></td>
            <td>${task.issue}</td>
            <td><span class="status-badge ${statusClass}">${task.status}</span></td>
            <td>${actionBtn}</td>
        `;
        tableBody.appendChild(tr);
    });

    // Update Stats
    document.getElementById('totalAssigned').textContent = myTasks.filter(t => t.status !== 'Done').length;
    document.getElementById('totalCompleted').textContent = myTasks.filter(t => t.status === 'Done').length;
    document.getElementById('totalMachines').textContent = new Set(myTasks.map(t => t.machine)).size;
}

function renderMachines() {
    const machineList = document.getElementById('machineList');
    if (!machineList) return;
    machineList.innerHTML = '';
    
    machines.forEach(m => {
        const div = document.createElement('div');
        div.className = 'machine';
        const statusClass = m.status.toLowerCase() === 'maintenance' ? 'maint' : m.status.toLowerCase();
        
        div.innerHTML = `
            <strong>${m.id} - ${m.name}</strong>
            <span class="${statusClass}">${m.status}</span>
        `;
        machineList.appendChild(div);
    });
}

// ================== ACTIONS ==================
function updateTaskStatus(taskId, newStatus) {
    workOrders = workOrders.map(wo => {
        if (wo.id === taskId) {
            return { ...wo, status: newStatus };
        }
        return wo;
    });
    localStorage.setItem('workOrders', JSON.stringify(workOrders));
    renderTasks();
    alert(`Task status updated to ${newStatus}`);
}

// ================== PASSWORD CHANGE ==================
const passwordModal = document.getElementById('passwordModal');
const openPasswordBtn = document.getElementById('openPasswordBtn');
const closePassword = document.getElementById('closePassword');
const passwordForm = document.getElementById('passwordForm');

if (openPasswordBtn) {
    openPasswordBtn.onclick = () => passwordModal.style.display = 'block';
}
if (closePassword) {
    closePassword.onclick = () => passwordModal.style.display = 'none';
}

window.onclick = (event) => {
    if (event.target == passwordModal) passwordModal.style.display = 'none';
}

if (passwordForm) {
    passwordForm.onsubmit = (e) => {
        e.preventDefault();
        const newPass = document.getElementById('newPass').value;
        const confirmPass = document.getElementById('confirmPass').value;

        if (newPass !== confirmPass) {
            alert("Passwords do not match!");
            return;
        }

        alert("Password updated successfully!");
        passwordModal.style.display = 'none';
        passwordForm.reset();
    };
}

// ================== EVENTS ==================
document.querySelectorAll('.menu-button, .detail-button').forEach(btn => {
    btn.addEventListener('click', () => {
        const section = btn.dataset.section || btn.dataset.action;
        if (section) showSection(section);
    });
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    window.location.href = 'login.html';
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderTasks();
    renderMachines();
});
