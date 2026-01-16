// --- INITIALIZATION & ROUTING ---
console.log("TaskMaster Script Loaded");

// --- DATABASE LOGIC ---
let tasks = JSON.parse(localStorage.getItem('myTasks')) || [
    { name: "Buy groceries for the week", priority: "Low", time: "18:00", warned: false, completed: false },
    { name: "Finish the login page design", priority: "High", time: "14:30", warned: false, completed: false },
    { name: "Client meeting", priority: "Medium", time: "10:00", warned: false, completed: false }
];

// Initialize Modal only if the element exists (Dashboard only)
let taskModalEl = document.getElementById('taskModal');
let taskModal = taskModalEl ? new bootstrap.Modal(taskModalEl) : null;

window.onload = () => { 
    // Only try to render if the taskList exists (Dashboard only)
    if (document.getElementById('taskList')) {
        renderTasks(); 
    }
};

function saveToLocalStorage() {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
}

// --- ALARM ENGINE ---
function checkDeadlines() {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ":" + 
                        now.getMinutes().toString().padStart(2, '0');

    tasks.forEach((task, index) => {
        if (task.time === currentTime && !task.warned && !task.completed) {
            if (document.getElementById('liveToast')) {
                showToast(`⏰ ALARM: "${task.name}" is due now!`, "bg-danger");
                let audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
                audio.play();
            }
            task.warned = true;
            saveToLocalStorage(); 
        }
    });
}
setInterval(checkDeadlines, 5000);

// --- UI FUNCTIONS ---
function showToast(message, colorClass) {
    const toastEl = document.getElementById('liveToast');
    const toastMsg = document.getElementById('toastMessage');
    if (!toastEl || !toastMsg) return;

    toastEl.className = `toast align-items-center text-white border-0 ${colorClass}`;
    toastMsg.innerText = message;
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}

function renderTasks() {
    let list = document.getElementById('taskList');
    let count = document.getElementById('taskCount');
    if (!list) return;

    if (count) count.innerText = tasks.filter(t => !t.completed).length;
    list.innerHTML = "";
    
    tasks.forEach((task, index) => {
        list.innerHTML += `
            <div class="task-card ${task.completed ? 'completed' : ''} d-flex justify-content-between align-items-center">
                <div class="d-flex align-items-center">
                    <input type="checkbox" class="form-check-input me-3" ${task.completed ? 'checked' : ''} onchange="toggleComplete(${index})">
                    <div>
                        <div class="fw-bold fs-5">${task.name}</div>
                        <div class="d-flex align-items-center mt-1">
                            <span class="badge ${getPriorityClass(task.priority)} me-2">${task.priority}</span>
                            <span class="time-badge"><i class="bi bi-clock me-1"></i> Due: ${task.time}</span>
                        </div>
                    </div>
                </div>
                <div>
                    <button class="btn btn-sm btn-outline-primary" onclick="editTask(${index})"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${index})"><i class="bi bi-trash"></i></button>
                </div>
            </div>`;
    });
    saveToLocalStorage();
}

// --- TASK LOGIC ---
function openAddModal() {
    document.getElementById('modalTitle').innerText = "Add New Task";
    document.getElementById('editIndex').value = "-1";
    document.getElementById('taskInput').value = "";
    document.getElementById('timeInput').value = "";
    if (taskModal) taskModal.show();
}

function saveTask() {
    let name = document.getElementById('taskInput').value;
    let priority = document.getElementById('priorityInput').value;
    let time = document.getElementById('timeInput').value;
    let editIndex = document.getElementById('editIndex').value;

    if (!name || !time) return showToast("Name and Time required!", "bg-danger");

    if (editIndex === "-1") {
        tasks.push({ name, priority, time, warned: false, completed: false });
        showToast("New task created", "bg-success");
    } else {
        tasks[editIndex] = { ...tasks[editIndex], name, priority, time, warned: false }; 
        showToast("Task updated", "bg-info");
    }
    
    if (taskModal) taskModal.hide();
    renderTasks();
}

function toggleComplete(index) {
    tasks[index].completed = !tasks[index].completed;
    if(tasks[index].completed) showToast("Task Completed!", "bg-success");
    renderTasks();
}

function deleteTask(index) {
    if(confirm("Are you sure you want to delete this task?")) {
        tasks.splice(index, 1);
        renderTasks();
        showToast("Task removed", "bg-warning text-dark");
    }
}

function editTask(index) {
    document.getElementById('modalTitle').innerText = "Edit Task";
    document.getElementById('editIndex').value = index;
    document.getElementById('taskInput').value = tasks[index].name;
    document.getElementById('priorityInput').value = tasks[index].priority;
    document.getElementById('timeInput').value = tasks[index].time;
    if (taskModal) taskModal.show();
}

function getPriorityClass(p) {
    if(p === "High") return "bg-danger";
    if(p === "Medium") return "bg-warning text-dark";
    return "bg-info text-dark";
}

function logout() {
    if(confirm("Exit TaskMaster?")) {
        window.location.href = "index.html"; 
    }
}