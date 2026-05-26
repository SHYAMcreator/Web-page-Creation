let tasks = [];

window.onload = function () {
  tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  renderTasks();
  requestNotificationPermission();
};

// ADD TASK
function addTask() {
  let text = document.getElementById("taskInput").value;
  let date = document.getElementById("dateInput").value;
  let priority = document.getElementById("priorityInput").value;

  if (!text) return;

  tasks.push({
    text,
    date,
    priority,
    completed: false
  });

  save();
  renderTasks();

  document.getElementById("taskInput").value = "";
}

// RENDER
function renderTasks() {
  let list = document.getElementById("taskList");
  let search = document.getElementById("searchInput")?.value || "";

  list.innerHTML = "";

  let filtered = tasks.filter(t =>
    t.text.toLowerCase().includes(search.toLowerCase())
  );

  // sort: high → medium → low
  filtered.sort((a, b) => {
    const order = { high: 1, medium: 2, low: 3 };
    return order[a.priority] - order[b.priority];
  });

  filtered.forEach((task, index) => {
    let li = document.createElement("li");
    li.classList.add(task.priority);

    let info = document.createElement("div");
    info.classList.add("task-info");

    let title = document.createElement("span");
    title.textContent = task.text;
    if (task.completed) title.style.textDecoration = "line-through";

    let meta = document.createElement("span");
    meta.classList.add("small");
    meta.textContent = `📅 ${task.date || "No date"} | ⭐ ${task.priority}`;

    info.append(title, meta);

    // ACTIONS
    let actions = document.createElement("div");

    let doneBtn = document.createElement("button");
    doneBtn.textContent = "Done";
    doneBtn.className = "done";
    doneBtn.onclick = () => {
      task.completed = !task.completed;
      save();
      renderTasks();

      if (task.completed) {
        notify("Task Completed 🎉", task.text);
      }
    };

    let delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "delete";
    delBtn.onclick = () => {
      tasks.splice(index, 1);
      save();
      renderTasks();
    };

    actions.append(doneBtn, delBtn);
    actions.className = "actions";

    li.append(info, actions);
    list.appendChild(li);
  });

  updateStats();
}

// STATS
function updateStats() {
  document.getElementById("total").textContent = tasks.length;
  document.getElementById("done").textContent = tasks.filter(t => t.completed).length;
  document.getElementById("pending").textContent = tasks.filter(t => !t.completed).length;
}

// SAVE
function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// DARK MODE
document.getElementById("themeToggle").onclick = () => {
  document.body.classList.toggle("dark");
};

// NOTIFICATIONS
function requestNotificationPermission() {
  if ("Notification" in window) {
    Notification.requestPermission();
  }
}

function notify(title, body) {
  if (Notification.permission === "granted") {
    new Notification(title, { body });
  }
}