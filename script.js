const taskInput = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const dueDate = document.getElementById("dueDate");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

window.addEventListener("DOMContentLoaded", renderTasks);

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    addTask();
  }
});

searchInput.addEventListener("input", renderTasks);

filterSelect.addEventListener("change", renderTasks);

clearCompletedBtn.addEventListener("click", clearCompletedTasks);

function addTask() {
  const title = taskInput.value.trim();
  const priority = prioritySelect.value;
  const date = dueDate.value;

  if (title === "") {
    alert("Please enter a task.");
    return;
  }

  const task = {
    id: Date.now(),
    title,
    priority,
    date,
    completed: false,
  };

  tasks.push(task);
  saveTasks();
  renderTasks();
  clearInputs();
}

function renderTasks() {
  taskList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase();
  const filterValue = filterSelect.value;

  let filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchText);

    let matchesFilter = true;

    if (filterValue === "completed") {
      matchesFilter = task.completed;
    } else if (filterValue === "pending") {
      matchesFilter = !task.completed;
    }

    return matchesSearch && matchesFilter;
  });

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.classList.add("task-item");
    li.classList.add(`priority-${task.priority}`);

    if (task.completed) {
      li.classList.add("completed");
    }

    li.innerHTML = `
      <div class="task-info">
        <div class="task-title">${task.title}</div>
        <div class="task-details">
          Priority: ${task.priority} |
          Due: ${task.date || "No Date"}
        </div>
      </div>

      <div class="task-actions">
        <button class="complete-btn">✓</button>
        <button class="edit-btn">Edit</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;
    li.querySelector(".complete-btn").addEventListener("click", () => {
      toggleComplete(task.id);
    });
    li.querySelector(".delete-btn").addEventListener("click", () => {
      deleteTask(task.id);
    });
    li.querySelector(".edit-btn").addEventListener("click", () => {
      editTask(task.id);
    });

    taskList.appendChild(li);
  });

  updateStats();
}

function toggleComplete(id) {
  tasks = tasks.map((task) => {
    if (task.id === id) {
      task.completed = !task.completed;
    }
    return task;
  });

  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const confirmDelete = confirm("Delete this task?");

  if (confirmDelete) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    renderTasks();
  }
}

function editTask(id) {
  const task = tasks.find((task) => task.id === id);

  const newTitle = prompt("Edit task:", task.title);

  if (newTitle !== null && newTitle.trim() !== "") {
    task.title = newTitle.trim();
    saveTasks();
    renderTasks();
  }
}

function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

function updateStats() {
  totalTasks.textContent = tasks.length;

  const completed = tasks.filter((task) => task.completed).length;
  completedTasks.textContent = completed;

  pendingTasks.textContent = tasks.length - completed;
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function clearInputs() {
  taskInput.value = "";
  dueDate.value = "";
  prioritySelect.value = "Low";
}