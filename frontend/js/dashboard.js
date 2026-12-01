
import { apiRequest } from "./api.js";

// ==========================================
// DOM ELEMENTS
// ==========================================

const taskList = document.getElementById("taskList");
const taskModal = document.getElementById("taskModal");
const createBtn = document.querySelector(".create-btn");
const closeBtn = document.querySelector(".close-modal");
const cancelBtn = document.querySelector(".cancel-btn");
const taskForm = document.getElementById("taskForm");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");

// Sidebar elements
const navLinks = document.querySelectorAll(".nav-link");

const statsSection = document.getElementById("statsSection");
const taskSection = document.getElementById("taskSection");
const settingsSection = document.getElementById("settingsSection");

const pageTitle = document.getElementById("pageTitle");
const pageDescription = document.getElementById("pageDescription");

// Settings elements
const deleteAccountBtn = document.getElementById("deleteAccountBtn");
const logoutBtn = document.getElementById("logoutBtn");
// Track current state
let editingTaskId = null;
let currentTaskStatus = false;
let currentView = "overview";


// ==========================================
// SIDEBAR NAVIGATION
// ==========================================

const viewDetails = {
    overview: {
        title: "Overview",
        description: "Manage your day, one task at a time."
    },
    tasks: {
        title: "My Tasks",
        description: "All your tasks in one place."
    },
    completed: {
        title: "Completed",
        description: "Look at everything you've accomplished."
    },
    settings: {
        title: "Settings",
        description: "Manage your preferences."
    }
};

function switchView(view) {

    currentView = view;

    // Update active sidebar item
    navLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.view === view);
    });

    // Update page heading
    pageTitle.textContent = viewDetails[view].title;
    pageDescription.textContent = viewDetails[view].description;

    // Show and hide sections
    statsSection.hidden = view !== "overview";
    taskSection.hidden = view === "settings";
    settingsSection.hidden = view !== "settings";

    // Update task section heading
    if (view !== "settings") {
        const heading = taskSection.querySelector(".section-header h2");

        heading.textContent =
            view === "overview" ? "Pending Tasks" :
            view === "completed" ? "Completed Tasks" :
            "All Tasks";
    }

    // Hide create button in settings
    createBtn.hidden = view === "settings";

    // Reload tasks when necessary
    if (view !== "settings") {
        loadDashboard();
    }
}

navLinks.forEach(link => {

    link.addEventListener("click", event => {
        event.preventDefault();
        switchView(link.dataset.view);
    });

});


// ==========================================
// LOAD DASHBOARD
// ==========================================

async function loadDashboard() {

    try {

        // Verify authenticated user
        const user = await apiRequest("/user/is_auth");

        document.getElementById("userAvatar").textContent =
            user.name.charAt(0).toUpperCase();

        // Fetch all tasks
        const response = await apiRequest("/tasks/all_tasks");
        const tasks = response.data;

        // Update statistics
        const completed = tasks.filter(task => task.is_completed).length;
        const pending = tasks.length - completed;

        document.getElementById("totalTasks").textContent = tasks.length;
        document.getElementById("completedTasks").textContent = completed;
        document.getElementById("pendingTasks").textContent = pending;

        // Filter tasks according to current view
        let filteredTasks = tasks;

        if (currentView === "overview") {
            filteredTasks = tasks.filter(task => !task.is_completed);
        }

        else if (currentView === "completed") {
            filteredTasks = tasks.filter(task => task.is_completed);
        }

        // Clear previous task cards
        taskList.innerHTML = "";

        // Handle empty task list
        if (filteredTasks.length === 0) {

            taskList.textContent =
                currentView === "completed"
                    ? "No completed tasks yet."
                    : currentView === "overview"
                        ? "No pending tasks. You're all caught up!"
                        : "No tasks yet. Create your first task!";

            return;
        }

        // Render filtered tasks
        filteredTasks.forEach(task => {

            const card = document.createElement("div");
            card.className = "task-card";

            // Task information
            const info = document.createElement("div");
            info.className = "task-info";

            const title = document.createElement("h3");
            title.textContent = task.title;

            const description = document.createElement("p");
            description.textContent = task.description || "No description";

            if (task.is_completed) {
                title.style.textDecoration = "line-through";
                card.style.opacity = "0.6";
            }

            info.append(title, description);

            // Task actions
            const actions = document.createElement("div");
            actions.className = "task-actions";

            // Edit button
            const editBtn = document.createElement("button");
            editBtn.className = "edit-btn";
            editBtn.type = "button";
            editBtn.textContent = "✎";

            editBtn.addEventListener("click", () => editTask(task));

            // Complete button
            const completeBtn = document.createElement("button");
            completeBtn.className = "complete-btn";
            completeBtn.type = "button";
            completeBtn.textContent = task.is_completed ? "↩" : "✓";

            completeBtn.addEventListener("click", () => toggleComplete(task));

            // Delete button
            const deleteBtn = document.createElement("button");
            deleteBtn.className = "delete-btn";
            deleteBtn.type = "button";
            deleteBtn.textContent = "×";

            deleteBtn.addEventListener("click", () => deleteTask(task));

            // Append everything
            actions.append(editBtn, completeBtn, deleteBtn);
            card.append(info, actions);

            taskList.appendChild(card);

        });

    } catch (error) {

        alert(error.message);

        localStorage.removeItem("token");
        window.location.href = "login.html";
    }
}


