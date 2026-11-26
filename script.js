
// ======================================
// BLOOMLY - DAILY PLANNER
// ======================================

// Elements
const loginScreen = document.getElementById("loginScreen");
const app = document.getElementById("app");
const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const welcomeName = document.getElementById("welcomeName");

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");
const editTaskId = document.getElementById("editTaskId");

const taskList = document.getElementById("taskList");
const submitTaskBtn = document.getElementById("submitTaskBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formHeading = document.getElementById("formHeading");

const themeToggle = document.getElementById("themeToggle");
const logoutBtn = document.getElementById("logoutBtn");

let currentUser = "";
let tasks = [];
let currentFilter = "all";

// ======================================
// LOGIN SYSTEM
// ======================================

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (username.length < 2 || password.length < 4) {
        alert("Please enter a name and a password of at least 4 characters.");
        return;
    }

    const accountKey = "bloomly_account_" + username.toLowerCase();
    const savedAccount = localStorage.getItem(accountKey);

    if (!savedAccount) {
        const account = {
            username: username,
            password: password
        };

        localStorage.setItem(accountKey, JSON.stringify(account));
        alert("Your Bloomly account has been created!");
    } else {
        const account = JSON.parse(savedAccount);

        if (account.password !== password) {
            alert("Incorrect password. Please try again.");
            return;
        }
    }

    currentUser = username;
    sessionStorage.setItem("bloomly_user", username);

    openApp();
});

function openApp() {
    loginScreen.style.display = "none";
    app.style.display = "block";

    welcomeName.textContent = currentUser;

    loadTasks();
    renderTasks();
    updateDashboard();
    renderWeeklyOverview();
    applySavedTheme();
}

function logout() {
    sessionStorage.removeItem("bloomly_user");

    currentUser = "";
    tasks = [];

    app.style.display = "none";
    loginScreen.style.display = "flex";

    loginForm.reset();
}

logoutBtn.addEventListener("click", logout);

// Check existing session
const savedUser = sessionStorage.getItem("bloomly_user");

if (savedUser) {
    currentUser = savedUser;
    openApp();
}

// ======================================
// TASK STORAGE
// ======================================

function getStorageKey() {
    return "bloomly_tasks_" + currentUser.toLowerCase();
}

function loadTasks() {
    const savedTasks = localStorage.getItem(getStorageKey());

    tasks = savedTasks ? JSON.parse(savedTasks) : [];
}

function saveTasks() {
    localStorage.setItem(getStorageKey(), JSON.stringify(tasks));
}

// ======================================
// ADD AND EDIT TASKS
// ======================================

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        alert("Please enter a task name.");
        return;
    }

    const editingId = editTaskId.value;

    if (editingId) {
        const task = tasks.find(item => item.id === editingId);

        if (task) {
            task.title = title;
            task.category = taskCategory.value;
            task.date = taskDate.value;
            task.priority = taskPriority.value;
        }

        resetTaskForm();
    } else {
        const newTask = {
            id: Date.now().toString(),
            title: title,
            category: taskCategory.value,
            date: taskDate.value,
            priority: taskPriority.value,
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };

        tasks.push(newTask);
        taskForm.reset();
    }

    saveTasks();
    renderTasks();
    updateDashboard();
    renderWeeklyOverview();
});

function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    editTaskId.value = task.id;
    taskTitle.value = task.title;
    taskCategory.value = task.category;
    taskDate.value = task.date || "";
    taskPriority.value = task.priority;

    formHeading.textContent = "Edit Your Task ✿";
    submitTaskBtn.textContent = "Save Changes";
    cancelEditBtn.style.display = "inline-block";

    document.getElementById("tasks").scrollIntoView({
        behavior: "smooth"
    });

    taskTitle.focus();
}

function resetTaskForm() {
    taskForm.reset();
    editTaskId.value = "";
    formHeading.textContent = "Add a New Task ✿";
    submitTaskBtn.textContent = "＋ Add Task";
    cancelEditBtn.style.display = "none";
}

cancelEditBtn.addEventListener("click", resetTaskForm);

// ======================================
// COMPLETE TASK
// ======================================

function toggleTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    task.completed = !task.completed;

    if (task.completed) {
        task.completedAt = new Date().toISOString();
    } else {
        task.completedAt = null;
    }

    saveTasks();
    renderTasks();
    updateDashboard();
    renderWeeklyOverview();
}

// ======================================
// DELETE TASK
// ======================================

function deleteTask(id) {
    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    tasks = tasks.filter(item => item.id !== id);

    saveTasks();
    renderTasks();
    updateDashboard();
    renderWeeklyOverview();
}

// ======================================
// DISPLAY TASKS
// ======================================

