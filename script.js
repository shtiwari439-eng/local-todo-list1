const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const timeInput = document.getElementById('todo-time');
const list = document.getElementById('todo-list');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Request notification permission
if (Notification.permission !== 'granted') {
  Notification.requestPermission();
}

// Render tasks
function renderTasks() {
  list.innerHTML = '';
  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = task.done ? 'done' : '';
    const timeLabel = task.time ? ` (${task.time})` : '';
    li.innerHTML = `
      <span onclick="toggleTask(${index})">${task.text}${timeLabel}</span>
      <button onclick="deleteTask(${index})">✕</button>
    `;
    list.appendChild(li);
  });

  list.scrollTop = list.scrollHeight;
}

// Add task
function addTask(text, time) {
  tasks.push({ text, time, done: false, notified: false });
  updateStorage();

  if (Notification.permission === 'granted') {
    new Notification('Task Added', {
      body: `${text}${time ? ' (Due: ' + time + ')' : ''}`
    });
  }
}

// Toggle task done/undone
function toggleTask(index) {
  tasks[index].done = !tasks[index].done;
  updateStorage();
}

// Delete task
function deleteTask(index) {
  tasks.splice(index, 1);
  updateStorage();
}

// Update localStorage and re-render
function updateStorage() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  renderTasks();
}

// Handle form submit
form.addEventListener('submit', e => {
  e.preventDefault();
  const text = input.value.trim();
  const time = timeInput.value;
  if (text !== '') {
    addTask(text, time);
    input.value = '';
    timeInput.value = '';
  }
});

// Live clock
function updateClock() {
  const now = new Date();
  const timeString = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
  document.getElementById('clock').textContent = timeString;
}
setInterval(updateClock, 1000);
updateClock();

// Check for due tasks every minute
function checkDueTasks() {
  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5);

  tasks.forEach((task, index) => {
    if (task.time === currentTime && !task.notified) {
      if (Notification.permission === 'granted') {
        new Notification('Task Due', { body: task.text });
      }
      tasks[index].notified = true;
      updateStorage();
    }
  });
}
setInterval(checkDueTasks, 60000);

renderTasks();