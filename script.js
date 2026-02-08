const $ = id => document.getElementById(id);

/* ELEMENT */
const nameInput = $("nameInput");
const jobInput = $("jobInput");
const saveProfileBtn = $("saveProfile");
const deleteProfileBtn = $("deleteProfile");
const profileSelect = $("profileSelect");

const profileName = $("profileName");
const profileJob = $("profileJob");

const taskInput = $("taskInput");
const prioritySelect = $("priority");
const dueDateInput = $("dueDate");
const addTaskBtn = $("addTask");

const todoTable = document.querySelector("#todoTable tbody");
const overdueTable = document.querySelector("#overdueTable tbody");
const doneList = $("doneList");

const clearTodoBtn = $("clearTodo");
const clearDoneBtn = $("clearDone");

/* STATE */
let profiles = {};
let activeProfileId = "";

/* STORAGE */
function loadState() {
  const p = JSON.parse(localStorage.getItem("profiles"));
  const a = localStorage.getItem("activeProfileId");

  if (p && typeof p === "object") profiles = p;
  if (a && profiles[a]) activeProfileId = a;
}

function saveState() {
  localStorage.setItem("profiles", JSON.stringify(profiles));
  localStorage.setItem("activeProfileId", activeProfileId);
}

/* RENDER */
function renderProfileSelect() {
  profileSelect.innerHTML = `<option value="">Pilih Profile</option>`;
  Object.entries(profiles).forEach(([id, p]) => {
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = `${p.name} (${p.job})`;
    if (id === activeProfileId) opt.selected = true;
    profileSelect.appendChild(opt);
  });
}

function renderProfile() {
  if (!activeProfileId) {
    profileName.textContent = "Nama User";
    profileJob.textContent = "Jabatan";
    return;
  }
  profileName.textContent = profiles[activeProfileId].name;
  profileJob.textContent = profiles[activeProfileId].job;
}

function priorityDot(p) {
  return `<span class="dot ${p}"></span>${p}`;
}

function renderTasks() {
  todoTable.innerHTML = "";
  overdueTable.innerHTML = "";
  doneList.innerHTML = "";

  if (!activeProfileId) return;

  const today = new Date().toISOString().split("T")[0];
  const tasks = profiles[activeProfileId].tasks;

  tasks.forEach((task, i) => {
    if (task.done) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="dot done-dot"></span>${task.text}`;
      doneList.appendChild(li);
      return;
    }

    if (task.dueDate < today) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${task.text}</td>
        <td>${priorityDot(task.priority)}</td>
        <td>${task.dueDate}</td>
        <td><button>Done</button></td>
      `;
      tr.querySelector("button").onclick = () => {
        task.done = true;
        saveState();
        renderTasks();
      };
      overdueTable.appendChild(tr);
      return;
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="checkbox"></td>
      <td>${task.text}</td>
      <td>${priorityDot(task.priority)}</td>
      <td>${task.dueDate}</td>
      <td><button>Delete</button></td>
    `;

    tr.querySelector("input").onclick = () => {
      task.done = true;
      saveState();
      renderTasks();
    };

    tr.querySelector("button").onclick = () => {
      tasks.splice(i, 1);
      saveState();
      renderTasks();
    };

    todoTable.appendChild(tr);
  });
}

/* EVENTS */
saveProfileBtn.onclick = () => {
  if (!nameInput.value || !jobInput.value) return;

  const id = Date.now().toString();
  profiles[id] = { name: nameInput.value, job: jobInput.value, tasks: [] };
  activeProfileId = id;

  nameInput.value = jobInput.value = "";
  saveState();
  renderAll();
};

profileSelect.onchange = () => {
  activeProfileId = profileSelect.value;
  saveState();
  renderAll();
};

deleteProfileBtn.onclick = () => {
  if (!activeProfileId) return;
  delete profiles[activeProfileId];
  activeProfileId = "";
  saveState();
  renderAll();
};

addTaskBtn.onclick = () => {
  if (!activeProfileId || !taskInput.value || !dueDateInput.value) return;

  profiles[activeProfileId].tasks.push({
    text: taskInput.value,
    priority: prioritySelect.value,
    dueDate: dueDateInput.value,
    done: false
  });

  taskInput.value = "";
  dueDateInput.value = "";
  saveState();
  renderTasks();
};

clearTodoBtn.onclick = () => {
  if (!activeProfileId) return;
  profiles[activeProfileId].tasks =
    profiles[activeProfileId].tasks.filter(t => t.done);
  saveState();
  renderTasks();
};

clearDoneBtn.onclick = () => {
  if (!activeProfileId) return;
  profiles[activeProfileId].tasks =
    profiles[activeProfileId].tasks.filter(t => !t.done);
  saveState();
  renderTasks();
};

function renderAll() {
  renderProfileSelect();
  renderProfile();
  renderTasks();
}

/* INIT */
loadState();
renderAll();