function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <span>🌱</span>
                <h3>Your garden is waiting!</h3>
                <p>No tasks found. Add a new task to get started.</p>
            </div>
        `;
        return;
    }

    filteredTasks.forEach(task => {
        const taskElement = document.createElement("div");

        taskElement.className = "task-item";

        if (task.completed) {
            taskElement.classList.add("completed");
        }

        let priorityClass = "";

        if (task.priority === "Urgent") {
            priorityClass = "urgent";
        } else if (task.priority === "Important") {
            priorityClass = "important";
        }

        const safeTitle = escapeHTML(task.title);

        taskElement.innerHTML = `
            <input
                type="checkbox"
                class="task-check"
                ${task.completed ? "checked" : ""}
                aria-label="Mark task completed"
            >

            <div class="task-info">
                <h4>${safeTitle}</h4>
                <p>
                    ${escapeHTML(task.category)}
                    ${task.date ? " • " + escapeHTML(task.date) : ""}
                </p>
                <span class="priority ${priorityClass}">
                    ${escapeHTML(task.priority)}
                </span>
            </div>

            <div class="task-actions">
                <button class="edit-btn" type="button">✏️ Edit</button>
                <button class="delete-btn" type="button">🗑 Delete</button>
            </div>
        `;

        const checkbox = taskElement.querySelector(".task-check");
        const editButton = taskElement.querySelector(".edit-btn");
        const deleteButton = taskElement.querySelector(".delete-btn");

        checkbox.addEventListener("change", () => toggleTask(task.id));
        editButton.addEventListener("click", () => editTask(task.id));
        deleteButton.addEventListener("click", () => deleteTask(task.id));

        taskList.appendChild(taskElement);
    });
}

// Basic HTML escaping for user-entered task names
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// ======================================
// FILTER TASKS
// ======================================

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(button => {
    button.addEventListener("click", function () {
        filterButtons.forEach(btn => btn.classList.remove("active"));

        this.classList.add("active");
        currentFilter = this.dataset.filter;

        renderTasks();
    });
});

// ======================================
// DASHBOARD STATISTICS
// ======================================

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("progressPercent").textContent = percentage + "%";
    document.getElementById("progressLabel").textContent = percentage + "%";

    document.getElementById("progressBar").style.width = percentage + "%";
}

// ======================================
// CLEAR COMPLETED TASKS
// ======================================

document.getElementById("clearCompletedBtn").addEventListener("click", function () {
    const completedCount = tasks.filter(task => task.completed).length;

    if (completedCount === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmed = confirm("Delete all completed tasks?");

    if (!confirmed) return;

    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();
    updateDashboard();
    renderWeeklyOverview();
});

// ======================================
// QUICK ACTIONS
// ======================================

document.getElementById("quickAddBtn").addEventListener("click", function () {
    document.getElementById("tasks").scrollIntoView({
        behavior: "smooth"
    });

    taskTitle.focus();
});

document.getElementById("showAllBtn").addEventListener("click", function () {
    currentFilter = "all";

    filterButtons.forEach(button => {
        button.classList.toggle("active", button.dataset.filter === "all");
    });

    renderTasks();

    document.getElementById("tasks").scrollIntoView({
        behavior: "smooth"
    });
});

// ======================================
// WEEKLY OVERVIEW
// ======================================

function renderWeeklyOverview() {
    const weeklyGrid = document.getElementById("weeklyGrid");

    weeklyGrid.innerHTML = "";

    const today = new Date();

    const startOfWeek = new Date(today);
    const dayNumber = (today.getDay() + 6) % 7;

    startOfWeek.setDate(today.getDate() - dayNumber);
    startOfWeek.setHours(0, 0, 0, 0);

    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    for (let i = 0; i < 7; i++) {
        const currentDate = new Date(startOfWeek);

        currentDate.setDate(startOfWeek.getDate() + i);

        const dateKey = getDateKey(currentDate);

        const completedCount = tasks.filter(task => {
            if (!task.completed || !task.completedAt) {
                return false;
            }

            const completedDate = new Date(task.completedAt);
            return getDateKey(completedDate) === dateKey;
        }).length;

        const dayCard = document.createElement("div");
        dayCard.className = "week-day";

        dayCard.innerHTML = `
            <span>${dayNames[i]}</span>
            <h3>${completedCount}</h3>
            <p>Tasks done 🌱</p>
        `;

        weeklyGrid.appendChild(dayCard);
    }
}

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// ======================================
// DARK / LIGHT THEME
// ======================================

function applySavedTheme() {
    const savedTheme = localStorage.getItem("bloomly_theme");

    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
        themeToggle.textContent = "🌙 Dark Mode";
    } else {
        document.body.classList.remove("light-mode");
        themeToggle.textContent = "☀️ Light Mode";
    }
}

themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("light-mode");

    const isLight = document.body.classList.contains("light-mode");

    localStorage.setItem("bloomly_theme", isLight ? "light" : "dark");

    themeToggle.textContent = isLight
        ? "🌙 Dark Mode"
        : "☀️ Light Mode";
});

// ======================================
// NAVIGATION ACTIVE LINKS
// ======================================

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");
    });
});

// ======================================
// MOTIVATIONAL QUOTES
// ======================================

const quotes = [
    "Small steps every day lead to big changes.",
    "You are growing, even on the quiet days.",
    "Make time for what makes you bloom.",
    "Progress is better than perfection.",
    "A fresh day brings a fresh opportunity.",
    "Believe in your little steps."
];

let quoteIndex = 0;

function changeQuote() {
    quoteIndex = (quoteIndex + 1) % quotes.length;

    document.getElementById("quoteText").textContent =
        '"' + quotes[quoteIndex] + '"';
}

document.getElementById("quoteText").addEventListener("click", changeQuote);

// ======================================
// END OF BLOOMLY
// ======================================