// ==========================================
// OPEN MODAL FOR CREATE
// ==========================================

createBtn.addEventListener("click", () => {

    editingTaskId = null;
    currentTaskStatus = false;

    taskForm.reset();

    document.querySelector(".modal-header h2").textContent = "Create a Task";
    document.querySelector(".submit-btn").textContent = "Create Task";

    taskModal.hidden = false;
});


// ==========================================
// OPEN MODAL FOR EDIT
// ==========================================

function editTask(task) {

    editingTaskId = task.id;
    currentTaskStatus = task.is_completed;

    taskTitle.value = task.title;
    taskDescription.value = task.description || "";

    document.querySelector(".modal-header h2").textContent = "Edit Task";
    document.querySelector(".submit-btn").textContent = "Save Changes";

    taskModal.hidden = false;
}


// ==========================================
// CLOSE MODAL
// ==========================================

function closeModal() {

    taskModal.hidden = true;

    taskForm.reset();

    editingTaskId = null;
    currentTaskStatus = false;

    document.querySelector(".modal-header h2").textContent = "Create a Task";
    document.querySelector(".submit-btn").textContent = "Create Task";
}

closeBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);


// ==========================================
// CREATE OR UPDATE TASK
// ==========================================

taskForm.addEventListener("submit", async event => {

    event.preventDefault();

    const taskData = {
        title: taskTitle.value,
        description: taskDescription.value,
        is_completed: currentTaskStatus
    };

    try {

        if (editingTaskId !== null) {

            // Update existing task
            await apiRequest(`/tasks/update_task/${editingTaskId}`, {
                method: "PUT",
                body: JSON.stringify(taskData)
            });

            alert("Task updated successfully!");

        } else {

            // Create new task
            await apiRequest("/tasks/create", {
                method: "POST",
                body: JSON.stringify({
                    ...taskData,
                    is_completed: false
                })
            });

            alert("Task created successfully!");
        }

        closeModal();
        await loadDashboard();

    } catch (error) {
        alert(error.message);
    }
});


// ==========================================
// COMPLETE / UNCOMPLETE TASK
// ==========================================

async function toggleComplete(task) {

    try {

        await apiRequest(`/tasks/update_task/${task.id}`, {
            method: "PUT",
            body: JSON.stringify({
                title: task.title,
                description: task.description,
                is_completed: !task.is_completed
            })
        });

        await loadDashboard();

    } catch (error) {
        alert(error.message);
    }
}


// ==========================================
// DELETE TASK
// ==========================================

async function deleteTask(task) {

    const confirmDelete = confirm(
        `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmDelete) return;

    try {

        await apiRequest(`/tasks/delete_task/${task.id}`, {
            method: "DELETE"
        });

        await loadDashboard();

        alert("Task deleted successfully!");

    } catch (error) {
        alert(error.message);
    }
}


// ==========================================
// DELETE USER ACCOUNT
// ==========================================

deleteAccountBtn.addEventListener("click", async () => {

    const confirmDelete = confirm(
        "Are you sure you want to permanently delete your account?"
    );

    if (!confirmDelete) return;

    const finalConfirmation = confirm(
        "This action cannot be undone. Continue?"
    );

    if (!finalConfirmation) return;

    try {

        await apiRequest("/user/delete_user", {
            method: "DELETE"
        });

        localStorage.removeItem("token");

        alert("Your account has been deleted successfully.");

        window.location.href = "register.html";

    } catch (error) {
        alert(error.message);
    }
});
// ==========================================
// LOG OUT
// ==========================================

logoutBtn.addEventListener("click", () => {

    const confirmLogout = confirm("Are you sure you want to log out?");

    if (!confirmLogout) return;

    localStorage.removeItem("token");

    window.location.href = "login.html";
});

// ==========================================
// INITIAL LOAD
// ==========================================

switchView("overview");
